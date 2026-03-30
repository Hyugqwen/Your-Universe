'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogOut, Settings, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface UserPillProps {
  onOpenAuth: () => void;
  onOpenProfile: () => void;
}

export const UserPill: React.FC<UserPillProps> = ({ onOpenAuth, onOpenProfile }) => {
  const { user, profile, loading, signOut } = useAuth();

  if (loading) return null;

  return (
    <div className="fixed top-4 right-4 md:top-10 md:right-10 z-[2000] flex items-center gap-2 md:gap-4">
      <AnimatePresence mode="wait">
        {!user ? (
          <motion.button
            key="guest"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onClick={onOpenAuth}
            className="flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2 bg-blue-500/10 hover:bg-blue-500/20 backdrop-blur-lg border border-blue-500/20 rounded-full text-blue-400 text-[9px] md:text-[10px] uppercase tracking-[0.2em] transition-all group"
          >
            <Sparkles size={12} className="group-hover:rotate-12 transition-transform" />
            <span className="hidden xs:inline">Resident Login</span>
            <span className="xs:hidden">Login</span>
          </motion.button>
        ) : (
          <motion.div
            key="user"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-3 md:gap-4 w-max"
          >
            {/* User Info Capsule */}
            <button 
              onClick={onOpenProfile}
              className="flex-shrink-0 flex items-center gap-2 md:gap-3 pl-1.5 md:pl-2 pr-4 md:pr-6 py-1 md:py-1.5 bg-white/5 hover:bg-white/10 backdrop-blur-lg border border-white/10 rounded-full text-white/80 transition-all group"
            >
              <div className="flex-shrink-0 w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border border-white/20 overflow-hidden">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={14} className="text-white" />
                )}
              </div>
              <div className="flex flex-col items-start leading-none gap-0.5">
                <span className="text-[9px] md:text-[10px] font-medium tracking-tight truncate max-w-[80px] md:max-w-[100px]">
                  {profile?.username || 'Resident'}
                </span>
                <span className="hidden md:block text-[8px] text-white/40 uppercase tracking-widest leading-none">Resident</span>
              </div>
            </button>

            {/* Logout Button */}
            <button 
              onClick={signOut}
              className="flex-shrink-0 p-2 md:p-2.5 bg-white/5 hover:bg-red-500/10 backdrop-blur-lg border border-white/10 rounded-full text-white/40 hover:text-red-400 transition-all group"
              title="Sign Out"
            >
              <LogOut size={14} className="md:w-4 md:h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
