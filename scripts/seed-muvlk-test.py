"""Create synthetic JWT sessions only in the isolated test database."""
import json
import os
import secrets
import sys
from pathlib import Path
os.environ["DJANGO_SETTINGS_MODULE"] = "chat_test_settings"
sys.path.insert(0, os.environ.get("GHARWORK_BACKEND_ROOT", str(Path(__file__).resolve().parents[2] / "ghar-work-backend")))
import django
django.setup()
from django.conf import settings
from django.core.management import call_command
from rest_framework_simplejwt.tokens import RefreshToken
from apps.chat.tests import fixture
from apps.common import testing
assert settings.DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3"
call_command("migrate", verbosity=0)
if os.environ.get('CHAT_TEST_HOSTED') == '1':
    from django.db import connection
    from apps.bookings.models import Booking
    # The real app's idempotency namespace must never reuse production booking IDs.
    sequence = 2**45 + secrets.randbelow(2**45)
    with connection.cursor() as cursor:
        cursor.execute('UPDATE sqlite_sequence SET seq = %s WHERE name = %s', [sequence, Booking._meta.db_table])
        if not cursor.rowcount:
            cursor.execute('INSERT INTO sqlite_sequence (name, seq) VALUES (%s, %s)', [Booking._meta.db_table, sequence])
customer, worker, outsider, booking = fixture()
from apps.profiles.models import CustomerProfile
CustomerProfile.objects.create(user=outsider, first_name="Test", last_name="Outsider", latitude=31.5, longitude=74.3)
for profile in (customer.customer_profile, worker.worker_profile):
    profile.latitude, profile.longitude = 31.5, 74.3
    profile.save(update_fields=["latitude", "longitude"])
records = {}
accounts = [("customer", customer), ("worker", worker), ("outsider", outsider), ("legacy", testing.customer("Legacy"))]
if os.environ.get("CHAT_TEST_HOSTED") != "1":
    electrician = testing.worker("Bilal")
    testing.offer(electrician, testing.category("Electrical"), price=1800)
    other = testing.worker("Omar")
    testing.offer(other, testing.category("Painting"))
    accounts.extend([("electrician", electrician), ("other", other), ("buyer", testing.customer("Ayesha"))])
for name, user in accounts:
    refresh = RefreshToken.for_user(user)
    records[name] = {"id": user.pk, "role": user.role.role_key, "access": str(refresh.access_token), "refresh": str(refresh),
                     "profile": getattr(getattr(user, "customer_profile", None) or getattr(user, "worker_profile", None), "pk", None)}
Path(sys.argv[1]).write_text(json.dumps({"accounts": records, "bookingId": booking.pk}))
print("Synthetic accounts and local booking created.")
