export function calculateBMI(weight: string, height: string): string {
  const w = parseFloat(weight);
  const h = parseFloat(height) / 100; // cm -> m
  
  if (!w || !h || h === 0 || isNaN(w) || isNaN(h)) return "";
  
  const bmi = w / (h * h);
  return bmi.toFixed(1);
}