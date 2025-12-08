from django.core.management.base import BaseCommand
from users.models import User
from marketplace.models import Wallet


class Command(BaseCommand):
    help = 'Creates default admin user if it does not exist'

    def handle(self, *args, **options):
        admin_username = 'admin'
        admin_password = 'admin'  # In production, this should be hashed
        admin_email = 'admin@example.com'
        admin_phone = '+1000000000'

        try:
            admin_user = User.objects.get(username=admin_username)
            self.stdout.write(
                self.style.SUCCESS(f'Admin user "{admin_username}" already exists')
            )
            
            # Ensure admin has correct role
            if admin_user.role != 1:
                admin_user.role = 1
                admin_user.save()
                self.stdout.write(
                    self.style.SUCCESS(f'Updated admin role for "{admin_username}"')
                )
                
        except User.DoesNotExist:
            # Create admin user
            admin_user = User(
                username=admin_username,
                email=admin_email,
                phone=admin_phone,
                role=1  # Admin role
            )
            admin_user.set_password(admin_password)  # Hash the password
            admin_user.save()
            
            # Create admin wallet
            Wallet.objects.get_or_create(
                user=admin_user,
                defaults={'balance': 100000.00}  # Give admin $100,000
            )
            
            self.stdout.write(
                self.style.SUCCESS(f'Created admin user "{admin_username}" with password "{admin_password}"')
            )
            
        # Ensure admin has a wallet
        wallet, created = Wallet.objects.get_or_create(
            user=admin_user,
            defaults={'balance': 100000.00}
        )
        
        if created:
            self.stdout.write(
                self.style.SUCCESS(f'Created wallet for admin with $100,000 balance')
            )
