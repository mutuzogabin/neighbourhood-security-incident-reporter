from functools import lru_cache
from django.conf import settings
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied
from supabase import create_client

@lru_cache(maxsize=1)
def _supabase_client():
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise AuthenticationFailed("Supabase authentication is not configured on the server.")
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)

def get_current_user(request, required=False):
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        if required:
            raise AuthenticationFailed("A valid Bearer access token is required.")
        return None
    token = header.split(" ", 1)[1].strip()
    if not token:
        raise AuthenticationFailed("Access token is empty.")
    try:
        response = _supabase_client().auth.get_user(token)
        return response.user
    except Exception:
        raise AuthenticationFailed("Invalid or expired Supabase access token.")

def require_leader(user):
    if user is None:
        raise AuthenticationFailed("Sign in as a leader to perform this action.")
    # app_metadata is controlled by trusted Supabase administration, not the user.
    app_metadata = getattr(user, "app_metadata", {}) or {}
    if app_metadata.get("role") != "leader":
        raise PermissionDenied("Only a leader can update incident status.")
