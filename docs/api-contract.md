# API contract

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint | Purpose | Expected success |
|---|---|---|---|
| GET | `/incidents/` | List public incidents | 200 |
| GET | `/incidents/?type=Theft` | Filter by type | 200 |
| POST | `/incidents/` | Create a report (anonymous or authenticated) | 201 |
| GET | `/incidents/{id}/` | Incident details | 200 / 404 |
| PATCH | `/incidents/{id}/status/` | Leader changes status | 200 / 401 / 403 / 404 |
| GET | `/analytics/weekly-by-area/` | Incidents per area in last seven days | 200 |

### Create request
```json
{"type":"Theft","location":"Kigali, Nyamirambo","incident_time":"2026-12-15T10:30:00Z","description":"A bicycle was reported missing."}
```

### Create response (201)
```json
{"id":1,"type":"Theft","location":"Kigali, Nyamirambo","incident_time":"2026-12-15T10:30:00+00:00","description":"A bicycle was reported missing.","status":"pending","created_at":"2026-12-15T10:35:00+00:00"}
```

### Status update
Send `PATCH /incidents/1/status/` with `Authorization: Bearer <supabase-access-token>` and `{"status":"investigating"}`. Only trusted `app_metadata.role = leader` is accepted.

### Status codes
- `200`: successful read/update.
- `201`: report created.
- `400`: invalid type, missing/invalid location or time, or invalid status.
- `401`: missing/invalid/expired access token on protected operation.
- `403`: signed-in user is not a leader.
- `404`: incident does not exist.
- `429`: anonymous reporting rate limit exceeded.
