from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import CustomUser


@admin.register(CustomUser)
class CustomerAdmin(UserAdmin):
    model = CustomUser
    list_display = ("email", "first_name", "last_name",
                    "is_staff", "is_active")
    list_filter = ("is_staff", "is_active")
    fieldsets = (
        ("Credentials", {"fields": ("email", "password")}),
        ("Personal info", {"fields": (
            "first_name", "last_name", "phone", "nationality", "profile_picture")}),
        ("Commerce", {"fields": ("orderCount",
         "totalSpent", "isBlocked", "notes")}),
        (
            "Permissions",
            {"fields": ("is_active", "is_staff", "is_superuser",
                        "groups", "user_permissions")},
        ),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "password1", "password2", "is_staff", "is_active"),
            },
        ),
    )
    search_fields = ("email", "phone")
    ordering = ("email",)
    filter_horizontal = ("groups", "user_permissions")
