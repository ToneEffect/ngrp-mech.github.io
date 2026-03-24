// firebase.js - For NPM installation
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDYT0QX4bJ4anxGFiyxWGjWF0b6Bkr9vmI",
    authDomain: "ngrp-mech.firebaseapp.com",
    projectId: "ngrp-mech",
    storageBucket: "ngrp-mech.firebasestorage.app",
    messagingSenderId: "668562603943",
    appId: "1:668562603943:web:9a0f3011eddc4999768082",
    measurementId: "G-NJJ4KCJCFB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

// Export Firebase services
export { app, auth, db, analytics };
export { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut,
    doc, getDoc, setDoc, updateDoc, 
    collection, query, where, getDocs, addDoc, orderBy, limit
};