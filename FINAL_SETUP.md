# Final setup (zaroori, warna data save nahi hoga)
1. `.env.example` ko `.env` naam se copy karo aur Firebase ki values bharo. AI ke liye `OPENAI_API_KEY`, Blood page ke liye `FIREBASE_SERVICE_ACCOUNT`.
2. Firebase Console: Authentication mein Email/Password, Google, Phone on karo. Firestore database banao.
3. Rules deploy karo: `npx firebase-tools login` phir `npx firebase-tools deploy --only firestore:rules --project APNA_PROJECT_ID`
4. Local chalane ke liye: `npm ci` phir `npm run dev`
5. Vercel par wahi env values daalo aur apna domain Firebase ke Authorized domains mein add karo.
