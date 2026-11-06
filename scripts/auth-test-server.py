"""Local-only auth browser fixture; real Django/JWT/DB, synthetic Google and SMS."""
import os
import sys
from pathlib import Path
from unittest.mock import patch

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "integration/backend"))
os.environ["DJANGO_SETTINGS_MODULE"] = "config.chat_test_settings"
os.environ["GOOGLE_CLIENT_ID"] = "synthetic.apps.googleusercontent.com"
os.environ["SMS_DEV_MODE"] = "true"

import django
django.setup()
from django.conf import settings
from django.core.management import call_command
from apps.accounts.models import User
from apps.categories.models import ServiceCategory
from apps.profiles.models import CustomerProfile, WorkerProfile
from apps.roles.models import Role

assert settings.DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3"
assert Path(settings.DATABASES["default"]["NAME"]).resolve().is_relative_to(root / "artifacts/auth")
call_command("migrate", verbosity=0)
for role in ("CUSTOMER", "WORKER"):
    entry = Role.objects.create(role_key=role, role_display_name=role.title())
    user = User.objects.create_user(
        phone="+923001234567" if role == "CUSTOMER" else "+923001234568",
        email=f"existing-{role.lower()}@example.invalid", google_id=f"existing-{role.lower()}",
        role=entry, first_name="Synthetic", last_name=role.title(), is_verified=True,
    )
    fields = dict(user=user, first_name="Synthetic", last_name=role.title(), address_line="Model Town", city="Lahore")
    if role == "CUSTOMER":
        CustomerProfile.objects.create(**fields)
    else:
        WorkerProfile.objects.create(**fields, cnic_number="35202-1111111-2")
ServiceCategory.objects.create(service_key="PLUMBING", service_name="Plumbing")


def synthetic_google(token, *args, **kwargs):
    if token not in ("existing-customer", "existing-worker", "new-customer", "new-worker"):
        raise ValueError("Unknown synthetic credential")
    return {"sub": token, "email": f"{token}@example.invalid", "email_verified": True,
            "given_name": "Synthetic", "family_name": "Signup"}


with patch("apps.accounts.views.google_auth_view.id_token.verify_oauth2_token", side_effect=synthetic_google), patch("apps.accounts.views.phone_otp_view.SMSService.send_otp"):
    call_command("runserver", "127.0.0.1:5189", use_reloader=False)
