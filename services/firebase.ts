import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAuksTQ6ftRR33nEkQE_IVjfdGU-P9aedg",
  authDomain: "agrovision-66c18.firebaseapp.com",
  projectId: "agrovision-66c18",
  storageBucket: "agrovision-66c18.firebasestorage.app",
  messagingSenderId: "920418179904",
  appId: "1:920418179904:web:aa2c04e95709b4f20738a5",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
