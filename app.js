// app.js - All Firebase functions and UI interactions
import { auth, db } from './firebase-config.js';
import { 
    onAuthStateChanged, 
    signOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile
} from 'firebase/auth';
import {
    doc, getDoc, setDoc, updateDoc,
    collection, query, where, getDocs,
    addDoc, orderBy, limit
} from 'firebase/firestore';

// Global variables
let currentUser = null;
let currentUserData = null;

// ========== AUTHENTICATION FUNCTIONS ==========

// Login function
export async function login(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return { success: true, user: userCredential.user };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Signup function
export async function signup(username, email, password) {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: username });
        
        // Create user profile in Firestore
        await setDoc(doc(db, 'mechanicProfiles', userCredential.user.uid), {
            uid: userCredential.user.uid,
            email: email,
            username: username,
            rank: 'Mechanic',
            memberSince: new Date().toLocaleDateString(),
            totalRepairs: 0,
            xp: 0,
            isActive: true,
            createdAt: new Date()
        });
        
        return { success: true, user: userCredential.user };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Logout function
export async function logout() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ========== USER PROFILE FUNCTIONS ==========

// Get current user profile
export async function getCurrentUserProfile() {
    if (!currentUser) return null;
    
    try {
        const userDoc = await getDoc(doc(db, 'mechanicProfiles', currentUser.uid));
        if (userDoc.exists()) {
            currentUserData = userDoc.data();
            return currentUserData;
        }
        return null;
    } catch (error) {
        console.error('Error fetching profile:', error);
        return null;
    }
}

// Update user profile
export async function updateUserProfile(data) {
    if (!currentUser) return { success: false, error: 'Not logged in' };
    
    try {
        await updateDoc(doc(db, 'mechanicProfiles', currentUser.uid), data);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// ========== REPAIR FUNCTIONS ==========

// Add repair log
export async function addRepairLog(vehicleId, service, cost) {
    if (!currentUser) return { success: false, error: 'Not logged in' };
    
    try {
        await addDoc(collection(db, 'repairs'), {
            vehicleId: vehicleId,
            service: service,
            cost: cost,
            mechanicId: currentUser.uid,
            mechanicName: currentUser.displayName || currentUser.email,
            timestamp: new Date(),
            date: new Date().toDateString()
        });
        
        // Update mechanic stats
        const userRef = doc(db, 'mechanicProfiles', currentUser.uid);
        await updateDoc(userRef, {
            totalRepairs: (currentUserData?.totalRepairs || 0) + 1,
            xp: (currentUserData?.xp || 0) + 50
        });
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get recent repairs
export async function getRecentRepairs(limitCount = 10) {
    try {
        const repairsQuery = query(
            collection(db, 'repairs'), 
            orderBy('timestamp', 'desc'), 
            limit(limitCount)
        );
        const snapshot = await getDocs(repairsQuery);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error fetching repairs:', error);
        return [];
    }
}

// Get all mechanics
export async function getAllMechanics() {
    try {
        const mechanicsQuery = query(collection(db, 'mechanicProfiles'));
        const snapshot = await getDocs(mechanicsQuery);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error fetching mechanics:', error);
        return [];
    }
}

// Get active mechanics count
export async function getActiveMechanicsCount() {
    try {
        const activeQuery = query(
            collection(db, 'mechanicProfiles'), 
            where('isActive', '==', true)
        );
        const snapshot = await getDocs(activeQuery);
        return snapshot.size;
    } catch (error) {
        console.error('Error counting active mechanics:', error);
        return 0;
    }
}

// Get today's repair count
export async function getTodaysRepairCount() {
    try {
        const today = new Date().toDateString();
        const repairsQuery = query(
            collection(db, 'repairs'),
            where('date', '==', today)
        );
        const snapshot = await getDocs(repairsQuery);
        return snapshot.size;
    } catch (error) {
        console.error('Error counting today repairs:', error);
        return 0;
    }
}

// ========== ADMIN FUNCTIONS ==========

// Check if user is admin
export async function isUserAdmin(uid) {
    try {
        const adminDoc = await getDoc(doc(db, 'users', uid));
        return adminDoc.exists() && adminDoc.data().isAdmin === true;
    } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
    }
}

// Get total revenue
export async function getTotalRevenue() {
    try {
        const repairsQuery = await getDocs(collection(db, 'repairs'));
        let total = 0;
        repairsQuery.forEach(doc => {
            total += doc.data().cost || 0;
        });
        return total;
    } catch (error) {
        console.error('Error calculating revenue:', error);
        return 0;
    }
}

// ========== AUTH STATE LISTENER ==========

// Setup auth state listener
export function setupAuthListener(callback) {
    onAuthStateChanged(auth, async (user) => {
        currentUser = user;
        if (user) {
            await getCurrentUserProfile();
        } else {
            currentUserData = null;
        }
        if (callback) callback(user, currentUserData);
    });
}

// Get current user (synchronous)
export function getCurrentUser() {
    return currentUser;
}

// Get current user data
export function getCurrentUserData() {
    return currentUserData;
}