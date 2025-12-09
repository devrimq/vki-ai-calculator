"use client";

import { predictWithModel, getModelStats, checkModelStatus, resetModel } from "./real-model";

// Model yükleme durumunu takip et
let isTFReady = false;
let modelStats: any = null;

// TensorFlow'u arka planda yükle
async function loadTFInBackground(): Promise<void> {
  if (isTFReady) return;
  
  try {
    console.log('⚡ TensorFlow arka planda yükleniyor...');
    await import('@tensorflow/tfjs');
    isTFReady = true;
    console.log('✅ TensorFlow yüklendi');
    
    // Model istatistiklerini al
    modelStats = getModelStats();
  } catch (error) {
    console.error('❌ TensorFlow yüklenemedi:', error);
  }
}

// Sayfa yüklendiğinde TF'yi yükle
if (typeof window !== 'undefined') {
  loadTFInBackground();
}

export async function predictRisk(bmiValue: string): Promise<{
  risk: string;
  source: 'ai' | 'fallback' | 'quick';
  confidence?: number;
  modelVersion?: number;
}> {
  console.log('🔮 BMI Risk Tahmini Başlatılıyor...');
  
  // Önce hızlı tahmin
  const quickResult = await quickPredictRisk(bmiValue);
  
  try {
    // Eğer TensorFlow hazırsa AI kullan
    if (isTFReady) {
      console.log('🤖 AI modeli ile tahmin yapılıyor...');
      const startTime = performance.now();
      
      const result = await predictWithModel(bmiValue);
      const endTime = performance.now();
      
      console.log(`✅ AI tahmini: ${result.risk}% (${(endTime - startTime).toFixed(0)}ms)`);
      console.log(`📊 Model v${result.modelVersion}, Güven: ${(result.confidence * 100).toFixed(1)}%`);
      
      // İstatistikleri güncelle
      modelStats = getModelStats();
      
      return {
        risk: result.risk,
        source: 'ai',
        confidence: result.confidence,
        modelVersion: result.modelVersion
      };
    }
    
    // TF hazır değilse fallback
    console.log('⚡ AI hazır değil, fallback kullanılıyor');
    const fallbackRisk = await fallbackPrediction(bmiValue);
    
    return {
      risk: fallbackRisk,
      source: 'fallback'
    };
    
  } catch (error) {
    console.warn('⚠️ AI modeli hatası, hızlı tahmin kullanılıyor:', error);
    
    return {
      risk: quickResult,
      source: 'quick'
    };
  }
}

// Fallback fonksiyonu
async function fallbackPrediction(bmiValue: string): Promise<string> {
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const bmi = parseFloat(bmiValue);
  
  if (isNaN(bmi)) {
    throw new Error('Geçersiz BMI değeri');
  }
  
  let risk = 0;
  
  // İyileştirilmiş formül
  if (bmi < 18.5) {
    risk = 18 + (18.5 - bmi) * 1.8;
  } else if (bmi < 25) {
    risk = 8 + (bmi - 18.5) * 0.7;
  } else if (bmi < 30) {
    risk = 28 + (bmi - 25) * 3.2;
  } else if (bmi < 35) {
    risk = 43 + (bmi - 30) * 4.5;
  } else if (bmi < 40) {
    risk = 68 + (bmi - 35) * 5.5;
  } else {
    risk = 93 + (bmi - 40) * 2.5;
  }
  
  // Rastgele varyasyon
  const variation = (Math.random() * 8) - 4;
  risk += variation;
  
  risk = Math.min(Math.max(risk, 0), 100);
  
  return risk.toFixed(1);
}

// Hızlı tahmin
export async function quickPredictRisk(bmiValue: string): Promise<string> {
  const bmi = parseFloat(bmiValue);
  
  if (isNaN(bmi)) return "0.0";
  
  if (bmi < 18.5) return "20.5";
  else if (bmi < 25) return "10.5";
  else if (bmi < 30) return "38.5";
  else if (bmi < 35) return "58.5";
  else if (bmi < 40) return "78.5";
  else return "92.5";
}

// Model istatistiklerini getir
export async function getAIAnalytics() {
  const status = await checkModelStatus();
  const stats = getModelStats();
  
  return {
    status,
    stats,
    isTFReady,
    lastUpdated: new Date().toISOString()
  };
}

// Modeli yeniden eğit
export async function retrainModel() {
  console.log('🔄 Model yeniden eğitiliyor...');
  
  const { trainingDataManager } = await import('./training-data');
  const { trainModel } = await import('./real-model');
  
  const statsBefore = trainingDataManager.getStats();
  console.log(`📊 Eğitim öncesi: ${statsBefore.totalSamples} örnek`);
  
  const result = await trainModel(true);
  
  return {
    success: result.success,
    accuracy: result.accuracy,
    samplesUsed: result.samplesUsed,
    message: result.success ? 
      `Model başarıyla eğitildi! Doğruluk: ${(result.accuracy * 100).toFixed(1)}%` :
      'Model eğitilemedi'
  };
}

// Model durumunu kontrol et
export async function checkTFStatus(): Promise<{
  isAvailable: boolean;
  message: string;
  stats?: any;
}> {
  try {
    await import('@tensorflow/tfjs');
    
    const stats = await getAIAnalytics();
    
    return {
      isAvailable: true,
      message: `TensorFlow.js aktif | Model v${stats.stats.version} | Doğruluk: ${(stats.stats.accuracy * 100).toFixed(1)}%`,
      stats
    };
  } catch (error) {
    return {
      isAvailable: false,
      message: 'TensorFlow.js yüklenemedi'
    };
  }
}