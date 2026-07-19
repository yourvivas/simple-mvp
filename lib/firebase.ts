import { getApps, initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

const firebaseConfig = {
  apiKey: "AIzaSyDqSHy_fN7yQfUBS6XPoN7Ja0l4CU7yrB0",
  authDomain: "test-19fd8.firebaseapp.com",
  projectId: "test-19fd8",
  storageBucket: "test-19fd8.firebasestorage.app",
  messagingSenderId: "887347140562",
  appId: "1:887347140562:web:ce3333b973c7fd72321a0b",
  measurementId: "G-VNYP1TQ8V8",
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
