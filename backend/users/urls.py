from rest_framework.routers import DefaultRouter
from .views import LoginViewSet, RegisterViewSet, UsersViewSet

router = DefaultRouter()
router.register("login", LoginViewSet, basename="login")
router.register("register", RegisterViewSet, basename="register")
router.register("accounts", UsersViewSet, basename="users")

urlpatterns = router.urls