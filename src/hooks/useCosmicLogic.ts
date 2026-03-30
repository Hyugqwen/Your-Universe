import { useCallback } from 'react';
import { Star } from '../types/universe';

export const useCosmicLogic = () => {
  /**
   * Returns random {x, y} coordinates restricted to the top 70% of the screen.
   */
  const getLaunchTarget = useCallback((viewportWidth: number, viewportHeight: number) => {
    return {
      x: Math.random() * viewportWidth,
      y: Math.random() * (viewportHeight * 0.7),
    };
  }, []);

  /**
   * Calculates an orbital position around a parent star.
   * x = parent.x + 100 * cos(theta)
   * y = parent.y + 100 * sin(theta)
   */
  const getOrbitalPosition = useCallback((parentStar: Star, replyIndex: number, totalReplies: number) => {
    const radius = 100;
    const theta = (replyIndex / totalReplies) * 2 * Math.PI;

    return {
      x: parentStar.x + radius * Math.cos(theta),
      y: parentStar.y + radius * Math.sin(theta),
    };
  }, []);

  /**
   * Returns line coordinates for connecting child stars to their parents.
   */
  const getConstellationLines = useCallback((stars: Star[]) => {
    const lines: { x1: number; y1: number; x2: number; y2: number; id: string }[] = [];
    
    // Create a map for quick parent lookup
    const starMap = new Map(stars.map(s => [s.id, s]));

    stars.forEach((star) => {
      if (star.parent_id) {
        const parent = starMap.get(star.parent_id);
        if (parent) {
          lines.push({
            x1: parent.x,
            y1: parent.y,
            x2: star.x,
            y2: star.y,
            id: `line-${parent.id}-${star.id}`
          });
        }
      }
    });

    return lines;
  }, []);

  return {
    getLaunchTarget,
    getOrbitalPosition,
    getConstellationLines,
  };
};
