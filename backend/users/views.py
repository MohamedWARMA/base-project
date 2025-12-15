from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from drf_spectacular.utils import extend_schema, extend_schema_view, OpenApiParameter, OpenApiExample
from drf_spectacular.types import OpenApiTypes
from .models import User, Role, Permission
from .serializers import (
    UserSerializer, UserRegistrationSerializer, ChangePasswordSerializer,
    LoginSerializer, RoleSerializer, PermissionSerializer
)
from .permissions import IsOwnerOrReadOnly


@extend_schema_view(
    list=extend_schema(
        summary="List all users",
        description="Retrieve a list of users. Supports filtering, searching, and pagination.",
        tags=['Users'],
        parameters=[
            OpenApiParameter(
                name='search',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Search users by username, email, first_name, or last_name',
                examples=[
                    OpenApiExample('Example 1', value='john'),
                    OpenApiExample('Example 2', value='john@example.com'),
                ],
            ),
            OpenApiParameter(
                name='ordering',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Order results by field (e.g., ?ordering=email or ?ordering=-created_at)',
                examples=[
                    OpenApiExample('Example 1', value='email'),
                    OpenApiExample('Example 2', value='-created_at'),
                ],
            ),
            OpenApiParameter(
                name='page',
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                description='Page number for pagination',
                examples=[OpenApiExample('Example', value=1)],
            ),
        ],
    ),
    retrieve=extend_schema(
        summary="Get user by ID",
        description="Retrieve a specific user by their ID.",
        tags=['Users'],
    ),
    create=extend_schema(
        summary="Create a new user",
        description="Create a new user account. Only superusers can create users.",
        tags=['Users'],
    ),
    update=extend_schema(
        summary="Update user",
        description="Update a user's information. Only superusers can update other users.",
        tags=['Users'],
    ),
    partial_update=extend_schema(
        summary="Partially update user",
        description="Partially update a user's information. Only superusers can update other users.",
        tags=['Users'],
    ),
    destroy=extend_schema(
        summary="Delete user",
        description="Delete a user account. Only superusers can delete users.",
        tags=['Users'],
    ),
)
class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User model"""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        """Filter queryset based on permissions"""
        if self.request.user.is_superuser:
            return User.objects.all()
        # Regular users can only see themselves
        return User.objects.filter(id=self.request.user.id)

    @extend_schema(
        summary="Get current user profile",
        description="Retrieve the profile of the currently authenticated user.",
        tags=['Users'],
        responses={200: UserSerializer},
    )
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @extend_schema(
        summary="Update current user profile",
        description="Update the profile of the currently authenticated user.",
        tags=['Users'],
        request=UserSerializer,
        responses={200: UserSerializer},
    )
    @action(detail=False, methods=['put', 'patch'], permission_classes=[IsAuthenticated])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = self.get_serializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @extend_schema(
        summary="Change user password",
        description="Change the password of the currently authenticated user.",
        tags=['Users'],
        request=ChangePasswordSerializer,
        responses={
            200: OpenApiTypes.OBJECT,
            400: OpenApiTypes.OBJECT,
        },
        examples=[
            OpenApiExample(
                'Request Example',
                value={
                    'old_password': 'oldpassword123',
                    'new_password': 'newpassword123',
                    'new_password_confirm': 'newpassword123',
                },
            ),
        ],
    )
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def change_password(self, request):
        """Change user password"""
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        return Response({"message": "Password changed successfully"}, status=status.HTTP_200_OK)


class AuthViewSet(viewsets.ViewSet):
    """ViewSet for authentication"""
    permission_classes = [AllowAny]

    @extend_schema(
        summary="User registration",
        description="Register a new user account.",
        tags=['Authentication'],
        request=UserRegistrationSerializer,
        responses={
            201: OpenApiTypes.OBJECT,
            400: OpenApiTypes.OBJECT,
        },
        examples=[
            OpenApiExample(
                'Request Example',
                value={
                    'username': 'johndoe',
                    'email': 'john@example.com',
                    'password': 'SecurePassword123!',
                    'password_confirm': 'SecurePassword123!',
                    'first_name': 'John',
                    'last_name': 'Doe',
                },
            ),
        ],
    )
    @action(detail=False, methods=['post'])
    def register(self, request):
        """User registration"""
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # Assign default role if needed (e.g., 'user')
            try:
                default_role = Role.objects.get(codename='user')
                user.roles.add(default_role)
            except Role.DoesNotExist:
                pass

            # Generate tokens
            refresh = RefreshToken.for_user(user)
            user_serializer = UserSerializer(user)
            
            return Response({
                'user': user_serializer.data,
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @extend_schema(
        summary="User login",
        description="Authenticate a user and receive JWT tokens.",
        tags=['Authentication'],
        request=LoginSerializer,
        responses={
            200: OpenApiTypes.OBJECT,
            400: OpenApiTypes.OBJECT,
            401: OpenApiTypes.OBJECT,
        },
        examples=[
            OpenApiExample(
                'Request Example',
                value={
                    'email': 'john@example.com',
                    'password': 'SecurePassword123!',
                },
            ),
        ],
    )
    @action(detail=False, methods=['post'])
    def login(self, request):
        """User login"""
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            password = serializer.validated_data['password']
            user = authenticate(request, username=email, password=password)
            
            if user:
                if not user.is_active:
                    return Response(
                        {"error": "User account is disabled."},
                        status=status.HTTP_403_FORBIDDEN
                    )
                
                # Generate tokens
                refresh = RefreshToken.for_user(user)
                user_serializer = UserSerializer(user)
                
                return Response({
                    'user': user_serializer.data,
                    'tokens': {
                        'refresh': str(refresh),
                        'access': str(refresh.access_token),
                    }
                }, status=status.HTTP_200_OK)
            else:
                return Response(
                    {"error": "Invalid credentials."},
                    status=status.HTTP_401_UNAUTHORIZED
                )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @extend_schema(
        summary="User logout",
        description="Logout a user by blacklisting their refresh token.",
        tags=['Authentication'],
        request=OpenApiTypes.OBJECT,
        responses={
            200: OpenApiTypes.OBJECT,
            400: OpenApiTypes.OBJECT,
        },
        examples=[
            OpenApiExample(
                'Request Example',
                value={
                    'refresh': 'your_refresh_token_here',
                },
            ),
        ],
    )
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def logout(self, request):
        """User logout (blacklist refresh token)"""
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({"message": "Logged out successfully"}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": "Invalid token or already logged out"},
                status=status.HTTP_400_BAD_REQUEST
            )

    @extend_schema(
        summary="Refresh access token",
        description="Get a new access token using a valid refresh token.",
        tags=['Authentication'],
        request=OpenApiTypes.OBJECT,
        responses={
            200: OpenApiTypes.OBJECT,
            400: OpenApiTypes.OBJECT,
            401: OpenApiTypes.OBJECT,
        },
        examples=[
            OpenApiExample(
                'Request Example',
                value={
                    'refresh': 'your_refresh_token_here',
                },
            ),
        ],
    )
    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def refresh(self, request):
        """Refresh access token"""
        try:
            refresh_token = request.data.get('refresh')
            if not refresh_token:
                return Response(
                    {"error": "Refresh token is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            token = RefreshToken(refresh_token)
            return Response({
                'access': str(token.access_token),
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": "Invalid or expired refresh token"},
                status=status.HTTP_401_UNAUTHORIZED
            )


@extend_schema_view(
    list=extend_schema(
        summary="List all roles",
        description="Retrieve a list of active roles. Supports filtering, searching, and pagination.",
        tags=['Roles'],
        parameters=[
            OpenApiParameter(
                name='search',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Search roles by name or codename',
                examples=[OpenApiExample('Example', value='admin')],
            ),
            OpenApiParameter(
                name='ordering',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Order results by field (e.g., ?ordering=name)',
                examples=[OpenApiExample('Example', value='name')],
            ),
            OpenApiParameter(
                name='page',
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                description='Page number for pagination',
                examples=[OpenApiExample('Example', value=1)],
            ),
        ],
    ),
    retrieve=extend_schema(
        summary="Get role by ID",
        description="Retrieve a specific role by its ID.",
        tags=['Roles'],
    ),
)
class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Role model (read-only for now)"""
    queryset = Role.objects.filter(is_active=True)
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]


@extend_schema_view(
    list=extend_schema(
        summary="List all permissions",
        description="Retrieve a list of permissions. Supports filtering, searching, and pagination.",
        tags=['Permissions'],
        parameters=[
            OpenApiParameter(
                name='search',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Search permissions by name or codename',
                examples=[OpenApiExample('Example', value='view')],
            ),
            OpenApiParameter(
                name='ordering',
                type=OpenApiTypes.STR,
                location=OpenApiParameter.QUERY,
                description='Order results by field (e.g., ?ordering=name)',
                examples=[OpenApiExample('Example', value='name')],
            ),
            OpenApiParameter(
                name='page',
                type=OpenApiTypes.INT,
                location=OpenApiParameter.QUERY,
                description='Page number for pagination',
                examples=[OpenApiExample('Example', value=1)],
            ),
        ],
    ),
    retrieve=extend_schema(
        summary="Get permission by ID",
        description="Retrieve a specific permission by its ID.",
        tags=['Permissions'],
    ),
)
class PermissionViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Permission model (read-only)"""
    queryset = Permission.objects.all()
    serializer_class = PermissionSerializer
    permission_classes = [IsAuthenticated]
