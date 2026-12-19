# Sign in with Google, GitHub and Microsoft

Chorono Web uses the existing confidential `chorono-web` client and Chorono Server session. Both sign-in and registration start the authorization code flow. Keycloak handles first sign-in and account linking. Provider access tokens and client secrets stay out of the Web app.

## Configure Keycloak

1. In the Chorono realm, check that the Web client has Standard Flow enabled and the exact Web callback registered, for example `https://www.chorono.com/auth/callback`. Keep the existing password flow and session settings. Verify that the browser flow includes the Identity Provider Redirector.
2. In **Identity providers**, add the providers you want to offer. Use the exact aliases below. Copy the **Redirect URI** shown by Keycloak into each provider's app registration.

   | Provider | Keycloak alias | Provider setting |
   | --- | --- | --- |
   | Google | `google` | OAuth web client, authorized redirect URI |
   | GitHub | `github` | OAuth app, authorization callback URL |
   | Microsoft | `microsoft` | Microsoft Entra app registration, Web redirect URI |

   Each provider returns to its own Keycloak broker endpoint, normally `<issuer>/broker/<alias>/endpoint`. Only Keycloak returns to `/auth/callback` on Chorono Web. See the [Keycloak identity brokering guide](https://www.keycloak.org/docs/latest/server_admin/index.html#_identity_broker).
3. Enter each app's client ID and secret in Keycloak. Make sure the resulting identity has a verified email. Test email verification for providers that omit it, including GitHub accounts with private email. Preserve proof of ownership when linking an existing account. Avoid automatically linking accounts by matching email alone.
4. Confirm that the realm's first login and post-login flows enforce the intended enrollment, account verification and MFA requirements. Test an account with OTP enabled before rollout.

## Enable on Web

Set these server-side environment variables for the deployment. Enable only aliases that have been configured and tested in that realm.

```dotenv
CHORONO_WEB_LOGIN_PROVIDERS=google,github,microsoft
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
