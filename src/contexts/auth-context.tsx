'use client';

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
  login: (phone: string) => Promise<User | null>;
  adminLogin: (phone: string, password: string) => Promise<User | null>;
  signup: (userData: Omit<User, 'id'>) => Promise<boolean>;
  logout: () => void;
  verifyFace: () => void;
  castVote: (pollId: string) => void;
  hasVotedForPoll: (pollId: string) => boolean;
  isAadharUnique: (aadhar: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFaceVerified, setIsFaceVerified] = useState(false);
  // This state now tracks votes per poll
  const [votes, setVotes] = useState<Record<string, boolean>>({});
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('securevote-user');
      if (storedUser) {
        const parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
        // Load votes from localStorage
        const storedVotes = localStorage.getItem(`votes_${parsedUser.id}`);
        if(storedVotes) {
          setVotes(JSON.parse(storedVotes));
        }
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('securevote-user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (phone: string): Promise<User | null> => {
    const foundUser = mockUsers.find(u => u.phone === phone && !u.isAdmin);
    if (foundUser) {
      const { password: _, ...userToStore } = foundUser;
      setUser(userToStore);
      localStorage.setItem('securevote-user', JSON.stringify(userToStore));
      const storedVotes = localStorage.getItem(`votes_${userToStore.id}`);
      setVotes(storedVotes ? JSON.parse(storedVotes) : {});
      setIsFaceVerified(false); // require face verification on each login
      return userToStore;
    }
    return null;
  };

  const adminLogin = async (phone: string, password: string): Promise<User | null> => {
    const foundUser = mockUsers.find(u => u.phone === phone && u.password === password && u.isAdmin);
    if (foundUser) {
      const { password: _, ...userToStore } = foundUser;
      setUser(userToStore);
      localStorage.setItem('securevote-user', JSON.stringify(userToStore));
      setVotes({}); // Admins don't vote
      setIsFaceVerified(true); // Admins don't need face verification
      return userToStore;
    }
    return null;
  };


  const signup = async (userData: Omit<User, 'id' | 'password'>): Promise<boolean> => {
    if (mockUsers.some(u => u.phone === userData.phone)) {
      return false; // User with this phone already exists
    }
     if (mockUsers.some(u => u.aadhar === userData.aadhar)) {
      return false; // User with this aadhar already exists
    }

    const newUser: User = { id: `user-${Date.now()}`, password: '', ...userData };
    const { password, ...userToStore } = newUser;
    setUser(userToStore);
    localStorage.setItem('securevote-user', JSON.stringify(userToStore));
    mockUsers.push(newUser); 
    setIsFaceVerified(false);
    setVotes({});
    return true;
  };

  const logout = () => {
    setUser(null);
    setIsFaceVerified(false);
    setVotes({});
    localStorage.removeItem('securevote-user');
    if (user) {
      localStorage.removeItem(`votes_${user.id}`);
    }
    router.push('/login');
  };

  const verifyFace = () => {
    setIsFaceVerified(true);
  };
  
  const castVote = (pollId: string) => {
    if (user) {
      const newVotes = { ...votes, [pollId]: true };
      setVotes(newVotes);
      localStorage.setItem(`votes_${user.id}`, JSON.stringify(newVotes));
    }
  };

  const hasVotedForPoll = (pollId: string) => {
    return votes[pollId] || false;
  };

  const isAadharUnique = async (aadhar: string): Promise<boolean> => {
    return !mockUsers.some(u => u.aadhar === aadhar);
  };

  const value = { user, loading, login, adminLogin, signup, logout, isFaceVerified, verifyFace, castVote, hasVotedForPoll, isAadharUnique, hasVoted: false };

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
