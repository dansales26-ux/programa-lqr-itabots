// Conexão com o Firebase (login + banco de dados). Não precisa mexer aqui:
// a configuração do projeto fica em firebase-config.js.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, query, orderBy, limit, addDoc, setDoc, updateDoc,
  deleteDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const cfg = window.FIREBASE_CONFIG;
if (!cfg || !cfg.apiKey) {
  window.dispatchEvent(new Event("fb-missing"));
} else {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const fs = getFirestore(app);
  const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache } });
  const wrapQuery = q => ({ docs: q.docs.map(d => ({ id: d.id, exists: true, data: () => d.data() })), metadata: { fromCache: q.metadata.fromCache } });
  const D = path => { const r = doc(fs, path); return {
    onSnapshot: (n, e) => onSnapshot(r, s => n(wrapDoc(s)), e),
    get: async () => wrapDoc(await getDoc(r)),
    set: d => setDoc(r, d), update: d => updateDoc(r, d), delete: () => deleteDoc(r) }; };
  const Q = q => ({ orderBy: (f, d) => Q(query(q, orderBy(f, d))), limit: n => Q(query(q, limit(n))),
    onSnapshot: (n, e) => onSnapshot(q, s => n(wrapQuery(s)), e) });
  const C = path => { const r = collection(fs, path); const q = Q(r); q.add = d => addDoc(r, d); q.doc = id => D(path + "/" + id); return q; };
  window.FB = {
    db: { doc: D, collection: C },
    onUser: cb => onAuthStateChanged(auth, cb),
    google: () => signInWithPopup(auth, new GoogleAuthProvider()),
    entrar: (e, s) => signInWithEmailAndPassword(auth, e, s),
    criar: async (e, s, nome) => { const c = await createUserWithEmailAndPassword(auth, e, s); if (nome) await updateProfile(c.user, { displayName: nome }); return c; },
    esqueci: e => sendPasswordResetEmail(auth, e),
    sair: () => signOut(auth),
    ehTecnico: async u => { if (!u || !u.email) return false;
      if (u.emailVerified && (window.TECNICOS || []).includes(u.email.toLowerCase())) return true;
      try { return (await getDoc(doc(fs, "admins", u.email))).exists(); } catch (err) { return false; } }
  };
  window.dispatchEvent(new Event("fb-ready"));
}
