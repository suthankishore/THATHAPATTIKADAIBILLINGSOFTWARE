import os
from django.core.management.base import BaseCommand, CommandError
from apps.users.models import User


class Command(BaseCommand):
    help = "Idempotently create an initial superuser admin from ADMIN_USERNAME and ADMIN_PASSWORD env vars."

    def handle(self, *args, **options):
        username = os.getenv("ADMIN_USERNAME", "").strip()
        password = os.getenv("ADMIN_PASSWORD", "")

        if not username or not password:
            raise CommandError(
                "ADMIN_USERNAME and ADMIN_PASSWORD environment variables must be set (no default fallback allowed)."
            )

        existing = User.objects.filter(username=username).first()
        if existing:
            self.stdout.write(self.style.NOTICE(f"Admin account '{username}' already exists."))
            return

        User.objects.create_superuser(username=username, password=password)
        self.stdout.write(self.style.SUCCESS(f"Admin superuser '{username}' created successfully."))
