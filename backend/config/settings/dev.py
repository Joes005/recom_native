import os
from .base import *  # noqa: F401, F403

DEBUG = True

# Allow local in-memory cache fallback if Redis is not running in local dev
REDIS_URL = os.getenv("REDIS_URL", "")
if REDIS_URL and os.getenv("USE_REDIS_CACHE", "False").lower() == "true":
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.redis.RedisCache",
            "LOCATION": REDIS_URL,
        }
    }
else:
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    }
