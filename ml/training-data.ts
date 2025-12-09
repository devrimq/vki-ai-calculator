"use client";

// BMI ve Risk veri noktaları
export interface TrainingPoint {
  bmi: number;
  risk: number;
  category: 'underweight' | 'normal' | 'overweight' | 'obese';
  timestamp: number;
}

// Dinamik eğitim verisi
class TrainingDataManager {
  private data: TrainingPoint[] = [];
  private readonly localStorageKey = 'bmi_training_data';
  
  constructor() {
    this.loadFromStorage();
    this.initializeWithDefaultData();
  }
  
  // Varsayılan veri
  private initializeWithDefaultData() {
    if (this.data.length === 0) {
      const defaultData: TrainingPoint[] = [
        { bmi: 16.0, risk: 25, category: 'underweight', timestamp: Date.now() },
        { bmi: 17.0, risk: 22, category: 'underweight', timestamp: Date.now() },
        { bmi: 18.0, risk: 20, category: 'underweight', timestamp: Date.now() },
        { bmi: 18.5, risk: 15, category: 'normal', timestamp: Date.now() },
        { bmi: 19.0, risk: 14, category: 'normal', timestamp: Date.now() },
        { bmi: 20.0, risk: 12, category: 'normal', timestamp: Date.now() },
        { bmi: 21.0, risk: 10, category: 'normal', timestamp: Date.now() },
        { bmi: 22.0, risk: 9, category: 'normal', timestamp: Date.now() },
        { bmi: 23.0, risk: 8, category: 'normal', timestamp: Date.now() },
        { bmi: 24.0, risk: 7, category: 'normal', timestamp: Date.now() },
        { bmi: 25.0, risk: 25, category: 'overweight', timestamp: Date.now() },
        { bmi: 26.0, risk: 30, category: 'overweight', timestamp: Date.now() },
        { bmi: 27.0, risk: 35, category: 'overweight', timestamp: Date.now() },
        { bmi: 28.0, risk: 40, category: 'overweight', timestamp: Date.now() },
        { bmi: 29.0, risk: 45, category: 'overweight', timestamp: Date.now() },
        { bmi: 30.0, risk: 50, category: 'obese', timestamp: Date.now() },
        { bmi: 31.0, risk: 55, category: 'obese', timestamp: Date.now() },
        { bmi: 32.0, risk: 60, category: 'obese', timestamp: Date.now() },
        { bmi: 33.0, risk: 65, category: 'obese', timestamp: Date.now() },
        { bmi: 34.0, risk: 70, category: 'obese', timestamp: Date.now() },
        { bmi: 35.0, risk: 75, category: 'obese', timestamp: Date.now() },
        { bmi: 36.0, risk: 80, category: 'obese', timestamp: Date.now() },
        { bmi: 37.0, risk: 85, category: 'obese', timestamp: Date.now() },
        { bmi: 38.0, risk: 90, category: 'obese', timestamp: Date.now() },
        { bmi: 39.0, risk: 95, category: 'obese', timestamp: Date.now() },
        { bmi: 40.0, risk: 100, category: 'obese', timestamp: Date.now() },
      ];
      
      this.data = defaultData;
      this.saveToStorage();
    }
  }
  
  // Kullanıcı verisi ekle
  addUserData(bmi: number, predictedRisk: number): void {
    let category: TrainingPoint['category'] = 'normal';
    
    if (bmi < 18.5) category = 'underweight';
    else if (bmi < 25) category = 'normal';
    else if (bmi < 30) category = 'overweight';
    else category = 'obese';
    
    const newPoint: TrainingPoint = {
      bmi,
      risk: predictedRisk,
      category,
      timestamp: Date.now()
    };
    
    // Benzer BMI değeri var mı kontrol et (0.5 farkla)
    const similarIndex = this.data.findIndex(p => Math.abs(p.bmi - bmi) < 0.5);
    
    if (similarIndex !== -1) {
      // Var olanı güncelle (ortalama al)
      this.data[similarIndex] = {
        ...this.data[similarIndex],
        risk: (this.data[similarIndex].risk + predictedRisk) / 2,
        timestamp: Date.now()
      };
    } else {
      // Yeni ekle (maksimum 100 örnek)
      if (this.data.length < 100) {
        this.data.push(newPoint);
      } else {
        // En eski veriyi sil, yenisini ekle
        const oldestIndex = this.data.reduce((oldest, current, index) => 
          this.data[oldest].timestamp < current.timestamp ? oldest : index, 0
        );
        this.data[oldestIndex] = newPoint;
      }
    }
    
    // BMI'ye göre sırala
    this.data.sort((a, b) => a.bmi - b.bmi);
    
    this.saveToStorage();
    console.log(`📊 Yeni eğitim verisi eklendi: BMI=${bmi}, Risk=${predictedRisk}%`);
  }
  
  // Tüm veriyi getir
  getAllData(): TrainingPoint[] {
    return [...this.data];
  }
  
  // Veri istatistikleri
  getStats(): {
    totalSamples: number;
    categories: Record<string, number>;
    dateRange: { start: Date; end: Date };
    averageRisk: number;
  } {
    const categories: Record<string, number> = {};
    let totalRisk = 0;
    let minDate = Date.now();
    let maxDate = 0;
    
    this.data.forEach(point => {
      categories[point.category] = (categories[point.category] || 0) + 1;
      totalRisk += point.risk;
      minDate = Math.min(minDate, point.timestamp);
      maxDate = Math.max(maxDate, point.timestamp);
    });
    
    return {
      totalSamples: this.data.length,
      categories,
      dateRange: {
        start: new Date(minDate),
        end: new Date(maxDate)
      },
      averageRisk: this.data.length > 0 ? totalRisk / this.data.length : 0
    };
  }
  
  // LocalStorage'dan yükle
  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const stored = localStorage.getItem(this.localStorageKey);
      if (stored) {
        this.data = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Eğitim verisi yüklenemedi:', error);
    }
  }
  
  // LocalStorage'a kaydet
  private saveToStorage(): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.localStorageKey, JSON.stringify(this.data));
    } catch (error) {
      console.error('Eğitim verisi kaydedilemedi:', error);
    }
  }
  
  // Veriyi temizle (test için)
  clearData(): void {
    this.data = [];
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.localStorageKey);
    }
    this.initializeWithDefaultData();
  }
}

// Singleton instance
export const trainingDataManager = new TrainingDataManager();