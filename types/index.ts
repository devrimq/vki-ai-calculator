export interface BMIResult {
  value: string;
  category: "underweight" | "normal" | "overweight" | "obese";
  color: string;
  riskLevel: "low" | "medium" | "high";
}

export interface HealthRisk {
  percentage: string;
  level: "low" | "medium" | "high";
  description: string;
}

export interface UserInput {
  weight: string;
  height: string;
  age?: string;
  gender?: "male" | "female" | "other";
}

export interface BMICalculation {
  bmi: string;
  category: BMIResult["category"];
  riskPercentage: string;
  riskLevel: HealthRisk["level"];
  idealWeightRange: {
    min: string;
    max: string;
  };
  comment: string;
}

// TensorFlow için basit any tanımlaması
export type TFModel = any;
export type TFTensor = any;