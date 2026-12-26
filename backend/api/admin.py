from django.contrib import admin
from .models import (
    Category,
    Product,
    Customer,
    Order,
    OrderItem,
    Review,
    StoreSettings,
    Coupon,
    ShippingCompany,
    ShippingZone,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["id", "nameAr", "nameEn"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["id", "nameAr", "nameEn", "concentration", "sizeMl", "price", "stock"]
    list_filter = ["category", "concentration", "gender"]
    search_fields = ["nameAr", "nameEn"]


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "phone", "email", "orderCount", "totalSpent", "isBlocked"]
    search_fields = ["name", "phone", "email"]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["product", "name", "nameEn", "price", "quantity"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "customer_name", "customer_phone", "city", "status", "total", "date"]
    list_filter = ["status", "paymentMethod", "city"]
    search_fields = ["customer_name", "customer_phone", "couponCode"]
    inlines = [OrderItemInline]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["id", "product", "userName", "rating", "date"]
    list_filter = ["rating"]


@admin.register(StoreSettings)
class StoreSettingsAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "email", "currency", "defaultLanguage", "taxPercentage"]


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ["id", "code", "discountType", "discountValue", "usageCount", "usageLimit", "isActive", "expiryDate"]
    list_filter = ["isActive", "discountType"]


@admin.register(ShippingCompany)
class ShippingCompanyAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "contact", "isActive"]


@admin.register(ShippingZone)
class ShippingZoneAdmin(admin.ModelAdmin):
    list_display = ["id", "city", "rate", "deliveryTime", "isActive"]