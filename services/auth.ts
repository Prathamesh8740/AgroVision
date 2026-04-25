import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/services/firebase';

function mapAuthError(error: unknown) {
  if (!(error instanceof Error)) {
    return 'Something went wrong. Please try again.';
  }

  const message = error.message.toLowerCase();
  if (message.includes('auth/email-already-in-use')) return 'Email is already in use.';
  if (message.includes('auth/invalid-email')) return 'Please enter a valid email address.';
  if (message.includes('auth/weak-password')) return 'Password should be at least 6 characters.';
  if (message.includes('auth/invalid-credential')) return 'Invalid email or password.';
  if (message.includes('auth/user-not-found')) return 'User does not exist.';
  if (message.includes('auth/wrong-password')) return 'Incorrect password.';

  return error.message;
}

export async function signup(email: string, password: string) {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const { uid, email: userEmail } = credential.user;

    try {
      await setDoc(doc(db, 'users', uid), {
        uid,
        email: userEmail ?? email.trim(),
        role: 'user',
      });
    } catch (firestoreError) {
      // Do not fail signup if Firestore permissions are not configured yet.
      // The user account is already created in Firebase Authentication.
      console.warn('Firestore user profile save failed:', firestoreError);
    }

    return credential.user;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function login(email: string, password: string) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return credential.user;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}
