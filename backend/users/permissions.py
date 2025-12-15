from rest_framework import permissions
from .models import Permission, Role


class HasPermission(permissions.BasePermission):
    """
    Custom permission to check if user has a specific permission.
    Usage: permission_classes = [HasPermission('users.view_user')]
    """
    def __init__(self, permission_codename):
        self.permission_codename = permission_codename

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.has_permission(self.permission_codename)


class HasRole(permissions.BasePermission):
    """
    Custom permission to check if user has a specific role.
    Usage: permission_classes = [HasRole('admin')]
    """
    def __init__(self, role_codename):
        self.role_codename = role_codename

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.has_role(self.role_codename)


class HasAnyRole(permissions.BasePermission):
    """
    Custom permission to check if user has any of the specified roles.
    Usage: permission_classes = [HasAnyRole(['admin', 'manager'])]
    """
    def __init__(self, role_codenames):
        self.role_codenames = role_codenames

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return any(request.user.has_role(role) for role in self.role_codenames)


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        # Write permissions are only allowed to the owner
        return obj == request.user

