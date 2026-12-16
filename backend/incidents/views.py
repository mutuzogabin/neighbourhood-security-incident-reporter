from django.core.cache import cache
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import Throttled
from .auth import get_current_user, require_leader
from .serializers import IncidentCreateSerializer, IncidentStatusSerializer
from . import services

class IncidentListCreateView(APIView):
    def get(self, request):
        incident_type = request.query_params.get("type")
        if incident_type and incident_type not in ["Theft", "Suspicious Activity", "Vandalism", "Assault", "Noise", "Traffic", "Other"]:
            return Response({"detail": "Unknown incident type."}, status=400)
        try:
            page = max(1, int(request.query_params.get("page", 1)))
        except ValueError:
            page = 1
        return Response(services.list_incidents(incident_type, page))

    def post(self, request):
        user = get_current_user(request, required=False)
        if user is None:
            ip = request.META.get("REMOTE_ADDR", "unknown")
            key = f"anonymous-report:{ip}"
            count = cache.get(key, 0)
            if count >= settings.ANONYMOUS_REPORTS_PER_MINUTE:
                raise Throttled(detail="Too many anonymous reports. Please wait a minute and try again.")
            cache.set(key, count + 1, timeout=60)
        serializer = IncidentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        reporter_id = str(user.id) if user else None
        created = services.create_incident(serializer.validated_data, reporter_id)
        return Response(created, status=status.HTTP_201_CREATED)

class IncidentDetailView(APIView):
    def get(self, request, incident_id):
        return Response(services.get_incident(incident_id))

class IncidentStatusView(APIView):
    def patch(self, request, incident_id):
        user = get_current_user(request, required=True)
        require_leader(user)
        serializer = IncidentStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(services.update_status(incident_id, serializer.validated_data["status"]))

class WeeklyAnalyticsView(APIView):
    def get(self, request):
        return Response({"period": "last 7 days", "results": services.weekly_by_area()})
