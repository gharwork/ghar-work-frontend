"""Create synthetic marketplace records only in the isolated test database."""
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

from apps.common import testing
from apps.job_listings.models import JobListing

assert settings.DATABASES["default"]["ENGINE"] == "django.db.backends.sqlite3"
call_command("migrate", verbosity=0)

plumbing, cleaning, electrician, painter = (
    testing.category(name) for name in ("Plumbing", "Cleaning", "Electrician", "Painter")
)
ayesha = testing.customer("Ayesha")
sana = testing.customer("Sana", city="Karachi", location=testing.KARACHI)
bilal = testing.worker("Bilal", bio="Licensed plumber serving Lahore for nine years.", years_experience=9, jobs_completed=42)
usman = testing.worker("Usman", years_experience=2)
hamza = testing.worker("Hamza", city="Karachi", location=testing.KARACHI, years_experience=6, show_phone=False)
zain = testing.worker("Zain", verified=False)
zain.worker_profile.categories.add(plumbing)
admin = testing.User.objects.create_user(email="market-admin@example.invalid", role=testing.role("ADMIN"))

testing.offer(bilal, plumbing, price=1800, years_experience=9, description="Leak repair, fittings and drain cleaning with a 7-day guarantee.")
testing.offer(bilal, cleaning, price=2500, years_experience=3, description="Deep cleaning for kitchens and bathrooms.")
testing.offer(usman, plumbing, price=1200, years_experience=2)
testing.offer(hamza, plumbing, price=2600, years_experience=6, description="Complete bathroom plumbing.")
for index in range(13):
    extra = testing.worker(f"Extra{index + 1}", years_experience=index % 7)
    testing.offer(extra, electrician, price=900 + index * 100)


def job(owner, category, title, budget, description, location=testing.LAHORE):
    profile = owner.customer_profile
    return JobListing.objects.create(
        customer_profile=profile, service_category=category, title=title, budget=budget, status="OPEN",
        description=description, formatted_address=profile.formatted_address,
        latitude=location[0], longitude=location[1],
    )


leak = job(ayesha, plumbing, "Fix kitchen sink leak", 3000, "Water drips under the sink. Need it fixed this week.")
paint = job(sana, painter, "Paint the living room", 15000, "One room, two coats.", testing.KARACHI)
job(sana, cleaning, "Deep clean two bathrooms", None, "", testing.KARACHI)


def session(user):
    refresh = RefreshToken.for_user(user)
    role = user.role.role_key
    profile = user.customer_profile if role == "CUSTOMER" else getattr(user, "worker_profile", None)
    return {"id": user.pk, "role": role, "profile": getattr(profile, "pk", None), "phone": user.phone,
            "access": str(refresh.access_token), "refresh": str(refresh)}


Path(sys.argv[1]).write_text(json.dumps({
    "customer": session(ayesha), "worker": session(bilal), "admin": session(admin), "unverified": session(zain), "newcomer": session(zain),
    "ids": {"plumbing": plumbing.pk, "electrician": electrician.pk, "bilal": bilal.worker_profile.pk,
            "hamza": hamza.worker_profile.pk, "leak": leak.pk, "paint": paint.pk},
}))
