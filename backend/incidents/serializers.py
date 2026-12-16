from rest_framework import serializers
from datetime import timezone as dt_timezone

INCIDENT_TYPES = ["Theft", "Suspicious Activity", "Vandalism", "Assault", "Noise", "Traffic", "Other"]
STATUSES = ["pending", "investigating", "resolved", "dismissed"]

class IncidentCreateSerializer(serializers.Serializer):
    type = serializers.ChoiceField(choices=INCIDENT_TYPES)
    location = serializers.CharField(max_length=180, trim_whitespace=True)
    incident_time = serializers.DateTimeField()
    description = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")

    def validate_location(self, value):
        if not value.strip():
            raise serializers.ValidationError("Location is required.")
        return value.strip()

class IncidentStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=STATUSES)
