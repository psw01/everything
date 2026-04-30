import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const Toaster = ({ toasts }: { toasts: Toast[] }) => {
  return (
    <div className="fixed bottom-4 left-4 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: -20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`px-4 py-2 rounded-xl shadow-2xl backdrop-blur-md border text-sm font-medium ${
              t.type === 'success' ? 'bg-green-500/20 border-green-500/50 text-green-200' :
              t.type === 'error' ? 'bg-red-500/20 border-red-500/50 text-red-200' :
              'bg-primary/20 border-primary/50 text-primary-foreground'
            }`}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
