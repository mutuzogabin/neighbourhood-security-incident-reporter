from functools import lru_cache
from django.conf import settings
from rest_framework.exceptions import APIException, NotFound
from supabase import create_client

@lru_cache(maxsize=1)
def supabase_client():
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
        raise APIException("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.")
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

def public_incident(row):
    # Never return reporter_id: reporter identity is private.
    return {key: row.get(key) for key in ["id", "type", "location", "incident_time", "description", "status", "created_at"]}

PAGE_SIZE = 6

def list_incidents(incident_type=None, page=1):
    page = max(1, page)
    offset = (page - 1) * PAGE_SIZE
    query = supabase_client().table("incidents").select("id,type,location,incident_time,description,status,created_at", count="exact").order("created_at", desc=True).range(offset, offset + PAGE_SIZE - 1)
    if incident_type:
        query = query.eq("type", incident_type)
    result = query.execute()
    total = result.count or 0
    return {
        "results": [public_incident(x) for x in result.data],
        "count": total,
        "page": page,
        "total_pages": max(1, -(-total // PAGE_SIZE)),
    }

def get_incident(incident_id):
    rows = supabase_client().table("incidents").select("id,type,location,incident_time,description,status,created_at").eq("id", incident_id).limit(1).execute().data
    if not rows:
        raise NotFound("Incident not found.")
    return public_incident(rows[0])

def create_incident(data, reporter_id=None):
    payload = dict(data)
    if hasattr(payload.get("incident_time"), "isoformat"):
        payload["incident_time"] = payload["incident_time"].isoformat()
    payload["reporter_id"] = reporter_id
    result = supabase_client().table("incidents").insert(payload).execute()
    return public_incident(result.data[0])

def update_status(incident_id, status):
    result = supabase_client().table("incidents").update({"status": status}).eq("id", incident_id).execute()
    if not result.data:
        raise NotFound("Incident not found.")
    return public_incident(result.data[0])

def weekly_by_area():
    # Pull recent records and aggregate in Django for a portable starter implementation.
    rows = supabase_client().table("incidents").select("location,incident_time").execute().data
    from collections import Counter
    from datetime import datetime, timedelta, timezone
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)
    counts = Counter()
    for row in rows:
        value = row.get("incident_time")
        if not value:
            continue
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed >= cutoff:
            counts[row.get("location", "Unknown")] += 1
    return [{"area": area, "incidents": count} for area, count in sorted(counts.items())]
