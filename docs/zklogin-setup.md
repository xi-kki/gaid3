# Set up Google sign-in (zkLogin)

Gaid3 turns a Google login into a Sui address. It needs one Google OAuth client.
If `VITE_GOOGLE_CLIENT_ID` is missing, the site falls back to a demo wallet.
If the client was deleted, Google shows `deleted_client`.

## Steps

1. Open Google Cloud Console, then APIs and Services, then Credentials.
2. Create credentials, OAuth client ID, type **Web application**.
3. Authorized JavaScript origins: `https://gaid3.vercel.app` (add `http://localhost:5173` for local work).
4. Authorized redirect URIs: `https://gaid3.vercel.app/zklogin-callback.html`.
5. Copy the client ID (it ends in `.apps.googleusercontent.com`). It is public, not a secret.
6. In Vercel, project Settings, Environment Variables: set `VITE_GOOGLE_CLIENT_ID` for Production.
7. Redeploy. `VITE_` variables are baked in at build time, so a redeploy is required.

## Check it works

- `GET /api/health` shows `"enokiZkLogin": true` once `ENOKI_API_KEY` is set on the server.
- Click sign in. Google should show the account picker, then the wallet chip shows a Sui address.

## Common problems

| Symptom | Cause |
|---|---|
| `deleted_client` | The client ID in Vercel was deleted. Create a new one and redeploy. |
| `redirect_uri_mismatch` | The redirect URI in step 4 does not match exactly. |
| Demo wallet appears | `VITE_GOOGLE_CLIENT_ID` was not set at build time. |
