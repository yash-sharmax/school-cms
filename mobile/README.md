# EBVM School — Android App (React Native)

Android-only React Native app for Govt School of Excellence Bal Vinay
Mandir, Indore. Live data from the same Supabase backend as
https://ebvm.yashx.xyz — admin updates (notices, gallery, faculty,
events, facilities) appear in the app automatically. Enquiries sent
from the app land in the admin panel's Enquiries section.

Screens: Home (hero, stats, notices, events, facilities, gallery),
Notices & News, Photo Gallery (tap to view, prev/next), Faculty,
Contact & Enquiry (call/email tap actions).

Security: HTTPS only (cleartext disabled), public anon key only —
database Row Level Security limits it to public reads + enquiry
insert. No admin credentials in the app.

APK builds on GitHub Actions (`.github/workflows/build-ebvm-apk.yml`)
and publishes to the `ebvm-apk-latest` release.
