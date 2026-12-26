from datetime import datetime
import os
from django.contrib.auth import authenticate, get_user_model
from django.core.mail import EmailMultiAlternatives
from django.dispatch import receiver
from django.template.loader import render_to_string
from django.utils.html import strip_tags
from django_rest_passwordreset.signals import post_password_reset, reset_password_token_created  # type: ignore
from knox.models import AuthToken  # type: ignore
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet, ViewSet

from .serializers import LoginSerializer, RegisterSerializer, UserSerializer

User = get_user_model()


def send_email(subject, template, user, btn_link=""):
    frontend_url = (os.getenv("FRONTEND_DOMAIN") or "").rstrip("/")
    display_name = user.get_full_name().strip() or user.email
    context = {
        "name": display_name,
        "email": user.email,
        "year": datetime.now().year,
        "button_link": btn_link,
        "frontend_url": frontend_url,
        "admin_email": os.getenv("EMAIL_HOST"),
    }
    html_content = render_to_string(template, context)
    plain_message = strip_tags(html_content)
    message = EmailMultiAlternatives(
        subject=subject,
        body=plain_message,
        from_email=None,
        to=[user.email],
    )
    message.attach_alternative(html_content, "text/html")
    message.send()


@receiver(reset_password_token_created)
def password_reset_token_created(reset_password_token, *args, **kwargs):
    frontend_url = (os.getenv("FRONTEND_DOMAIN") or "").rstrip("/")
    token_url = f"{frontend_url}/reset-password/{reset_password_token.key}"
    send_email(
        "Forgot your Password? - Mora Scent",
        "email/forgot_password.html",
        reset_password_token.user,
        token_url,
    )


@receiver(post_password_reset)
def password_reset(sender, **kwargs):
    send_email(
        "Password Changed Successfully - Mora Scent",
        "email/password_changed.html",
        kwargs["user"],
        "",
    )


class LoginViewSet(ViewSet):
    permission_classes = [AllowAny]
    serializer_class = LoginSerializer

    def create(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].strip()
        password = serializer.validated_data["password"]
        user = authenticate(request, email=email, password=password)

        if not user:
            if not User.objects.filter(email__iexact=email).exists():
                return Response(
                    {"email": ["No account found with this email."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            return Response(
                {"password": ["Incorrect password."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        _, token = AuthToken.objects.create(user)
        return Response(
            {"user": UserSerializer(
                user, context={"request": request}).data, "token": token},
            status=status.HTTP_200_OK,
        )


class RegisterViewSet(ViewSet):
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        _, token = AuthToken.objects.create(user)
        return Response(
            {"user": UserSerializer(
                user, context={"request": request}).data, "token": token},
            status=status.HTTP_201_CREATED,
        )


class UsersViewSet(ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_permissions(self):
        if self.action == "current":
            return [IsAuthenticated()]
        return [IsAdminUser()]

    @action(detail=False, methods=["get", "patch", "put"])
    def current(self, request):
        if request.method in ["PATCH", "PUT"]:
            serializer = UserSerializer(
                request.user,
                data=request.data,
                partial=True,
                context={"request": request},
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        serializer = UserSerializer(request.user, context={"request": request})
        return Response(serializer.data)
