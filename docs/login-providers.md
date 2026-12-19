# Sign in with Google, GitHub and Microsoft

Chorono Web uses the existing confidential `chorono-web` client and Chorono Server session. Both sign-in and registration start the authorization code flow. Keycloak handles first sign-in and account linking. Provider access tokens and client secrets stay out of the Web app.

## Configure Keycloak

1. In the Chorono realm, check that the Web client has Standard Flow enabled and the exact Web callback registered, for example `https://www.chorono.com/auth/callback`. Keep the existing password flow and session settings. Verify that the browser flow includes the Identity Provider Redirector.
2. In **Identity providers**, add the providers you want to offer. Use the exact aliases below. Use the Google callback below. For GitHub and Microsoft, copy the **Redirect URI** shown by Keycloak.

   | Provider | Keycloak alias | Provider setting |
   | --- | --- | --- |
   | Google | `chorono-google` (OIDC) | OAuth web client, `https://api.chorono.com/api/v1/auth/google/callback` |
   | GitHub | `github` | OAuth app, authorization callback URL |
   | Microsoft | `microsoft` | Microsoft Entra app registration, Web redirect URI |

   For Google, deploy the Chorono Server routes under `https://api.chorono.com/api/v1/auth/google/` and configure the Chorono realm with `deploy/keycloak/google.py` in the server repository. Use the same public `CHORONO_GOOGLE_CLIENT_ID` on the API. Store the secret in Keycloak. Web sends the browser to `/api/v1/auth/google/start` on the API with a one-use key. Chorono Server handles the broker redirects and cookies internally. Only Google and Chorono URLs should reach the browser. The Google callback passes a one-time ticket to the broker for token exchange. A challenge requiring an interactive form stops the flow and returns the user to Chorono to try another sign-in method. Never auto-link accounts to avoid a challenge. Keep the other realms unchanged. See the [Keycloak identity brokering guide](https://www.keycloak.org/docs/latest/server_admin/index.html#_identity_broker).
3. Enter each app's client ID and secret in Keycloak. Make sure the resulting identity has a verified email. Test email verification for providers that omit it, including GitHub accounts with private email. Preserve proof of ownership when linking an existing account. Avoid automatically linking accounts by matching email alone.
4. Confirm that the realm's first login and post-login flows enforce the intended enrollment, account verification and MFA requirements. Test an account with OTP enabled before rollout.

## Enable on Web

Set these server-side environment variables for the deployment. Use `google` on Web for the `chorono-google` broker. Add `github` or `microsoft` to the comma-separated list only once configured and tested.

```dotenv
CHORONO_WEB_LOGIN_PROVIDERS=google
CHORONO_WEB_ORIGIN=https://www.chorono.com
CHORONO_SERVER_URL=https://api.chorono.com
```

Keep `CHORONO_WEB_PROXY_SECRET` aligned with Chorono Server, and match its `WEB_ORIGIN` to `CHORONO_WEB_ORIGIN`. Use a separate test realm and matching Web callback for development. The Keycloak authorization endpoint must use HTTPS. The provider list is empty by default and is also hidden if the proxy secret is missing. Restart or redeploy Web after changes. Remove an alias to hide its button and reject new starts for that provider. Disable the provider in Keycloak to disable it realm-wide.

## Check the flow

- Open `/login` and `/register`. Verify the configured buttons and the email form. Check cancellation, first sign-in, repeat sign-in and logout for each provider.
- Confirm that the same user reaches their existing dashboard after verified linking. Check that a restricted account goes to recovery.
- Check `/login?confirm=account` and sign-in initiated from Chorono Editor. The return should lead to account settings or the initiating editor, respectively.
- Open an animation and choose **Add to my library**. Sign in on the new tab, then return and click **Save to my library**.
- Run `npm test` for automated coverage. The provider tests use a simulated account server. They do not validate live OAuth credentials.

The [Google G icon](https://developers.google.com/static/identity/images/g-logo.png) comes from the [Google sign-in branding guidelines](https://developers.google.com/identity/branding-guidelines).
