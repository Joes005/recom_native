from rest_framework.permissions import BasePermission


class HasAnyRole(BasePermission):
    """Allow access only to authenticated users holding at least one required role."""

    required_roles = ()

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        roles = getattr(view, "required_roles", self.required_roles)
        if not roles:
            return True
        return request.user.has_any_role(roles)


class IsOwnerOrSuperAdmin(BasePermission):
    """Object-level permission checking obj.user == request.user or superuser."""

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        owner = getattr(obj, "user", obj)
        return owner == request.user
