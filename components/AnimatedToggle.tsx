'use client';

import { motion } from 'framer-motion';

interface AnimatedToggleProps {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  icon?: React.ReactNode;
  size?: 'small' | 'medium' | 'large';
}

export default function AnimatedToggle({
  label,
  description,
  value,
  onChange,
  icon,
  size = 'medium',
}: AnimatedToggleProps) {
  const sizeClasses = {
    small: {
      container: 'py-3 px-4',
      label: 'text-sm',
      description: 'text-xs',
      toggle: 'w-12 h-6',
      thumb: 'w-5 h-5',
      thumbOffset: 24,
    },
    medium: {
      container: 'py-4 px-5',
      label: 'text-base md:text-lg',
      description: 'text-xs md:text-sm',
      toggle: 'w-16 h-8',
      thumb: 'w-7 h-7',
      thumbOffset: 32,
    },
    large: {
      container: 'py-5 px-6',
      label: 'text-lg md:text-xl',
      description: 'text-sm md:text-base',
      toggle: 'w-20 h-10',
      thumb: 'w-9 h-9',
      thumbOffset: 40,
    },
  };

  const sizes = sizeClasses[size];

  return (
    <motion.div
      whileHover={{ scale: 1.02, x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onChange(!value)}
      className={`flex items-center justify-between cursor-pointer rounded-xl border transition-all ${sizes.container}`}
      style={{
        borderColor: value ? 'rgba(99,102,241,0.5)' : 'var(--border)',
        background: value
          ? 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))'
          : 'var(--bg-card)',
        boxShadow: value ? '0 4px 20px rgba(99,102,241,0.15)' : 'none',
      }}
    >
      <div className="flex items-center gap-3 flex-1">
        {icon && (
          <motion.div
            animate={{
              scale: value ? [1, 1.2, 1] : 1,
              rotate: value ? [0, 10, -10, 0] : 0,
            }}
            transition={{ duration: 0.5 }}
            className="flex-shrink-0"
            style={{ color: value ? '#818cf8' : 'var(--text-muted)' }}
          >
            {icon}
          </motion.div>
        )}
        <div className="flex-1">
          <motion.div
            animate={{
              color: value ? '#e0e7ff' : 'var(--text-secondary)',
              scale: value ? 1.02 : 1,
            }}
            transition={{ duration: 0.3 }}
            className={`font-semibold ${sizes.label}`}
          >
            {label}
          </motion.div>
          {description && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-1 ${sizes.description}`}
              style={{ color: 'var(--text-muted)' }}
            >
              {description}
            </motion.div>
          )}
        </div>
      </div>

      {/* Animated Toggle Switch */}
      <motion.div
        className={`relative rounded-full flex items-center ${sizes.toggle}`}
        style={{
          background: value
            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            : 'var(--bg-tertiary)',
          boxShadow: value ? '0 4px 12px rgba(99,102,241,0.4)' : 'none',
        }}
        animate={{
          scale: value ? [1, 1.05, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Track Indicators */}
        <motion.div
          className="absolute left-2 text-xs font-bold"
          animate={{ opacity: value ? 0 : 0.5 }}
          style={{ color: 'var(--text-muted)' }}
        >
          OFF
        </motion.div>
        <motion.div
          className="absolute right-2 text-xs font-bold text-white"
          animate={{ opacity: value ? 1 : 0 }}
        >
          ON
        </motion.div>

        {/* Sliding Thumb */}
        <motion.div
          animate={{ x: value ? sizes.thumbOffset : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className={`absolute top-0.5 rounded-full shadow-lg flex items-center justify-center ${sizes.thumb}`}
          style={{
            background: 'white',
          }}
        >
          <motion.div
            animate={{
              scale: value ? [1, 1.3, 1] : 1,
              rotate: value ? 360 : 0,
            }}
            transition={{ duration: 0.5 }}
            className="w-3 h-3 rounded-full"
            style={{
              background: value
                ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                : 'var(--bg-tertiary)',
            }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
