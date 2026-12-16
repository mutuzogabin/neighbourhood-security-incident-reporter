from django.urls import path
from .views import IncidentListCreateView, IncidentDetailView, IncidentStatusView, WeeklyAnalyticsView

urlpatterns = [
    path("incidents/", IncidentListCreateView.as_view(), name="incident-list-create"),
    path("incidents/<int:incident_id>/", IncidentDetailView.as_view(), name="incident-detail"),
    path("incidents/<int:incident_id>/status/", IncidentStatusView.as_view(), name="incident-status"),
    path("analytics/weekly-by-area/", WeeklyAnalyticsView.as_view(), name="weekly-analytics"),
]
