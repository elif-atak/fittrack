
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCEBdN-i98Y7lP6AzOrTh_SBQZi4-SWftU",
  authDomain: "fittrack-c5a13.firebaseapp.com",
  projectId: "fittrack-c5a13",
  storageBucket: "fittrack-c5a13.firebasestorage.app",
  messagingSenderId: "169307049302",
  appId: "1:169307049302:web:5312ab6fde8db236e15af7",
  measurementId: "G-V7698JHN9F"
};

// Firebase uygulamasını başlat
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Cloud Firestore
export const db = getFirestore(app);

export default app;
