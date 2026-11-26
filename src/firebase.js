
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDc63Wg-QrdENDTB3d8z7m-f4X1PxwQbwE",
  authDomain: "beauty-store-3fc07.firebaseapp.com",
  projectId: "beauty-store-3fc07",
  storageBucket: "beauty-store-3fc07.firebasestorage.app",
  messagingSenderId: "152663290346",
  appId: "1:152663290346:web:c2b2c5e01d058fef748293"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
