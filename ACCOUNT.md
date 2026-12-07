# Noera account setup

Configure a dedicated Supabase Auth project with email signup enabled, a trusted SMTP sender and a confirmation template containing {{ .Token }}. Set appropriate OTP expiry, resend and verification limits at the provider. Only email verification creates a signed-in UI. No learner data tables are required. Bookmarks remain device-local.

Set data-origin on the account.js script to the exact HTTPS project origin and data-key to its sb_publishable_ key. Replace connect-src 'none' with connect-src followed by that exact origin in the document CSP. The entry stays hidden until data-email-ready is set to true after verifying SMTP and both signup and magic-link email templates. Never include privileged keys. Tokens are kept in memory until reload, logout or expiration.

When updating JS, regenerate each SHA-384 integrity value and corresponding CSP source from the exact published bytes. Preserve LF bytes on deployment. Test real email delivery, expired codes, provider throttling and sign-out before enabling the release.
