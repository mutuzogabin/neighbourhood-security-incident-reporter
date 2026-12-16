# Neighbourhood Security Incident Reporter

**Student:** MUTUZO SHEMA Gabin  
**Assignment:** #56 — Medium / Government / 4 weeks  
**Roles:** resident, leader

A full-stack starter implementation using Supabase (PostgreSQL + Auth), Django REST Framework, and Next.js.

## Features
- Report an incident anonymously or while signed in.
- Browse incidents, filter by incident type, and open an incident detail page.
- Only a signed-in `leader` can change incident status.
- Anonymous reports are rate-limited (5 reports per IP per minute by default).
- API validation returns HTTP 400 for invalid input and 404 for missing incidents.
- Weekly incidents-per-area analytics endpoint.
- Supabase SQL schema, indexes, row-level security policies, and sample data.
- Django tests for valid reporting, invalid input, missing records, and role restrictions.

## Project structure
```
backend/       Django REST API
frontend/      Next.js application
database/      Supabase SQL setup and role assignment examples
docs/          API contract and demo checklist
```

## 1. Configure Supabase
1. Create a Supabase project.
2. Open **SQL Editor** and run `database/schema.sql`.
3. Copy the Project URL and anon key from **Project Settings → API**.
4. For Django, configure the **service role key** in `backend/.env`. It is used only by the trusted server to write through RLS; never put it in the frontend or commit it.
5. Enable Email authentication in **Authentication → Providers**.
6. Create a leader user through the app, then assign the `leader` role using the SQL/editor procedure described in `database/roles.md`. Do not let users assign their own roles.

The SQL creates the `incidents` table, indexes, RLS policies and ten sample incidents. Base-table access is restricted; the public view exposes no reporter identity.

## 2. Run the Django backend
Requirements: Python 3.11+.

Windows PowerShell:
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env and set SUPABASE_URL and SUPABASE_ANON_KEY
python manage.py migrate
python manage.py runserver
```

Linux/macOS:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env
python manage.py migrate
python manage.py runserver
```

Backend runs at `http://127.0.0.1:8000`. Django uses Supabase Auth to validate incoming access tokens. Anonymous incident creation is permitted; status updates require the `leader` role in the user's trusted `app_metadata`.

## 3. Run the Next.js frontend
Open another terminal:
```bash
cd frontend
npm install
Copy-Item .env.local.example .env.local
# Edit .env.local with the same Supabase URL and anon key
npm run dev
```

Open `http://localhost:3000`.

## 4. Test the API
With the backend running:
```bash
curl http://127.0.0.1:8000/api/incidents/
curl http://127.0.0.1:8000/api/analytics/weekly-by-area/
curl -X POST http://127.0.0.1:8000/api/incidents/ -H "Content-Type: application/json" -d '{"type":"Theft","location":"Kigali, Nyamirambo","incident_time":"2026-12-15T10:30:00Z","description":"A bicycle was reported missing."}'
```

Invalid input example (should return 400):
```bash
curl -X POST http://127.0.0.1:8000/api/incidents/ -H "Content-Type: application/json" -d '{"type":"","location":""}'
```

Missing incident example (should return 404):
```bash
curl http://127.0.0.1:8000/api/incidents/999999/
```

## 5. Run tests
```bash
cd backend
python manage.py test
```

## Important security notes
- Never commit `.env`, `.env.local`, passwords, JWT secrets or service-role keys.
- Public incident responses deliberately omit `reporter_id` to protect reporter identity.
- The Django API is the trusted write path. Do not expose Supabase service-role credentials in the browser.
- Assign roles through trusted Supabase administration only. A user's editable profile metadata must not grant privileges.
- The included SQL RLS setup denies direct client access to the base table. Django uses the service-role key server-side to enforce validated writes. Keep the service-role key out of the frontend.

See `docs/demo-checklist.md` for the four-week checkpoint demonstration.
