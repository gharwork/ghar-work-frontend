"""Isolated SQLite settings. Never import from production settings or deploy."""
import os
os.environ.setdefault("DJANGO_SECRET_KEY", "local-synthetic-testing-only-" * 3)
for name in ("DATABASE_NAME", "DATABASE_USER", "DATABASE_PASSWORD"):
    os.environ.setdefault(name, "unused-local-test")
from .settings import *  # noqa: F403

DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": os.environ.get("CHAT_TEST_DATABASE", ":memory:"), "OPTIONS": {"timeout": 20, "transaction_mode": "IMMEDIATE"}}}
ALLOWED_HOSTS = ["127.0.0.1", "localhost", "testserver"]
CORS_ALLOWED_ORIGINS = [os.environ.get("CHAT_TEST_ORIGIN", "http://127.0.0.1:5188")]
MUVLK_ALLOWED_ORIGINS = CORS_ALLOWED_ORIGINS
MUVLK_ENABLED = True
MUVLK_APP_ID = os.environ.get("MUVLK_APP_ID", "gharwork-local")
MUVLK_CONTROL_URL = os.environ.get("MUVLK_CONTROL_URL", "http://127.0.0.1:5190")
MUVLK_SIGNALING_URL = os.environ.get("MUVLK_SIGNALING_URL", "ws://127.0.0.1:5190/v1")
MUVLK_APPLICATION_SECRET = os.environ.get("MUVLK_APPLICATION_SECRET", "local-test-only-not-production-secret")
REST_FRAMEWORK = {**REST_FRAMEWORK, "DEFAULT_THROTTLE_CLASSES": []}
