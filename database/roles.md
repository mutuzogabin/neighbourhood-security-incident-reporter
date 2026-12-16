# Assigning the leader role safely

The application checks `user.app_metadata.role`. This metadata is controlled by trusted administrators and cannot be changed by the signed-in user through normal profile editing.

For a classroom/demo project, use the Supabase Dashboard:
1. Open **Authentication → Users** and select the account that should be a leader.
2. Use the user management controls / trusted admin API to set **App Metadata** to:
   ```json
   { "role": "leader" }
   ```
3. Sign out and sign in again so the account receives a fresh access token.
4. All other accounts should have no leader role (or `role: resident`).

Do not put the Supabase service-role key in Next.js or commit it to source control. For production, assign roles only through a protected server-side administrative workflow.
