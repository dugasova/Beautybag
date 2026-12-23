import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { serverTimestamp } from 'firebase/firestore';
import { dbService } from '../services/dbService';

type AuthContextType = {
  signUp: (email: string, password: string) => Promise<UserCredential>;
  logIn: (email: string, password: string) => Promise<UserCredential>;
  logOut: () => Promise<void>;
  user: User | null;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthContextProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const signUp = async (email: string, password: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const userEmail = userCredential.user.email ?? email;
    const data = {
      email: userEmail,
      createdAt: serverTimestamp(),
      role: 'customer',
      wishList: [],
    };
    // The account already exists at this point, so a failed profile write must not fail the sign-up:
    // every later write merges, and the document is created then.
    try {
      await dbService.updateUserData(userEmail, data);
    } catch (err) {
      console.error('Failed to create the user profile:', err);
    }
    return userCredential;
  };
  const logOut = () => {
    return signOut(auth);
  };
  const logIn = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return <AuthContext.Provider value={{ signUp, user, logIn, logOut }}>{!loading && children}</AuthContext.Provider>;
}

export function UserAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('UserAuth must be used within an AuthContextProvider');
  }
  return context;
}
