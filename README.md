# Danya Premium™ — Vercel

Mobile-first one-page playful subscription landing page. Static frontend + optional Vercel Function for choice logs.

## Deploy
1. Upload this folder to a GitHub repository.
2. Import the repository in Vercel; framework preset can be **Other**.
3. For remote choice logs, create an Upstash Redis database and connect it to the Vercel project (or add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Project → Settings → Environment Variables).
4. Redeploy after adding the variables.
5. Open the deployed URL on your phone.

Without Upstash configuration, the page still works, but choice events are stored only in that visitor's browser localStorage and are not remotely visible to Danya.

## View logs
In the Upstash Redis console, open the database's data browser and inspect the list key:
`danya-premium:choices`

Newest events are at the start. Values are JSON objects with `choice`, `detail`, `page`, and `createdAt`.
Possible choice values:
- `yes`
- `think`
- `yes_after_prompt`
- `still_thinking`

## Music
The page creates a small original synthesized festive melody using the Web Audio API. Browsers require a user gesture, so Alya must tap the music control to start it. No audio file or external music service is used.

## Privacy
The page visibly tells the visitor that the selected option is sent to the site creator. The log stores only the button choice and timestamp, not name, email, or message content.