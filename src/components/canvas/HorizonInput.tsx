'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, X, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Star as StarType } from '../../types/universe';

interface HorizonInputProps {
  replyingTo: StarType | null;
  onCancelReply: () => void;
  onLaunch: (content: string) => Promise<void>;
  lat: number | null;
  lng: number | null;
}

const HorizonInput: React.FC<HorizonInputProps> = ({ replyingTo, onCancelReply, onLaunch, lat, lng }) => {
  const [content, setContent] = useState('');
  const [isLaunching, setIsLaunching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus when a location is selected or replying starts
  useEffect(() => {
    if (lat || replyingTo) {
      // Small timeout to ensure the element is visible and rendered if it was hidden
      const timeout = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [lat, lng, replyingTo]);

  const handleLaunch = async () => {
    if (!content.trim() || isLaunching) return;

    setIsLaunching(true);
    
    try {
      await onLaunch(content);
      
      // Trigger White Sparks Confetti
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.9 },
        colors: ['#ffffff', '#bfdbfe', '#60a5fa'],
        shapes: ['circle'],
        scalar: 0.7,
      });

      setContent('');
    } catch (error) {
      console.error('Launch failed:', error);
    } finally {
      setIsLaunching(false);
    }
  };

  return (
    <div className="fixed bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 w-full max-w-[calc(100%-2rem)] md:max-w-xl z-[2000]">
      <AnimatePresence mode="wait">
        {lat && lng && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="mb-3 md:mb-4 text-center"
          >
            <div className="inline-flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 bg-blue-500/10 backdrop-blur-md rounded-full border border-blue-500/20 text-[8px] md:text-[10px] text-blue-400 font-mono tracking-widest uppercase">
              <Sparkles size={10} />
              <span className="hidden xs:inline">Coordinates Locked:</span>
              {lat.toFixed(4)}, {lng.toFixed(4)}
            </div>
          </motion.div>
        )}
        
        {replyingTo && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mb-2 flex items-center justify-between px-4 py-2 bg-blue-500/20 backdrop-blur-md border border-blue-500/30 rounded-t-xl text-blue-200 text-xs"
          >
            <span className="flex items-center gap-2">
              <Sparkles size={12} />
              Replying to <span className="font-bold">{replyingTo.author_name}</span>
            </span>
            <button 
              onClick={onCancelReply}
              className="hover:bg-white/10 p-1 rounded-full transition-colors"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`relative flex items-center transition-all duration-300 ${replyingTo ? 'rounded-b-xl' : 'rounded-xl'} overflow-hidden bg-white/5 backdrop-blur-lg border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]`}>
        <input
          ref={inputRef}
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLaunch()}
          placeholder={replyingTo ? "Write a reply..." : "Whisper into the universe..."}
          className="w-full bg-transparent px-6 py-4 text-white placeholder-white/30 focus:outline-none text-sm"
          disabled={isLaunching}
        />
        
        <button
          onClick={handleLaunch}
          disabled={!content.trim() || isLaunching}
          className="mr-3 p-2 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-all text-white group"
        >
          <Send size={18} className={`transition-transform ${isLaunching ? 'translate-x-10 opacity-0' : 'group-hover:scale-110'}`} />
          {isLaunching && (
            <motion.div 
               className="absolute inset-0 flex items-center justify-center"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
            >
               <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </motion.div>
          )}
        </button>
      </div>

      {/* Dock Glow effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/10 via-white/5 to-purple-500/10 blur-xl -z-10 opacity-50" />
    </div>
  );
};

export default HorizonInput;
