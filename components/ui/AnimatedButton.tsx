"use client";

import { motion } from "framer-motion";
import { Calculator, Loader2 } from "lucide-react";
import { ReactNode } from "react";

interface AnimatedButtonProps {
  onClick: () => void;
  loading?: boolean;
  children: ReactNode;
}

export default function AnimatedButton({ 
  onClick, 
  loading = false,
  children 
}: AnimatedButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={loading}
      className="w-full bg-linear-to-r from-blue-500 to-purple-600 
                 text-white py-4 rounded-xl font-semibold text-lg
                 flex items-center justify-center gap-2
                 disabled:opacity-50 disabled:cursor-not-allowed
                 shadow-lg hover:shadow-xl transition-shadow duration-300"
    >
      {loading ? (
        <Loader2 className="animate-spin" size={20} />
      ) : (
        <Calculator size={20} />
      )}
      {children}
    </motion.button>
  );
}