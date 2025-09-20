"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/lib/definitions';
import { users as mockUsers } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isFaceVerified: boolean;
  hasVoted: boolean;
  login: (phone: string, password: string) => Promise<User | null>;
  signup: (userData: Omit<User, 'id'>) => Promise<boolean>;
  logout: () => void;
  verifyFace: () => void;
  castVote: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFaceVerified, setIsFaceVerified] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('securevote-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
        const storedVoted = localStorage.getItem(`voted_${parsedUser.id}`);
        setHasVoted(!!storedVoted);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('securevote-user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (phone: string, password: string): Promise<User | null> => {
    const foundUser = mockUsers.find(u => u.phone === phone && u.password === password);
    if (foundUser) {
      const { password: _, ...userToStore } = foundUser;
      setUser(userToStore);
      localStorage.setItem('securevote-user', JSON.stringify(userToStore));
      const storedVoted = localStorage.getItem(`voted_${userToStore.id}`);
      setHasVoted(!!storedVoted);
      setIsFaceVerified(false);
      return userToStore;
    }
    return null;
  };

  const signup = async (userData: Omit<User, 'id'>): Promise<boolean> => {
    // In a real app, you'd save this to a DB. Here we just simulate login.
    const newUser: User = { id: `user-${Date.now()}`, ...userData };
    const { password, ...userToStore } = newUser;
    setUser(userToStore);
    localStorage.setItem('securevote-user', JSON.stringify(userToStore));
    mockUsers.push(newUser); // Add to mock data for session
    setIsFaceVerified(false);
    setHasVoted(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    setIsFaceVerified(false);
    setHasVoted(false);
    localStorage.removeItem('securevote-user');
    router.push('/login');
  };

  const verifyFace = () => {
    setIsFaceVerified(true);
  };
  
  const castVote = () => {
    if (user) {
      setHasVoted(true);
      localStorage.setItem(`voted_${user.id}`, 'true');
    }
  };

  const value = { user, loading, login, signup, logout, isFaceVerified, verifyFace, hasVoted, castVote };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
