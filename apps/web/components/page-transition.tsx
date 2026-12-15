'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { usePathname } from 'next/navigation';

const ZEN = [0.25, 0.46, 0.45, 0.94] as const;

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [doors, setDoors] = useState(false);

  useEffect(() => {
    setDoors(true);
    const timer = window.setTimeout(() => setDoors(false), 1700);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return (
    <>
      <motion.div
        key={pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: ZEN, delay: 0.16 }}
      >
        {children}
      </motion.div>

      {doors && !reduceMotion ? (
        <div aria-hidden="true">
          <motion.div
            className="shoji-panel shoji-panel-left"
            initial={{ x: 0 }}
            animate={{ x: '-100%' }}
            transition={{ duration: 1.15, ease: ZEN }}
          />
          <motion.div
            className="shoji-panel shoji-panel-right"
            initial={{ x: 0 }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.15, ease: ZEN }}
          />
        </div>
      ) : null}
    </>
  );
}
