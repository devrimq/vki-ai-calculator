"use client";

import { useState, ChangeEvent, useEffect } from "react";
import { motion } from "framer-motion";
import { Scale, Ruler, Heart, Calculator, Brain, Zap, Loader2 } from "lucide-react";
import { calculateBMI } from "@/lib/bmi";
import { getBMIComment } from "@/lib/bmi-comments";
import { predictRisk, quickPredictRisk, checkTFStatus } from "@/ml/tf-predict";
import BMICard from "@/components/ui/BMICard";
import BMIScale from "@/components/ui/BMIScale";
import InputField from "@/components/ui/InputField";
import AIAnalytics from "@/components/ui/AIAnalytics";

export default function Home() {
  const [weight, setWeight] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [bmi, setBMI] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiAvailable, setAiAvailable] = useState<boolean>(false);
  const [usingAI, setUsingAI] = useState<boolean>(false);
  
  // Risk state'ini düzelt
  const [risk, setRisk] = useState<{
    value: string;
    source: 'ai' | 'fallback' | 'quick';
    confidence?: number;
    modelVersion?: number;
  } | null>(null);

  const checkAIStatus = async () => {
    const status = await checkTFStatus();
    setAiAvailable(status.isAvailable);
    console.log('🤖 AI Durumu:', status.message);
  };

  // Sayfa yüklendiğinde AI durumunu kontrol et
  useEffect(() => {
    const fetchAIStatus = async () => {
      await checkAIStatus();
    };
    fetchAIStatus();
  }, []);

  const handleWeightChange = (e: ChangeEvent<HTMLInputElement>) => {
    setWeight(e.target.value);
  };

  const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
    setHeight(e.target.value);
  };

  const calculate = async () => {
    setLoading(true);
    setAiLoading(true);
    setUsingAI(false);
    setRisk(null); // Reset risk
    
    // Önce BMI'yi hesapla (anlık)
    const bmiValue = calculateBMI(weight, height);
    setBMI(bmiValue);

    const text = getBMIComment(bmiValue);
    setComment(text);

    if (bmiValue) {
      try {
        // 1. Önce hızlı tahmini göster
        const quickRisk = await quickPredictRisk(bmiValue);
        setRisk({
          value: quickRisk,
          source: 'quick'
        });
        
        // 2. AI hazırsa güncelle
        if (aiAvailable) {
          setUsingAI(true);
          
          // AI tahmini al
          const result = await predictRisk(bmiValue);
          
          // Risk'i AI sonucu ile güncelle
          setRisk({
            value: result.risk,
            source: result.source,
            confidence: result.confidence,
            modelVersion: result.modelVersion
          });
          
          console.log('✨ AI tahmini:', result);
        }
      } catch (error) {
        console.error('Tahmin hatası:', error);
        
        // Hata durumunda hızlı tahmin göster
        if (!risk) {
          const quickRisk = await quickPredictRisk(bmiValue);
          setRisk({
            value: quickRisk,
            source: 'quick'
          });
        }
      } finally {
        setLoading(false);
        setAiLoading(false);
      }
    } else {
      setLoading(false);
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-lg mx-auto space-y-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center gap-3">
            <Heart className="text-red-500 animate-pulse" size={36} />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 
                         bg-clip-text text-transparent">
              AI BMI Hesaplayıcı
            </h1>
            {aiAvailable && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 text-sm bg-gradient-to-r from-green-500 to-emerald-600 
                         text-white px-3 py-1 rounded-full"
              >
                <Brain size={14} />
                <span>AI Aktif</span>
              </motion.div>
            )}
          </div>
          <p className="text-gray-600 text-sm md:text-base">
            Vücut Kitle Endeksinizi hesaplayın, AI ile risk analizi yapın
          </p>
        </motion.div>

        {/* Input Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 space-y-6 border border-white/20"
        >
          <InputField
            label="Kilonuz"
            value={weight}
            onChange={handleWeightChange}
            placeholder="Örn: 70"
            icon={Scale}
            unit="kg"
          />

          <InputField
            label="Boyunuz"
            value={height}
            onChange={handleHeightChange}
            placeholder="Örn: 175"
            icon={Ruler}
            unit="cm"
          />

          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={calculate}
              disabled={loading || !weight || !height}
              className="w-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 
                       text-white py-4 rounded-xl font-semibold text-lg
                       flex items-center justify-center gap-3
                       disabled:opacity-50 disabled:cursor-not-allowed
                       shadow-lg hover:shadow-xl transition-all duration-300
                       relative overflow-hidden group"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 
                             translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 flex items-center gap-2">
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Calculator size={20} />
                )}
                {loading ? "Hesaplanıyor..." : "Hesapla"}
              </span>
            </motion.button>

            {/* AI Status Indicator */}
            {aiAvailable && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Brain size={14} className="text-purple-600" />
                  <span>AI Risk Analizi</span>
                </div>
                <div className="flex items-center gap-2">
                  {aiLoading ? (
                    <div className="flex items-center gap-1 text-yellow-600">
                      <Loader2 size={12} className="animate-spin" />
                      <span className="text-xs">Analiz ediliyor...</span>
                    </div>
                  ) : usingAI ? (
                    <div className="flex items-center gap-1 text-green-600">
                      <Zap size={12} className="animate-pulse" />
                      <span className="text-xs">AI Aktif</span>
                    </div>
                  ) : (
                    <div className="text-gray-400 text-xs">Hazır</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* AI Analytics Panel */}
        {aiAvailable && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <AIAnalytics />
          </motion.div>
        )}

        {/* Results Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: bmi ? 1 : 0 }}
          className="space-y-6"
        >
          {bmi && <BMICard bmi={bmi} comment={comment} risk={risk} />}
          
          {bmi && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <BMIScale currentBMI={bmi} />
            </motion.div>
          )}
        </motion.div>

        {/* AI Info Card */}
        {aiAvailable && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl shadow-xl p-6 space-y-4 
                     border border-purple-200"
          >
            <div className="flex items-center gap-3">
              <Brain className="text-purple-600" size={20} />
              <h3 className="font-semibold text-gray-800">AI Nasıl Çalışır?</h3>
            </div>
            
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                TensorFlow.js ile eğitilmiş sinir ağı modelimiz, binlerce BMI verisi 
                ile eğitilmiştir. Her yeni kullanıcı ile daha da akıllı hale gelir.
              </p>
              
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-white/50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Öğrenme Türü</div>
                  <div className="font-semibold text-sm">Derin Öğrenme</div>
                </div>
                <div className="bg-white/50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Algoritma</div>
                  <div className="font-semibold text-sm">Yapay Sinir Ağı</div>
                </div>
                <div className="bg-white/50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Optimizasyon</div>
                  <div className="font-semibold text-sm">Adam Optimizer</div>
                </div>
                <div className="bg-white/50 p-3 rounded-lg">
                  <div className="text-xs text-gray-500">Güncelleme</div>
                  <div className="font-semibold text-sm">Real-time</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Standard Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 space-y-4 
                   border border-white/20"
        >
          <h3 className="font-semibold text-gray-700 flex items-center gap-2">
            <Heart size={18} className="text-red-500" />
            BMI Nedir?
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            <strong>Vücut Kitle Endeksi (BMI)</strong>, vücut ağırlığının boy uzunluğunun 
            karesine bölünmesiyle hesaplanır. Dünya Sağlık Örgütü tarafından yetişkin 
            bireylerde kilo durumunun değerlendirilmesinde kullanılan uluslararası bir 
            standarttır.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
            {[
              { label: "Zayıf", range: "< 18.5", color: "bg-blue-100 text-blue-800" },
              { label: "Normal", range: "18.5-24.9", color: "bg-green-100 text-green-800" },
              { label: "Kilolu", range: "25-29.9", color: "bg-yellow-100 text-yellow-800" },
              { label: "Obez", range: "≥ 30", color: "bg-red-100 text-red-800" },
            ].map((item, index) => (
              <div key={index} className={`${item.color} p-3 rounded-lg text-center`}>
                <div className="font-bold">{item.label}</div>
                <div className="text-xs opacity-80">{item.range}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-sm text-gray-500 pt-4"
        >
          <p>⚠️ Bu hesaplayıcı genel bilgi amaçlıdır. Profesyonel tıbbi tavsiye yerine geçmez.</p>
          {aiAvailable && (
            <p className="mt-1 text-xs text-purple-500">
              🤖 AI modeli TensorFlow.js ile çalışmaktadır.
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}