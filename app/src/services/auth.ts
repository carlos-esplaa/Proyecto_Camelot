import {
  GoogleAuthProvider,
  signInWithCredential,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { User } from '@/types/models';

export function watchAuth(callback: (firebaseUser: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogleIdToken(idToken: string) {
  const credential = GoogleAuthProvider.credential(idToken);
  const result = await signInWithCredential(auth, credential);
  await ensureUserDocument(result.user);
  return result.user;
}

export async function signOut() {
  await fbSignOut(auth);
}

async function ensureUserDocument(fbUser: FirebaseUser) {
  const ref = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;

  // Primer login: se crea como "padre" por defecto e inactivo.
  // Un scouter debe activar y/o cambiar el rol manualmente.
  const newUser: Partial<User> = {
    id: fbUser.uid,
    email: fbUser.email ?? '',
    nombre: fbUser.displayName?.split(' ')[0] ?? '',
    apellidos: fbUser.displayName?.split(' ').slice(1).join(' ') ?? '',
    rol: 'padre',
    activo: false,
  };
  await setDoc(ref, { ...newUser, fechaAlta: serverTimestamp() });
}

export async function loadUserProfile(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as User;
}
