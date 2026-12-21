from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Permission, Role, RolePermission, User, UserAddress, UserProfile, UserRole, UserVerification


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "phone", "is_active", "is_staff", "is_email_verified", "is_phone_verified", "created_at")
    list_filter = ("is_active", "is_staff", "is_email_verified", "is_phone_verified")
    search_fields = ("email", "phone")
    ordering = ("-created_at",)
    fieldsets = (
        (None, {"fields": ("email", "phone", "password")}),
        ("Verification", {"fields": ("is_email_verified", "is_phone_verified")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
    )
    add_fieldsets = (
        (None, {"classes": ("wide",), "fields": ("email", "phone", "password1", "password2")}),
    )


admin.site.register(UserProfile)
admin.site.register(UserAddress)
admin.site.register(Role)
admin.site.register(Permission)
admin.site.register(UserRole)
admin.site.register(RolePermission)
admin.site.register(UserVerification)
