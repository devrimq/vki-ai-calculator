export function getBMIComment(bmiValue: string): string {
  if (!bmiValue) return "";
  
  const bmi = parseFloat(bmiValue);
  
  if (bmi < 18.5) {
    return "Zayıf kategorisindesiniz. Sağlıklı bir kilo aralığına ulaşmak için dengeli beslenme ve düzenli egzersiz önerilir. Bir beslenme uzmanına danışabilirsiniz.";
  } else if (bmi < 25) {
    return "Normal kilo aralığındasınız! 🎉 Sağlıklı bir yaşam tarzını sürdürmeye devam edin. Dengeli beslenme ve düzenli fiziksel aktivite ile bu kiloyu koruyabilirsiniz.";
  } else if (bmi < 30) {
    return "Fazla kilolu kategorisindesiniz. Hafif-orta düzeyde fiziksel aktivite ve beslenme düzeninizi gözden geçirerek ideal kilonuza ulaşabilirsiniz.";
  } else {
    return "Obezite kategorisindesiniz. Sağlık risklerini azaltmak için bir doktor veya diyetisyenle görüşmeniz önerilir. Düzenli egzersiz ve sağlıklı beslenme programı oluşturun.";
  }
}