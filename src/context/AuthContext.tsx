import {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "../firebase/config";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  register: (data: {
    email: string;
    password: string;
    displayName: string;
  }) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured() || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const register: AuthContextValue["register"] = async ({
    email,
    password,
    displayName,
  }) => {
    if (!auth) {
      throw new Error("Firebase is not configured. Please check your .env file.");
    }
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    await updateProfile(credential.user, {
      displayName,
    });
  };

  const login: AuthContextValue["login"] = (email, password) => {
    if (!auth) {
      throw new Error("Firebase is not configured. Please check your .env file.");
    }
    return signInWithEmailAndPassword(auth, email, password).then(() => undefined);
  };

  const logout: AuthContextValue["logout"] = () => {
    if (!auth) {
      throw new Error("Firebase is not configured. Please check your .env file.");
    }
    return signOut(auth).then(() => undefined);
  };

  const resetPassword: AuthContextValue["resetPassword"] = (email) => {
    if (!auth) {
      throw new Error("Firebase is not configured. Please check your .env file.");
    }
    return sendPasswordResetEmail(auth, email);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      register,
      login,
      logout,
      resetPassword,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};

