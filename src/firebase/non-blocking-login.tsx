'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
} from 'firebase/auth';
import { doc, getFirestore, setDoc } from 'firebase/firestore';
import { getApp } from 'firebase/app';

async function createEmployeeOnSignUp(user: any) {
  if (!user || !user.uid) return;
  const firestore = getFirestore(getApp());
  const employeeDocRef = doc(firestore, 'employees', user.uid);
  
  // Assign 'admin' role if email matches, otherwise 'employee'
  const role = user.email === 'wonderlightadventure@gmail.com' ? 'admin' : 'employee';

  // Create a default employee document
  const employeeData = {
    id: user.uid,
    firstName: user.displayName?.split(' ')[0] || 'New',
    lastName: user.displayName?.split(' ')[1] || 'User',
    email: user.email,
    position: 'New Employee',
    department: 'Unassigned',
    joinDate: new Date().toISOString(),
    roleId: role,
  };

  // Use setDoc with merge:true to avoid overwriting if it somehow exists
  // This is a non-blocking call in spirit, but we need to handle the creation logic.
  // The user doesn't wait for this to complete.
  try {
    await setDoc(employeeDocRef, employeeData, { merge: true });
  } catch (error) {
    console.error("Failed to create employee document:", error);
    // Not emitting a permission error here as it's part of the sign-up flow,
    // and might not be immediately relevant to the user UI in the same way.
  }
}


/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch((error) => {
    console.error("Anonymous sign-in failed:", error);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(userCredential => {
      createEmployeeOnSignUp(userCredential.user);
    })
    .catch((error) => {
      console.error("Email/Password sign-up failed:", error);
      // You could potentially use a global toast notification here
      // For example: toast({ variant: "destructive", title: "Sign-up Failed", description: error.message });
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password)
    .catch((error) => {
      console.error("Email/Password sign-in failed:", error);
       // You could potentially use a global toast notification here
      // For example: toast({ variant: "destructive", title: "Login Failed", description: "Invalid credentials. Please try again." });
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate Google sign-in (non-blocking). */
export function initiateGoogleSignIn(authInstance: Auth): void {
  const provider = new GoogleAuthProvider();
  // CRITICAL: Call signInWithRedirect directly. Do NOT use 'await signInWithRedirect(...)'.
  signInWithRedirect(authInstance, provider);

  // After the redirect, on the destination page, check the result.
  getRedirectResult(authInstance)
    .then((result) => {
      if (result) {
        // This is the first sign-in
        createEmployeeOnSignUp(result.user);
      }
    }).catch((error) => {
      console.error("Google sign-in redirect result error:", error);
    });
}
