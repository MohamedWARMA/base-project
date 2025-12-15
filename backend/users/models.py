from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _


class Permission(models.Model):
    """Custom Permission model"""
    name = models.CharField(max_length=100, unique=True, verbose_name=_("Name"))
    codename = models.CharField(max_length=100, unique=True, verbose_name=_("Code name"))
    description = models.TextField(blank=True, verbose_name=_("Description"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Permission")
        verbose_name_plural = _("Permissions")
        ordering = ['name']

    def __str__(self):
        return self.name


class Role(models.Model):
    """Custom Role model"""
    name = models.CharField(max_length=100, unique=True, verbose_name=_("Name"))
    codename = models.CharField(max_length=100, unique=True, verbose_name=_("Code name"))
    description = models.TextField(blank=True, verbose_name=_("Description"))
    permissions = models.ManyToManyField(
        Permission,
        blank=True,
        related_name='roles',
        verbose_name=_("Permissions")
    )
    is_active = models.BooleanField(default=True, verbose_name=_("Is active"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("Role")
        verbose_name_plural = _("Roles")
        ordering = ['name']

    def __str__(self):
        return self.name


class User(AbstractUser):
    """Custom User model extending AbstractUser"""
    email = models.EmailField(_("email address"), unique=True)
    roles = models.ManyToManyField(
        Role,
        blank=True,
        related_name='users',
        verbose_name=_("Roles")
    )
    phone = models.CharField(max_length=20, blank=True, verbose_name=_("Phone"))
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True, verbose_name=_("Avatar"))
    is_email_verified = models.BooleanField(default=False, verbose_name=_("Email verified"))
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        verbose_name = _("User")
        verbose_name_plural = _("Users")
        ordering = ['-created_at']

    def __str__(self):
        return self.email

    def get_all_permissions(self):
        """Get all permissions from user's roles"""
        permissions = set()
        for role in self.roles.filter(is_active=True):
            permissions.update(role.permissions.all())
        return permissions

    def has_permission(self, permission_codename):
        """Check if user has a specific permission"""
        return self.get_all_permissions().filter(codename=permission_codename).exists()

    def has_role(self, role_codename):
        """Check if user has a specific role"""
        return self.roles.filter(codename=role_codename, is_active=True).exists()
