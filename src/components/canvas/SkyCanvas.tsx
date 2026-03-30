'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star as StarType } from '../../types/universe';
import { useCosmicLogic } from '../../hooks/useCosmicLogic';
import Star from '../stars/Star';

interface SkyCanvasProps {
  stars: StarType[];
  onReply: (star: StarType) => void;
  onBack: () => void;
  focusedStar: StarType | null;
}

const SkyCanvas: React.FC<SkyCanvasProps> = ({ stars, onReply, onBack, focusedStar }) => {
  const { getConstellationLines } = useCosmicLogic();
  
  // Only show the constellation for the focused star (and its relatives)
  const filteredStars = focusedStar 
    ? stars.filter(s => s.id === focusedStar.id || s.parent_id === focusedStar.id || focusedStar.parent_id === s.id)
    : stars;
    
  const lines = getConstellationLines(filteredStars);

  return (
    <div className="relative w-full h-screen bg-[#020617] overflow-hidden cursor-grab active:cursor-grabbing">
      {/* Return to Earth Button */}
      <button 
        onClick={onBack}
        className="absolute top-[80px] md:top-[110px] left-4 md:left-10 z-[2000] px-5 md:px-6 py-2 bg-white/5 hover:bg-white/10 backdrop-blur-lg border border-white/10 rounded-full text-white/70 text-[9px] md:text-[10px] uppercase tracking-[0.2em] transition-all hover:tracking-[0.3em]"
      >
        Return to Earth
      </button>

      {/* Draggable sky container */}
      <motion.div
        drag
        dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
        className="relative w-[3000px] h-[3000px] -left-[1000px] -top-[1000px]"
      >
        {/* SVG for Constellation Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="blur" in2="SourceGraphic" operator="over" />
            </filter>
          </defs>
          
          {lines.map((line) => (
            <motion.line
              key={line.id}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              stroke="white"
              strokeWidth="0.5"
              strokeDasharray="5,5"
              opacity={0.3}
              filter="url(#glow)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          ))}
        </svg>

        {/* Render Stars */}
        {filteredStars.map((star) => (
          <Star
            key={star.id}
            star={star}
            onReply={onReply}
          />
        ))}
      </motion.div>

      {/* Persistence UI Layer (Optional) */}
      <div className="absolute bottom-6 left-6 pointer-events-none opacity-50 text-xs text-blue-300 uppercase tracking-widest">
        Drag to navigate the sky
      </div>
    </div>
  );
};

export default SkyCanvas;
