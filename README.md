# 2027 Planner — Vercel starter

This starter deploys the current planner as a website and adds a secure server-side
OpenAI endpoint at `/api/widget`.

## Important current limitation
The planner HTML still stores its entries in this browser's local storage. The Supabase
table is prepared, but cloud login/sync is not yet wired into the planner interface.
Do not treat this deployment as cloud-synced until that integration is completed.

## Deploy
1. Upload this folder's contents to a new GitHub repository.
2. In Vercel, choose Add New > Project and import that repository.
3. Deploy with the default settings.
4. In Vercel Project > Settings > Environment Variables, add:
   - `OPENAI_API_KEY` = your secret OpenAI API key
   - optionally `OPENAI_MODEL` = `gpt-4.1-mini`
5. Redeploy after adding environment variables.

Never place the OpenAI key in `public/index.html`, GitHub, or browser code.

## Supabase
1. Open your Supabase project.
2. Go to SQL Editor > New query.
3. Paste the contents of `supabase-schema.sql` and click Run.

This creates a private per-user JSON data table with row-level security. The next
frontend integration step must add Supabase Auth and read/write the signed-in user's row.

## AI endpoint test
After deployment, send a POST request to `/api/widget` with JSON:
`{"prompt":"A weekly reading tracker with a progress ring and notes"}`

The endpoint returns a structured widget concept. The existing Widget Studio UI is not
connected to this endpoint yet; that is the next frontend wiring step.
