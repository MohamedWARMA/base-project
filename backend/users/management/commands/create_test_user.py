from django.core.management.base import BaseCommand
from users.models import User, Role


class Command(BaseCommand):
    help = 'Create a test user for development'

    def add_arguments(self, parser):
        parser.add_argument(
            '--email',
            type=str,
            default='test@example.com',
            help='Email for the test user',
        )
        parser.add_argument(
            '--password',
            type=str,
            default='testpass123',
            help='Password for the test user',
        )
        parser.add_argument(
            '--username',
            type=str,
            default='testuser',
            help='Username for the test user',
        )

    def handle(self, *args, **options):
        email = options['email']
        password = options['password']
        username = options['username']

        # Check if user already exists
        if User.objects.filter(email=email).exists():
            self.stdout.write(
                self.style.WARNING(f'User with email {email} already exists.')
            )
            user = User.objects.get(email=email)
            # Update password
            user.set_password(password)
            user.save()
            self.stdout.write(
                self.style.SUCCESS(f'✓ Password updated for user {email}')
            )
        else:
            # Create new user
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                first_name='Test',
                last_name='User',
                is_active=True,
            )
            self.stdout.write(
                self.style.SUCCESS(f'✓ Created user: {email}')
            )

        # Assign default role if it exists
        try:
            default_role = Role.objects.get(codename='user')
            if not user.roles.filter(codename='user').exists():
                user.roles.add(default_role)
                self.stdout.write(
                    self.style.SUCCESS(f'✓ Assigned role "user" to {email}')
                )
        except Role.DoesNotExist:
            self.stdout.write(
                self.style.WARNING('Role "user" does not exist. Run init_permissions first.')
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'\n✓ Test user ready!\n'
                f'  Email: {email}\n'
                f'  Password: {password}\n'
            )
        )

