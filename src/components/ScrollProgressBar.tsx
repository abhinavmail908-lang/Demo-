import { motion, useScroll, useSpring } from 'motion/react';
import { useUIStyle } from '../context/UIStyleContext';

export function ScrollProgressBar() {
  const { isCushion } = useUIStyle();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`fixed top-0 left-0 right-0 z-50 origin-left pointer-events-none ${
        isCushion
          ? 'h-[3.5px] bg-gradient-to-r from-[#EBB889] via-[#E39E7C] to-[#A8C4B1] rounded-r-full'
          : 'h-[2.5px] bg-gradient-to-r from-[#E8B85B] to-[#F5DDA6]'
      }`}
    />
  );
}
