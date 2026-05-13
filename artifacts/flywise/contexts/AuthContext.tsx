import React, { createContext, useContext } from "react";
import { useAuth as useClerkAuth, useUser } from "@clerk/expo";

interface AuthContextValue {
  isSignedIn: boolean;
  isLoaded: boolean;
  userId: string | null | undefined;
  userEmail: string | null | undefined;
  userName: string | null | undefined;
  userAvatarUrl: string | null | undefined;
  getToken: () => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded, userId, getToken, signOut } = useClerkAuth();
  const { user } = useUser();

  const value: AuthContextValue = {
    isSignedIn: isSignedIn ?? false,
    isLoaded,
    userId,
    userEmail: user?.primaryEmailAddress?.emailAddress ?? null,
    userName: user?.fullName ?? null,
    userAvatarUrl: user?.imageUrl ?? null,
    getToken: async () => {
      try {
        return await getToken();
      } catch {
        return null;
      }
    },
    signOut: async () => {
      await signOut();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAppAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAppAuth must be used within AuthProvider");
  return ctx;
}
