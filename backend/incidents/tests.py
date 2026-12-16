from unittest.mock import patch
from django.test import SimpleTestCase, override_settings
from rest_framework.test import APIClient
from types import SimpleNamespace

@override_settings(SUPABASE_URL="https://example.supabase.co", SUPABASE_ANON_KEY="test-key")
class IncidentApiTests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()
        self.valid = {"type": "Theft", "location": "Kigali, Nyamirambo", "incident_time": "2026-12-15T10:30:00Z", "description": "Missing bicycle"}

    @patch("incidents.views.services.create_incident")
    @patch("incidents.views.get_current_user", return_value=None)
    def test_anonymous_report_success_returns_201(self, auth, create):
        create.return_value = {"id": 1, **self.valid, "status": "pending"}
        response = self.client.post("/api/incidents/", self.valid, format="json")
        self.assertEqual(response.status_code, 201)

    def test_bad_input_returns_400(self):
        response = self.client.post("/api/incidents/", {"type": "", "location": ""}, format="json")
        self.assertEqual(response.status_code, 400)

    @patch("incidents.views.services.get_incident", side_effect=__import__("rest_framework.exceptions", fromlist=["NotFound"]).NotFound("Incident not found."))
    def test_missing_incident_returns_404(self, mocked):
        response = self.client.get("/api/incidents/999999/")
        self.assertEqual(response.status_code, 404)

    @patch("incidents.views.get_current_user", return_value=SimpleNamespace(id="resident-1", app_metadata={"role": "resident"}))
    def test_resident_cannot_update_status(self, auth):
        self.client.credentials(HTTP_AUTHORIZATION="Bearer fake-token")
        response = self.client.patch("/api/incidents/1/status/", {"status": "resolved"}, format="json")
        self.assertEqual(response.status_code, 403)

    @patch("incidents.views.services.update_status")
    @patch("incidents.views.get_current_user", return_value=SimpleNamespace(id="leader-1", app_metadata={"role": "leader"}))
    def test_leader_can_update_status(self, auth, update):
        update.return_value = {"id": 1, "status": "resolved"}
        self.client.credentials(HTTP_AUTHORIZATION="Bearer fake-token")
        response = self.client.patch("/api/incidents/1/status/", {"status": "resolved"}, format="json")
        self.assertEqual(response.status_code, 200)
