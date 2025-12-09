"use client";

import { motion } from "framer-motion";

interface BMIScaleProps {
  currentBMI?: string;
}

const bmiRanges = [
  { label: "Zayıf", range: "< 18.5", color: "bg-blue-400", from: 0, to: 18.4 },
  { label: "Normal", range: "18.5-24.9", color: "bg-green-400", from: 18.5, to: 24.9 },
  { label: "Kilolu", range: "25-29.9", color: "bg-yellow-400", from: 25, to: 29.9 },
  { label: "Obez", range: "≥ 30", color: "bg-red-400", from: 30, to: 40 },
];

export default function BMIScale({ currentBMI }: BMIScaleProps) {
  const getPointerPosition = () => {
    if (!currentBMI) return 0;
    const bmi = parseFloat(currentBMI);
    
    // BMI'yi 0-100 aralığına normalize et
    const minBMI = 15;
    const maxBMI = 40;
    const normalized = ((bmi - minBMI) / (maxBMI - minBMI)) * 100;
    
    return Math.max(0, Math.min(100, normalized));
  };

  const getCurrentRange = () => {
    if (!currentBMI) return null;
    const bmi = parseFloat(currentBMI);
    return bmiRanges.find(range => bmi >= range.from && bmi <= range.to);
  };

  const currentRange = getCurrentRange();

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 space-y-6 border border-white/20">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800 text-lg">BMI Skalası</h3>
        {currentRange && (
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 ${currentRange.color} rounded-full`} />
            <span className="text-sm font-medium text-gray-700">
              {currentRange.label}
            </span>
          </div>
        )}
      </div>

      {/* Scale Bar */}
      <div className="relative h-6 rounded-full overflow-hidden bg-gradient-to-r 
                    from-blue-400 via-green-400 via-yellow-400 to-red-400">
        {/* Pointer */}
        <motion.div
          animate={{ left: `${getPointerPosition()}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 
                   w-8 h-8 bg-white border-4 border-purple-600 rounded-full 
                   shadow-lg flex items-center justify-center"
        >
          <div className="w-2 h-2 bg-purple-600 rounded-full" />
        </motion.div>
      </div>

      {/* Labels */}
      <div className="grid grid-cols-4 gap-2">
        {bmiRanges.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="text-center"
          >
            <div className="flex flex-col items-center gap-1">
              <div className={`w-4 h-4 ${item.color} rounded-full mb-1`} />
              <div className="font-medium text-gray-800 text-sm">{item.label}</div>
              <div className="text-xs text-gray-500">{item.range}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Current BMI Info */}
      {currentBMI && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="pt-4 border-t border-gray-200/50 text-center"
        >
          <p className="text-sm text-gray-600">
            Mevcut BMI değeriniz:{" "}
            <span className="font-bold text-purple-600">{currentBMI}</span>
          </p>
        </motion.div>
      )}
    </div>
  );
}