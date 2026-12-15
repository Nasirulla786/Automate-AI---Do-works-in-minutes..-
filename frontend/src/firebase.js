// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "automate-ai-8291a.firebaseapp.com",
  projectId: "automate-ai-8291a",
  storageBucket: "automate-ai-8291a.firebasestorage.app",
  messagingSenderId: "923317890636",
  appId: "1:923317890636:web:213c04b82b1f4c64580ee9",
  measurementId: "G-BK1M5P28VC",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
