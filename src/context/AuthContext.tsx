'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';
import { UserProfile, UserRole } from '@/types';

interface RegisterParams {
  email: string;
  password: string;
  displayName: string;
  phoneNumber?: string;
}

interface AuthContextType {
  currentUser: UserProfile | null;
  currentRole: UserRole;
  isLoading: boolean;
  isFirebaseMode: boolean;
  setRole: (role: UserRole) => void;
  loginAs: (role: UserRole, displayName: string) => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (params: RegisterParams) => Promise<void>;
  logout: () => Promise<void>;
}

const DEFAULT_USER: UserProfile = {
  uid: 'usr-client-demo',
  displayName: 'Cliente T-SIGO (Mérida)',
  email: 'cliente@tsigo.mx',
  phoneNumber: '9991234567',
  role: 'cliente',
  isActive: true,
  createdAt: '2026-09-01T10:00:00Z',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchOrCreateUserProfile(firebaseUser: User): Promise<UserProfile> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  const newProfile: UserProfile = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    displayName: firebaseUser.displayName || 'Cliente T-SIGO',
    phoneNumber: firebaseUser.phoneNumber || undefined,
    role: 'cliente',
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  await setDoc(userRef, newProfile);
  return newProfile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(
    isFirebaseConfigured ? null : DEFAULT_USER
  );
  const [isLoading, setIsLoading] = useState<boolean>(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      try {
        const saved = localStorage.getItem('tsigo_user');
        if (saved) setCurrentUser(JSON.parse(saved));
      } catch {
        // Ignorar en SSR
      }
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        setIsLoading(false);
        return;
      }

      try {
        const profile = await fetchOrCreateUserProfile(firebaseUser);
        setCurrentUser(profile);
      } catch {
        // Respaldo mínimo si Firestore aún no tiene reglas publicadas
        setCurrentUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || 'Usuario T-SIGO',
          role: 'cliente',
          isActive: true,
          createdAt: new Date().toISOString(),
        });
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const setRole = (role: UserRole) => {
    // En modo demo permite alternar roles para pruebas de UI; en producción el rol viene de Firestore
    const baseUser = currentUser || DEFAULT_USER;
    const updated: UserProfile = { ...baseUser, role };
    setCurrentUser(updated);
    if (!isFirebaseConfigured) {
      localStorage.setItem('tsigo_user', JSON.stringify(updated));
    }
  };

  const loginAs = (role: UserRole, displayName: string) => {
    const user: UserProfile = {
      uid: `usr-${role}-${Date.now().toString().slice(-4)}`,
      displayName,
      email: `${role}@tsigo.mx`,
      role,
      assignedBranchId: role !== 'cliente' && role !== 'admin_general' ? 'merida-centro' : undefined,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    setCurrentUser(user);
    if (!isFirebaseConfigured) {
      localStorage.setItem('tsigo_user', JSON.stringify(user));
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!isFirebaseConfigured) {
      throw new Error('Configura tus credenciales reales en .env.local para iniciar sesión con Firebase.');
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const profile = await fetchOrCreateUserProfile(cred.user);
    setCurrentUser(profile);
  };

  const registerWithEmail = async ({
    email,
    password,
    displayName,
    phoneNumber,
  }: RegisterParams) => {
    if (!isFirebaseConfigured) {
      throw new Error('Configura tus credenciales reales en .env.local para registrar usuarios en Firebase.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });

    const newProfile: UserProfile = {
      uid: cred.user.uid,
      email,
      displayName,
      phoneNumber: phoneNumber || undefined,
      role: 'cliente',
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', cred.user.uid), newProfile);
    setCurrentUser(newProfile);
  };

  const logout = async () => {
    if (isFirebaseConfigured) {
      await signOut(auth);
    } else {
      localStorage.removeItem('tsigo_user');
    }
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole: currentUser?.role || 'cliente',
        isLoading,
        isFirebaseMode: isFirebaseConfigured,
        setRole,
        loginAs,
        signInWithEmail,
        registerWithEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
