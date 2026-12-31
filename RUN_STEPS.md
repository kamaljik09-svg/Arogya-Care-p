# Localhost par chalane ke steps

1. ZIP ko **naye folder** mein extract karo, jaise `D:\SUMMER PROJECT\AarogyaCare_v3`.
2. PowerShell:
```
cd "D:\SUMMER PROJECT\AarogyaCare_v3"
Copy-Item "D:\SUMMER PROJECT\AarogyaCare_v2\.env" .
npm install
npm run dev
```
3. Terminal mein `[env]` lines dekho. Chaaron `OK` honi chahiye. `MISSING` ya `PLACEHOLDER` ho to `.env` mein asli Firebase values daalo (Console > Project settings > Your apps), phir `Ctrl+C` aur `npm run dev`.
4. Browser: http://localhost:5173
5. Firebase Console > Authentication: Email/Password, Google, Phone enable karo. Firestore Database banao.
6. Rules (data save hone ke liye zaroori):
```
npm install -g firebase-tools
firebase login
firebase use YOUR_PROJECT_ID
firebase deploy --only firestore:rules
```

Note: `npm run dev` par `api/` nahi chalta, isliye AI assistant aur blood network ke liye `vercel dev` ya Vercel deploy chahiye.
