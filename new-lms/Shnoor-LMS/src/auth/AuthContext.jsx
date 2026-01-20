import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from './firebase'; // Removed 'db' import (we rely on API now)
import { onAuthStateChanged, signOut } from 'firebase/auth';
import api from '../config/axios'; // ✅ FIX: Use the secure API instance
import { ENDPOINTS } from '../config/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // Role comes from Postgres
  const [loading, setLoading] = useState(true);

  // The Sync Function: The handshake between Frontend and Backend
  const syncUserToBackend = async (firebaseUser) => {
    try {
      // 1. Send identity to Backend
      // We use 'api.post' so it automatically attaches the Bearer Token
      const response = await api.post(ENDPOINTS.SYNC_USER, {
        firebase_uid: firebaseUser.uid,
        email: firebaseUser.email,
        full_name: firebaseUser.displayName || 'User',
        // We don't send 'role' here anymore. 
        // The Backend decides the role (or keeps the existing one).
      });

      const dbUser = response.data;
      
      console.log("✅ Identity Verified by Backend:", dbUser.role);
      
      // 2. Set the Single Source of Truth
      setUserRole(dbUser.role); 
      
      // Optional: If you wanted to store other DB data globally
      // setAccountStatus(dbUser.account_status);

    } catch (error) {
      console.error("❌ Backend Sync Failed:", error);
      // If sync fails, we might want to logout or show an error
      // setUserRole('guest'); 
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is logged in to Firebase
        setCurrentUser(user);
        
        // Now verify with our Backend (PostgreSQL)
        await syncUserToBackend(user);
        
      } else {
        // User is logged out
        setCurrentUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = () => {
    return signOut(auth);
  };

  const value = { currentUser, userRole, loading, logout };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}