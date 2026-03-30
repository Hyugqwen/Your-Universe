import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Star as StarType } from '../../types/universe';

interface StarProps {
  star: StarType;
  onReply?: (star: StarType) => void;
}

const Star: React.FC<StarProps> = ({ star, onReply }) => {
  const controls = useAnimation();
  const [isLanded, setIsLanded] = useState(star.is_launched);

  useEffect(() => {
    const launchSequence = async () => {
      if (!star.is_launched) {
        // Start from bottom-center
        await controls.start({
          x: star.x,
          y: star.y,
          left: 0,
          top: 0,
          opacity: [0, 1],
          filter: ['blur(4px)', 'blur(0px)'], // Subtle blur trail effect
          transition: { 
            duration: 1.5, 
            type: 'spring', 
            stiffness: 50, 
            damping: 15 
          },
        });
        setIsLanded(true);
      } else {
        // If already launched, just snap to position
        controls.set({ x: star.x, y: star.y, left: 0, top: 0, opacity: 1 });
        setIsLanded(true);
      }
    };

    launchSequence();
  }, [controls, star]);

  return (
    <motion.div
      initial={!star.is_launched ? { 
        x: '50vw', 
        y: '100vh', 
        opacity: 0,
        left: 0,
        top: 0
      } : {
        x: star.x,
        y: star.y,
        opacity: 1,
        left: 0,
        top: 0
      }}
      animate={controls}
      className="absolute cursor-pointer group flex items-center justify-center"
      onClick={() => onReply?.(star)}
      whileHover={{ scale: 1.2 }}
      style={{
        width: 40,  // Invisible hit area (40px)
        height: 40,
        marginLeft: -20, // Center the hit area on the coordinate
        marginTop: -20
      }}
    >
      {/* The Star Body */}
      <motion.div
        className="rounded-full pointer-events-none" // Events handled by parent
        style={{
          width: 8,
          height: 8,
          backgroundColor: star.color,
          boxShadow: `0px 0px 10px 2px ${star.color}`,
        }}
        animate={isLanded ? {
          scale: [1, 1.2, 1],
          opacity: [0.7, 1, 0.7],
        } : {}}
        transition={isLanded ? {
          duration: 2 + Math.random() * 2,
          repeat: Infinity,
          ease: "easeInOut",
        } : {}}
        whileHover={{
          scale: 1.8,
          boxShadow: `0px 0px 25px 12px ${star.color}`,
        }}
      />

      {/* Label (Optional tooltip effect) */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-[10px] text-slate-400 pointer-events-none bg-black/80 px-2 py-1 rounded backdrop-blur-md">
        {star.author_name}
      </div>
    </motion.div>
  );
};

export default Star;
