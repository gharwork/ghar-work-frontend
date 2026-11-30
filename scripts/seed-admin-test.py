"""Create synthetic admin-console records only in the isolated test database."""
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
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import User
from apps.administration.services import AdminAuthService
from apps.bookings.models import Booking
from apps.categories.models import ServiceCategory
from apps.job_listings.models import JobListing
from apps.profiles.models import CustomerProfile, WorkerProfile
from apps.roles.models import Role

assert settings.DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3"
call_command("migrate", verbosity=0)

roles = {key: Role.objects.create(role_key=key, role_display_name=key.title()) for key in ("ADMIN", "CUSTOMER", "WORKER")}


def person(index, first, last, role):
    return User.objects.create_user(
        phone=f"+92300000{index:04d}", first_name=first, last_name=last, role=roles[role], is_verified=True
    )


admin = person(1, "Ada", "Admin", "ADMIN")
AdminAuthService.set_credentials(admin, os.environ["ADMIN_USERNAME"], os.environ["ADMIN_PASSWORD"])
ali, sara = person(2, "Ali", "Customer", "CUSTOMER"), person(3, "Sara", "Khan", "CUSTOMER")
usman, bilal = person(4, "Usman", "Worker", "WORKER"), person(5, "Bilal", "Ahmed", "WORKER")
for index in range(12):
    person(100 + index, "Extra", f"Member {index + 1}", "CUSTOMER")

ali_profile = CustomerProfile.objects.create(user=ali, first_name="Ali", last_name="Customer", city="Lahore", latitude=31.52, longitude=74.36)
sara_profile = CustomerProfile.objects.create(user=sara, first_name="Sara", last_name="Khan", city="Karachi", latitude=24.86, longitude=67.01)
plumbing = ServiceCategory.objects.create(service_name="Plumbing", service_key="PLUMBING")
electrical = ServiceCategory.objects.create(service_name="Electrical", service_key="ELECTRICAL")


def worker(user, cnic, verified):
    profile = WorkerProfile.objects.create(
        user=user,
        first_name=user.first_name,
        last_name=user.last_name,
        cnic_number=cnic,
        bio="Synthetic test worker",
        years_experience=4,
        starting_price=1500,
        city="Lahore", latitude=31.52, longitude=74.36,
        is_verified_worker=verified,
    )
    profile.categories.add(plumbing)
    return profile


usman_profile, bilal_profile = worker(usman, "35202-0000000-1", False), worker(bilal, "35202-0000000-2", True)


def listing(title, owner, status="OPEN", category=plumbing):
    return JobListing.objects.create(
        customer_profile=owner, service_category=category, title=title,
        formatted_address="Gulberg, Lahore", budget=2500, status=status,
    )


open_listing = listing("Fix kitchen tap", ali_profile)
listing("Install ceiling fan", sara_profile, category=electrical)


def booking(title, status):
    return Booking.objects.create(
        job_listing=listing(title, ali_profile, "ASSIGNED"),
        customer_profile=ali_profile,
        worker_profile=usman_profile,
        price_snapshot=1800,
        formatted_address="Gulberg, Lahore",
        status=status,
        cancel_requested_at=timezone.now() if status == "CANCEL_REQUESTED" else None,
    )


disputed, running = booking("Repair geyser", "CANCEL_REQUESTED"), booking("Paint the gate", "IN_PROGRESS")


def session(user, profile=None):
    refresh = RefreshToken.for_user(user)
    return {"id": user.pk, "role": user.role.role_key, "access": str(refresh.access_token),
            "refresh": str(refresh), "profile": getattr(profile, "pk", None)}


Path(sys.argv[1]).write_text(json.dumps({
    "admin": session(admin),
    "customer": session(ali, ali_profile),
    "ids": {"sara": sara.pk, "usman": usman_profile.pk, "disputed": disputed.pk,
            "running": running.pk, "openListing": open_listing.pk},
}))
print("Synthetic admin console records created.")
