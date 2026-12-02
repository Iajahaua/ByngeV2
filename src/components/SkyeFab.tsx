import React from 'react';
import { motion } from 'motion/react';
import { SkyeEmblem } from './ByngeLogo';

interface SkyeFabProps {
  onClick: () => void;
}

export const SkyeFab: React.FC<SkyeFabProps> = ({ onClick }) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Open Skye AI"
      title="Skye AI"
      className="fixed bottom-6 right-6 z-[70] lg:hidden"
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 20 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.5 }}
      whileHover={{ scale: 1.08, y: -3 }}
      whileTap={{ scale: 0.95 }}
      style={{
        background: 'linear-gradient(135deg, var(--accent-cyan) 0%, #00b8e6 100%)',
        boxShadow: '0 8px 32px -8px rgba(0,212,255,0.4), 0 0 0 1px rgba(0,212,255,0.2)',
      }}
    >
      <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center overflow-hidden">
        {/* Rotating border glow */}
        <motion.div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: 'conic-gradient(from 0deg, transparent, var(--accent-cyan), transparent 50%, var(--accent-gold), transparent)',
            opacity: 0.6,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        {/* Inner content */}
        <div className="relative z-10 w-[90%] h-[90%] rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(2,4,8,0.9)' }}>
          <SkyeEmblem size="md" alt="Skye AI" />
        </div>
      </div>

      {/* Pulse ring */}
      <motion.div
        className="absolute -inset-2 rounded-2xl pointer-events-none"
        style={{ border: '1px solid var(--accent-cyan)', opacity: 0.3 }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0, 0.3],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
      />
    </motion.button>
  );
};