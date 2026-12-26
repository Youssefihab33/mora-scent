from django.db import models
from django.contrib.auth.models import AbstractUser
from django.contrib.auth.base_user import BaseUserManager
from core.storage import OverwriteStorage, File_Rename
from api.models import Country, Product


class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is a required field")

        email = self.normalize_email(email)
        extra_fields.setdefault("is_active", True)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra_fields)


class CustomUser(AbstractUser):
    username = None
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    nationality = models.ForeignKey(
        Country, on_delete=models.CASCADE, blank=True, null=True)
    profile_picture = models.ImageField(
        upload_to=File_Rename("users/profile-pictures/", "email"),
        storage=OverwriteStorage(),
        blank=True,
        null=True,
    )
    orderCount = models.IntegerField(default=0)
    totalSpent = models.DecimalField(
        max_digits=12, decimal_places=2, default=0)
    isBlocked = models.BooleanField(default=False)
    notes = models.TextField(blank=True)

    cart = models.JSONField(default=dict, blank=True)
    favorites = models.ManyToManyField(
        Product, related_name="favorite", blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []
    objects = CustomUserManager()

    def __str__(self):
        return self.email
