ANKIT RAJ WASHING CENTRE — WEBSITE PACKAGE
==========================================

FILES
- index.html, styles.css, app.js: public responsive website
- admin.html, admin.css, admin.js: admin login and content dashboard
- firebase-config.js: add your own Firebase web-app configuration here
- assets/: your supplied shop photos and logo reference

IMPORTANT: Admin Login is implemented with Firebase Authentication, Firestore and Firebase Storage.
It will not authenticate until you connect your own Firebase project and create the admin account.
No password is hardcoded in the website.

FIREBASE SETUP (one-time)
1. Open https://console.firebase.google.com/ and create a Firebase project.
2. Add a Web App and copy its config.
3. Open firebase-config.js and replace all PASTE_/YOUR_ placeholders.
   Set adminEmail to the exact email address you will use for admin login.
4. Firebase Console > Authentication > Get started > Sign-in method:
   enable Email/Password.
5. Authentication > Users > Add user:
   create your admin email and a strong password. Do not share the password.
6. Firebase Console > Firestore Database > Create database.
7. Firebase Console > Storage > Get started.
8. In Firestore Rules, use the following rules (replace admin@example.com):

   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /siteContent/public {
         allow read: if true;
         allow write: if request.auth != null
           && request.auth.token.email == "admin@example.com";
       }
     }
   }

9. In Storage Rules, use:

   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /gallery/{allPaths=**} {
         allow read: if true;
         allow write: if request.auth != null
           && request.auth.token.email == "admin@example.com"
           && request.resource.size < 10 * 1024 * 1024
           && request.resource.contentType.matches('image/.*');
       }
     }
   }

10. Replace admin@example.com in BOTH rule sets with your admin email.
11. Upload the whole folder to a static host (GitHub Pages / Firebase Hosting).
    For local testing, use VS Code Live Server; module imports may not work from file://.
12. Open /admin.html, sign in using the Firebase admin account. Edit text, services,
    upload photos, edit photo titles/descriptions, and save. Public homepage reads
    saved content from Firestore.

KNOWN DETAILS USED
- Name: Ankit Raj Washing Centre
- Owner: Kanahaiya Prasad Yadav
- Phone: 8340665141 / 7739103843
- Address: East Champaran, Chakia, Shahebganj Road, Shanti Nagar Chowk,
  Near Bharat Enterprises
- Prices copied from the handwritten note:
  Two Wheeler ₹50; Four Wheeler ₹300; Three Wheeler (Auto) ₹80;
  Water Wash Only ₹30; Without Polish ₹250.
- Business hours were not added because no confirmed hours were provided.

Before publishing, confirm the prices and phone numbers are correct.
