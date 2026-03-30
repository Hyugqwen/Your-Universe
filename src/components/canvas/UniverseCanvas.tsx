import React from 'react';
import { motion } from 'framer-motion';
import { Star as StarType } from '../../types/universe';
import { useCosmicLogic } from '../../hooks/useCosmicLogic';
import Star from '../stars/Star';

interface UniverseCanvasProps {
  stars: StarType[];
}

export const UniverseCanvas: React.FC<UniverseCanvasProps> = ({ stars }) => {
  const { getConstellationLines } = useCosmicLogic();
  const lines = getConstellationLines(stars);

  return (
    <div className="relative w-full h-screen bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-black to-black overflow-hidden">
      {/* SVG Container for Constellation Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
        {lines.map((line: { x1: number; y1: number; x2: number; y2: number; id: string }) => (
          <motion.line
            key={line.id}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke="white"
            strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />
        ))}
      </svg>

      {stars.map((star) => (
        <Star
          key={star.id}
          star={star}
          onReply={(s) => console.log('Reply to:', s.author_name)}
        />
      ))}
    </div>
  );
};

export default UniverseCanvas;
