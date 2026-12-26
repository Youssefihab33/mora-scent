from django.contrib.auth import authenticate
from rest_framework import viewsets, permissions, status, generics, serializers
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.views import APIView
from django.db import transaction
from django.db.models import Q, F
from django.contrib.auth import login
from knox.models import AuthToken
from knox.views import LoginView as KnoxLoginView
from .models import *
from .serializers import *
from .permissions import IsAdminOrReadOnly
from google import genai
from google.genai import types
import os
import random
from dotenv import load_dotenv
from datetime import date
from decimal import Decimal, InvalidOperation

load_dotenv()


def _to_decimal(value, default="0"):
    try:
        return Decimal(str(value if value is not None else default))
    except (InvalidOperation, TypeError, ValueError):
        raise serializers.ValidationError("Invalid numeric value.")
def _to_int(value, default=1):
    try:
        return int(value if value is not None else default)
    except (TypeError, ValueError):
        raise serializers.ValidationError("Invalid integer value.")


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = Product.objects.select_related("category").all()
        category = self.request.query_params.get("category")
        gender = self.request.query_params.get("gender")
        concentration = self.request.query_params.get("concentration")
        in_stock = self.request.query_params.get("in_stock")
        search = self.request.query_params.get("search")

        if category:
            qs = qs.filter(category_id=category)
        if gender:
            qs = qs.filter(gender=gender)
        if concentration:
            qs = qs.filter(concentration=concentration)
        if in_stock in ("1", "true", "True"):
            qs = qs.filter(stock__gt=0)
        if search:
            qs = qs.filter(
                Q(nameAr__icontains=search)
                | Q(nameEn__icontains=search)
                | Q(topNotes__icontains=search)
                | Q(heartNotes__icontains=search)
                | Q(baseNotes__icontains=search)
            )
        return qs

    @action(detail=True, methods=["get"], permission_classes=[permissions.AllowAny])
    def similar(self, request, pk=None):
        product = self.get_object()
        candidates = list(
            Product.objects.select_related("category")
            .filter(stock__gt=0)
            .exclude(pk=product.pk)
            .filter(Q(category=product.category) | Q(gender=product.gender))[:20]
        )
        random.shuffle(candidates)
        return Response(self.get_serializer(candidates[:4], many=True).data)


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    permission_classes = [permissions.IsAdminUser]


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related(
        "customer").prefetch_related("items").all()
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        data = request.data or {}
        customer_data = data.get("customer") or {}
        items_data = data.get("items") or []

        phone = (customer_data.get("phone") or "").strip()
        if not phone:
            return Response({"error": "customer.phone is required."}, status=status.HTTP_400_BAD_REQUEST)
        if not isinstance(items_data, list) or len(items_data) == 0:
            return Response({"error": "items must be a non-empty list."}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Customer lookup/create
        customer, _ = Customer.objects.get_or_create(
            phone=phone,
            defaults={
                "name": customer_data.get("name", ""),
                "email": customer_data.get("email"),
            },
        )

        # 2. Lock products, validate stock, decrement, and sum DB subtotal
        subtotal = Decimal("0.00")
        prepared_items = []

        for raw_item in items_data:
            product_id = raw_item.get("id") or raw_item.get("product_id")
            if not product_id:
                return Response({"error": "Each item requires a product id."}, status=status.HTTP_400_BAD_REQUEST)

            qty = _to_int(raw_item.get("quantity", 1))
            if qty <= 0:
                return Response({"error": "Item quantity must be greater than 0."}, status=status.HTTP_400_BAD_REQUEST)

            product = Product.objects.select_for_update().filter(pk=product_id).first()
            if not product:
                return Response({"error": f"Product {product_id} not found."}, status=status.HTTP_404_NOT_FOUND)

            if product.stock < qty:
                return Response(
                    {"error": f"Insufficient stock for {product.nameEn} (available: {product.stock})."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            Product.objects.filter(pk=product.pk).update(
                stock=F("stock") - qty)

            line_subtotal = (product.price * qty).quantize(Decimal("0.01"))
            subtotal += line_subtotal

            image_url = raw_item.get("image") or (
                product.image.url if product.image else "")
            prepared_items.append((product, qty, image_url))

        # 3. Shipping cost from active ShippingZone (by city)
        city = (customer_data.get("city") or "").strip()
        zone = ShippingZone.objects.filter(
            city__iexact=city, isActive=True).first() if city else None
        shipping_cost = zone.rate if zone else Decimal("0.00")

        # 4. Coupon validation + atomic usage increment
        discount = Decimal("0.00")
        applied_code = None
        coupon_code = (data.get("couponCode") or "").strip()

        if coupon_code:
            coupon = Coupon.objects.select_for_update().filter(
                code__iexact=coupon_code, isActive=True).first()
            if not coupon:
                return Response({"error": "Invalid or inactive coupon code."}, status=status.HTTP_400_BAD_REQUEST)
            if coupon.expiryDate < date.today():
                return Response({"error": "Coupon has expired."}, status=status.HTTP_400_BAD_REQUEST)
            if coupon.usageCount >= coupon.usageLimit:
                return Response({"error": "Coupon usage limit reached."}, status=status.HTTP_400_BAD_REQUEST)
            if subtotal < coupon.minOrderValue:
                return Response(
                    {"error": f"Minimum order value for this coupon is {coupon.minOrderValue}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if coupon.discountType == "percentage":
                discount = (subtotal * coupon.discountValue /
                            Decimal("100")).quantize(Decimal("0.01"))
            else:
                discount = min(coupon.discountValue, subtotal)

            Coupon.objects.filter(pk=coupon.pk).update(
                usageCount=F("usageCount") + 1)
            applied_code = coupon.code

        # 5. Final server-computed total
        total = max(Decimal("0.00"), subtotal + shipping_cost -
                    discount).quantize(Decimal("0.01"))

        order = Order.objects.create(
            customer=customer,
            subtotal=subtotal,
            shippingCost=shipping_cost,
            discount=discount,
            total=total,
            paymentMethod=data.get("paymentMethod") or "COD",
            couponCode=applied_code,
            customer_name=customer_data.get("name") or customer.name,
            customer_phone=phone,
            customer_email=customer_data.get("email") or customer.email,
            city=city,
            region=customer_data.get("region") or "",
            address=customer_data.get("address") or "",
        )

        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                product=product,
                name=product.nameAr,
                nameEn=product.nameEn,
                price=product.price,
                quantity=qty,
                image=image_url,
            )
            for product, qty, image_url in prepared_items
        ])

        Customer.objects.filter(pk=customer.pk).update(
            orderCount=F("orderCount") + 1,
            totalSpent=F("totalSpent") + total,
        )

        order.refresh_from_db()
        return Response(self.get_serializer(order).data, status=status.HTTP_201_CREATED)


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related("product").all()
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve", "create"):
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


class StoreSettingsViewSet(viewsets.ModelViewSet):
    queryset = StoreSettings.objects.all()
    serializer_class = StoreSettingsSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        if StoreSettings.objects.count() == 0:
            StoreSettings.objects.create()
        return StoreSettings.objects.all()[:1]


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all()
    serializer_class = CouponSerializer
    permission_classes = [permissions.IsAdminUser]

    @action(detail=False, methods=["post"], permission_classes=[permissions.AllowAny])
    def validate(self, request):
        code = (request.data.get("code") or "").strip().upper()
        subtotal = _to_decimal(request.data.get("subtotal", "0"))

        coupon = Coupon.objects.filter(
            code__iexact=code, isActive=True).first()
        if not coupon:
            return Response({"valid": False, "error": "Invalid coupon code"}, status=status.HTTP_404_NOT_FOUND)
        if coupon.expiryDate < date.today():
            return Response({"valid": False, "error": "Coupon has expired"}, status=status.HTTP_400_BAD_REQUEST)
        if coupon.usageCount >= coupon.usageLimit:
            return Response({"valid": False, "error": "Coupon usage limit reached"}, status=status.HTTP_400_BAD_REQUEST)
        if subtotal < coupon.minOrderValue:
            return Response(
                {"valid": False, "error": f"Minimum order value is {coupon.minOrderValue}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if coupon.discountType == "percentage":
            discount = (subtotal * coupon.discountValue /
                        Decimal("100")).quantize(Decimal("0.01"))
        else:
            discount = min(coupon.discountValue, subtotal)

        return Response({
            "valid": True,
            "code": coupon.code,
            "discountType": coupon.discountType,
            "discountValue": str(coupon.discountValue),
            "discountAmount": str(discount),
        })


class ShippingCompanyViewSet(viewsets.ModelViewSet):
    queryset = ShippingCompany.objects.all()
    serializer_class = ShippingCompanySerializer
    permission_classes = [IsAdminOrReadOnly]


class ShippingZoneViewSet(viewsets.ModelViewSet):
    queryset = ShippingZone.objects.all()
    serializer_class = ShippingZoneSerializer
    permission_classes = [IsAdminOrReadOnly]


class RegisterAPI(generics.GenericAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({"user": UserSerializer(user).data, "token": AuthToken.objects.create(user)[1]})


class LoginAPI(KnoxLoginView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, format=None):
        data = request.data
        email = data.get('email')
        password = data.get('password')
        user = authenticate(request, email=email, password=password)

        if user:
            login(request, user)
            return super(LoginAPI, self).post(request, format=None)
        else:
            return Response({"error": "Invalid Credentials"}, status=status.HTTP_400_BAD_REQUEST)


class UserAPI(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer
    def get_object(self): return self.request.user


class ChatAPI(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        messages = request.data.get('messages', [])
        lang = request.data.get('lang', 'ar')
        if not messages:
            return Response({"error": "messages is required"}, status=status.HTTP_400_BAD_REQUEST)

        store_settings = StoreSettings.objects.first()
        store_name = store_settings.name if store_settings else "Mora Scent"

        products = Product.objects.select_related(
            'category').filter(stock__gt=0)
        products_context = "\n".join(
            f"- [ID:{p.id}] {p.nameAr} / {p.nameEn} | {p.concentration} {p.sizeMl}ml | "
            f"{p.gender} | Notes: {p.topNotes} / {p.heartNotes} / {p.baseNotes} | "
            f"Price: {p.price} | Stock: {p.stock}"
            for p in products
        )

        system_instruction = (
            f"You are a helpful fragrance assistant for '{store_name}'. "
            f"Reply in {'Arabic' if lang == 'ar' else 'English'}. "
            f"Only recommend products from this catalog:\n{products_context}"
        )

        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            return Response({"error": "AI API Key not configured"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        try:
            client = genai.Client(api_key=api_key)
            contents = [
                types.Content(
                    role="user" if m.get("role") == "user" else "model",
                    parts=[types.Part.from_text(text=m.get("text", ""))],
                )
                for m in messages
                if m.get("text")
            ]
            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction),
            )
            return Response({"text": response.text})
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
