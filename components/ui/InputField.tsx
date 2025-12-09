"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { ChangeEvent } from "react";

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  icon: LucideIcon;
  unit: string;
}

export default function InputField({ 
  label, 
  value, 
  onChange, 
  placeholder, 
  icon: Icon,
  unit 
}: InputFieldProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-2"
    >
      <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
        <Icon size={16} className="text-purple-600" />
        {label}
      </label>
      <motion.div 
        className="flex items-center gap-3"
        whileTap={{ scale: 0.98 }}
      >
        <input
          type="number"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl 
                   focus:border-purple-500 focus:ring-2 focus:ring-purple-200 
                   transition-all duration-300 outline-none bg-white/50
                   text-lg font-medium placeholder:text-gray-400"
          min="0"
          step="0.1"
        />
        <span className="text-gray-600 font-semibold min-w-[45px] text-lg">
          {unit}
        </span>
      </motion.div>
    </motion.div>
  );
}