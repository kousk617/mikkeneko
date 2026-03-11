import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCXRJXIzmqPznGe7viGr6ChaQn750v6A0Q",
  authDomain: "mikkeneko-4ce65.firebaseapp.com",
  projectId: "mikkeneko-4ce65",
  storageBucket: "mikkeneko-4ce65.firebasestorage.app",
  messagingSenderId: "676608075975",
  appId: "1:676608075975:web:e9fabf078d0d1d2612b6e2",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);