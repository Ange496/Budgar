// src/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Remplacez par votre configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAcS1LESTyrTW1wcZrg6N6HEYoS9kjibC0",
  authDomain: "budgar-ef098.firebaseapp.com",
  projectId: "budgar-ef098",
  storageBucket: "budgar-ef098.firebasestorage.app",
  messagingSenderId: "58714027276",
  appId: "1:58714027276:web:cd0676327e6c11bf480529"
};
// Initialisation de Firebase
const app = initializeApp(firebaseConfig);

// Services exportables
export const auth = getAuth(app);
export const db = getFirestore(app);