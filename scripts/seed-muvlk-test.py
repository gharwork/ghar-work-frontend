"""Create synthetic JWT sessions only in the isolated test database."""
import json
import os
import sys
from pathlib import Path
os.environ["DJANGO_SETTINGS_MODULE"] = "config.chat_test_settings"
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "integration/backend"))
import django
django.setup()
from django.conf import settings
from django.core.management import call_command
from rest_framework_simplejwt.tokens import RefreshToken
from apps.chat.tests import fixture
assert settings.DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3"
call_command("migrate", verbosity=0)
customer, worker, outsider, booking = fixture()
records = {}
for name, user in (("customer", customer), ("worker", worker), ("outsider", outsider)):
    refresh = RefreshToken.for_user(user)
    records[name] = {"id": user.pk, "role": user.role.role_key, "access": str(refresh.access_token), "refresh": str(refresh),
                     "profile": getattr(getattr(user, "customer_profile", None) or getattr(user, "worker_profile", None), "pk", None)}
Path(sys.argv[1]).write_text(json.dumps({"accounts": records, "bookingId": booking.pk}))
print("Synthetic accounts and local booking created.")
