"use client";

import { motion } from "framer-motion";
import { Activity, TrendingUp, AlertCircle, Heart, Brain, Zap } from "lucide-react";

interface BMICardProps {
  bmi: string;
  comment: string;
  risk: {
    value: string;
    source: 'ai' | 'fallback' | 'quick';
    confidence?: number;
    modelVersion?: number;
  } | null;
}

export default function BMICard({ bmi, comment, risk }: BMICardProps) {
  if (!bmi) return null;

  const bmiValue = parseFloat(bmi);
  let color = "text-blue-600";
  let bgColor = "bg-blue-50";
  let borderColor = "border-blue-200";
  let icon = <Activity className="text-blue-500" size={24} />;
  let riskLevel = "Düşük Risk";
  let gradient = "from-blue-500 to-blue-600";

  if (bmiValue >= 25 && bmiValue < 30) {
    color = "text-yellow-600";
    bgColor = "bg-yellow-50";
    borderColor = "border-yellow-200";
    icon = <TrendingUp className="text-yellow-500" size={24} />;
    riskLevel = "Orta Risk";
    gradient = "from-yellow-500 to-orange-500";
  } else if (bmiValue >= 30) {
    color = "text-red-600";
    bgColor = "bg-red-50";
    borderColor = "border-red-200";
    icon = <AlertCircle className="text-red-500" size={24} />;
    riskLevel = "Yüksek Risk";
    gradient = "from-red-500 to-pink-500";
  } else if (bmiValue < 18.5) {
    color = "text-blue-400";
    bgColor = "bg-blue-50";
    borderColor = "border-blue-200";
    icon = <Heart className="text-blue-400" size={24} />;
    riskLevel = "Zayıf";
    gradient = "from-blue-400 to-cyan-400";
  }

  // Risk değerini parse et
  const riskValue = risk ? parseFloat(risk.value) : 0;
  const riskPercentage = isNaN(riskValue) ? 0 : Math.min(100, Math.max(0, riskValue));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`${bgColor} border-2 ${borderColor} rounded-2xl p-6 space-y-6 backdrop-blur-sm shadow-xl`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {icon}
          <div>
            <h3 className="text-lg font-semibold text-gray-800">VKE Sonucunuz</h3>
            <p className="text-sm text-gray-600">Vücut Kitle Endeksi</p>
          </div>
        </div>
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`text-sm font-semibold px-4 py-1.5 rounded-full bg-gradient-to-r ${gradient} text-white shadow-md`}
        >
          {riskLevel}
        </motion.span>
      </div>

      {/* BMI Value */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200 }}
        className="text-center"
      >
        <div className={`text-5xl md:text-6xl font-black ${color} mb-2`}>
          {bmi}
        </div>
        <p className="text-gray-500 text-sm">BMI Değeri</p>
      </motion.div>

      {/* Comment */}
      {comment && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="pt-6 border-t border-gray-200/50"
        >
          <p className="text-gray-700 leading-relaxed">{comment}</p>
        </motion.div>
      )}

      {/* Risk Indicator */}
      {risk && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="pt-6 border-t border-gray-200/50 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-gray-500" />
              <span className="font-medium text-gray-700">Sağlık Risk Oranı</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-2xl font-bold text-gray-800">
                %{risk.value}
              </span>
              
              {/* AI/Quick Info */}
              <div className="flex items-center gap-2 mt-1">
                {risk.source === 'ai' ? (
                  <>
                    <Brain size={12} className="text-purple-500" />
                    <span className="text-xs text-purple-600">
                      AI Model v{risk.modelVersion || 1}
                    </span>
                    {risk.confidence && (
                      <span className="text-xs text-gray-500 ml-1">
                        (%{(risk.confidence * 100).toFixed(1)} güven)
                      </span>
                    )}
                  </>
                ) : risk.source === 'fallback' ? (
                  <>
                    <Zap size={12} className="text-orange-500" />
                    <span className="text-xs text-orange-600">Fallback</span>
                  </>
                ) : (
                  <>
                    <Zap size={12} className="text-blue-500" />
                    <span className="text-xs text-blue-600">Hızlı Tahmin</span>
                  </>
                )}
              </div>
            </div>
          </div>
          
          {/* Risk Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-500">
              <span>Düşük</span>
              <span>Orta</span>
              <span>Yüksek</span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${riskPercentage}%` }}
                transition={{ duration: 1.5, type: "spring" }}
                className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
              />
            </div>
            
            {/* Risk Level Indicator */}
            <div className="flex justify-between px-1 text-xs">
              <span className={riskPercentage < 30 ? "font-bold text-green-600" : "text-gray-400"}>
                Düşük Risk
              </span>
              <span className={riskPercentage >= 30 && riskPercentage < 70 ? "font-bold text-yellow-600" : "text-gray-400"}>
                Orta Risk
              </span>
              <span className={riskPercentage >= 70 ? "font-bold text-red-600" : "text-gray-400"}>
                Yüksek Risk
              </span>
            </div>
          </div>

          {/* AI Confidence (if applicable) */}
          {risk.source === 'ai' && risk.confidence && (
            <div className="pt-4 border-t border-gray-200/30">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">AI Güven Skoru</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-20 bg-gray-200 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${risk.confidence * 100}%` }}
                      className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
                    />
                  </div>
                  <span className="font-medium text-gray-800">
                    %{(risk.confidence * 100).toFixed(1)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Modelin bu tahmine olan güven seviyesi. %90+ mükemmel, %70+ iyi kabul edilir.
              </p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}