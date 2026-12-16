# Four-week implementation and demo checklist

## Week 1 — Supabase database and first endpoint
- [ ] Run `database/schema.sql` in Supabase.
- [ ] Show `incidents` table, primary key, foreign key to `auth.users`, NOT NULL rules, indexes and ten sample rows.
- [ ] Explain why `reporter_id` is nullable (anonymous reporting).
- [ ] Run GET `/api/incidents/` in a browser and with curl.

## Week 2 — Django API and business rules
- [ ] Demonstrate POST report creation.
- [ ] Submit an invalid type or empty location; show HTTP 400 and the readable validation message.
- [ ] Request a missing incident; show HTTP 404.
- [ ] Submit more than the configured anonymous limit in one minute; show HTTP 429.
- [ ] Explain that rate limiting and validation are enforced on the server, not only in the browser.

## Week 3 — Next.js client
- [ ] Demonstrate the incident list, type filter, report form and detail page.
- [ ] Show loading, empty and error states.
- [ ] Open browser Network tools and identify the request method, URL, status and JSON response.

## Week 4 — Authentication and integration
- [ ] Sign up and sign in using Supabase Auth.
- [ ] Show the access token being sent to Django in the Authorization header.
- [ ] Demonstrate that a resident receives HTTP 403 when attempting a status update.
- [ ] Demonstrate that a trusted leader can update status.
- [ ] Explain that public API responses omit reporter identity.
- [ ] Run `python manage.py test` and show test results.
- [ ] Demo question: Which tier talks to Supabase? The Django backend talks to Supabase for incident data and validates the Supabase access token; the Next.js client uses Supabase Auth for sign-up/sign-in.
