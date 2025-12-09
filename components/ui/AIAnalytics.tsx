"use client";

import { motion } from "framer-motion";
import { Brain, TrendingUp, Database, RefreshCw, Zap, BarChart } from "lucide-react";
import { useState, useEffect } from "react";
import { getAIAnalytics, retrainModel } from "@/ml/tf-predict";

interface AIAnalyticsProps {
  className?: string;
}

export default function AIAnalytics({ className = "" }: AIAnalyticsProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await getAIAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Analytics yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
    
    // Her 30 saniyede bir güncelle
    const interval = setInterval(loadAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRetrain = async () => {
    try {
      setRetraining(true);
      const result = await retrainModel();
      
      if (result.success) {
        alert(`✅ Model yeniden eğitildi!\nDoğruluk: ${(result.accuracy * 100).toFixed(1)}%`);
        await loadAnalytics();
      } else {
        alert('❌ Model eğitilemedi');
      }
    } catch (error) {
      console.error('Retrain hatası:', error);
      alert('Model eğitilirken hata oluştu');
    } finally {
      setRetraining(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 ${className}`}>
        <div className="flex items-center justify-center gap-2 text-purple-600">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600"></div>
          <span>AI analizleri yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (!analytics?.stats) {
    return (
      <div className={`bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 ${className}`}>
        <div className="text-center text-gray-500">
          <Brain size={24} className="mx-auto mb-2" />
          <p>AI modeli hazırlanıyor...</p>
        </div>
      </div>
    );
  }

  const { stats, status } = analytics;
  const categories = stats.categories || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl shadow-xl p-6 space-y-6 
                 border border-purple-200 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
            <Brain className="text-white" size={20} />
          </div>
          <div>
            <h3 className="font-bold text-gray-800">AI Risk Analizi</h3>
            <p className="text-xs text-gray-600">TensorFlow.js Sinir Ağı</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
            v{stats.version}
          </span>
          <button
            onClick={handleRetrain}
            disabled={retraining}
            className="p-1.5 hover:bg-white rounded-lg transition-colors disabled:opacity-50"
            title="Modeli yeniden eğit"
          >
            <RefreshCw size={14} className={retraining ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Model Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white/70 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <BarChart size={12} className="text-purple-600" />
            <span className="text-xs text-gray-500">Doğruluk</span>
          </div>
          <div className="text-lg font-bold text-gray-800">
            {(stats.accuracy * 100).toFixed(1)}%
          </div>
          <div className="h-1 bg-gray-200 rounded-full mt-1 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.accuracy * 100}%` }}
              className="h-full bg-gradient-to-r from-green-400 to-emerald-500"
            />
          </div>
        </div>

        <div className="bg-white/70 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <Database size={12} className="text-blue-600" />
            <span className="text-xs text-gray-500">Eğitim Verisi</span>
          </div>
          <div className="text-lg font-bold text-gray-800">
            {stats.totalSamples}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {categories.underweight || 0} Zayıf / {categories.normal || 0} Normal
          </div>
        </div>

        <div className="bg-white/70 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={12} className="text-green-600" />
            <span className="text-xs text-gray-500">Model Durum</span>
          </div>
          <div className="text-lg font-bold text-gray-800">
            {status.isTraining ? "Eğitiliyor" : "Aktif"}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {status.isReady ? "✅ Hazır" : "⏳ Yükleniyor"}
          </div>
        </div>

        <div className="bg-white/70 p-3 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={12} className="text-yellow-600" />
            <span className="text-xs text-gray-500">Güncelleme</span>
          </div>
          <div className="text-lg font-bold text-gray-800">
            Real-time
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {stats.lastTraining ? 
              new Date(stats.lastTraining).toLocaleDateString('tr-TR') : 
              "Henüz eğitilmedi"}
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="pt-4 border-t border-purple-200/50">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Kategori Dağılımı</h4>
        <div className="space-y-2">
          {Object.entries(categories).map(([category, count]: [string, any]) => {
            const percentage = (count / stats.totalSamples) * 100;
            const colors: Record<string, string> = {
              underweight: "from-blue-400 to-cyan-400",
              normal: "from-green-400 to-emerald-400",
              overweight: "from-yellow-400 to-orange-400",
              obese: "from-red-400 to-pink-400"
            };
            
            const labels: Record<string, string> = {
              underweight: "Zayıf",
              normal: "Normal",
              overweight: "Kilolu",
              obese: "Obez"
            };
            
            return (
              <div key={category} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">{labels[category]}</span>
                  <span className="font-medium">{count} veri ({percentage.toFixed(1)}%)</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    className={`h-full bg-gradient-to-r ${colors[category] || "from-gray-400 to-gray-500"}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Info Text */}
      <div className="pt-4 border-t border-purple-200/50">
        <p className="text-xs text-gray-600">
          🤖 Model her kullanıcı ile gelişir. Her tahmin, AI'nın daha doğru 
          sonuçlar vermesini sağlar. Toplam {stats.totalSamples} örnek ile eğitilmiştir.
        </p>
      </div>
    </motion.div>
  );
}