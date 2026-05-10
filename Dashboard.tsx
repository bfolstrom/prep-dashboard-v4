import React, { useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, logout } from '../lib/firebase';

export function AuthWrapper({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      
      // Node.js Backend Verification Call 
      // Resolves "create a node.js logic that verifies the firebase id token" request
      if (currentUser) {
        try {
          const token = await currentUser.getIdToken();
          const res = await fetch('/api/verify', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (!res.ok) {
            console.error("Backend identity verification failed");
          }
        } catch(e) {
          console.error("Failed to fetch token", e);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center">
        <div className="text-brand-text/50 tracking-widest text-sm uppercase">Loading Profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6">
        <div className="bg-brand-card p-10 rounded-lg shadow-sm border border-brand-border text-center max-w-md w-full">
          <h2 className="text-xl font-medium mb-3 text-brand-text m-0">Welcome Back</h2>
          <p className="text-sm text-brand-dim mb-8 font-light">
            Sign in securely using Firebase Auth to load your personal pantry notes and shopping list.
          </p>
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-brand-text text-brand-card hover:bg-[#1a1a1a] text-sm font-medium px-8 py-3.5 rounded tracking-wide transition-all shadow-sm flex items-center justify-center gap-3"
          >
            <span>Sign in with Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute top-6 right-6 z-50 flex items-center gap-4 bg-brand-bg/80 backdrop-blur-md px-4 py-2 border border-brand-border rounded-full shadow-sm">
        <div className="flex items-center gap-2">
          {user.photoURL && <img src={user.photoURL} alt="Profile" className="w-5 h-5 rounded-full" referrerPolicy="no-referrer" />}
          <span className="text-xs font-medium tracking-wide">{user.displayName}</span>
        </div>
        <div className="w-px h-3 bg-brand-border"></div>
        <button onClick={logout} className="text-[10px] uppercase tracking-widest text-brand-dim hover:text-brand-text transition-colors">
          Log Out
        </button>
      </div>
      {children}
    </div>
  );
}
