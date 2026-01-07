
import { GoogleGenAI } from "@google/genai";

export async function askGemini(prompt: string, prices: any) {
  // Creating a new instance right before the call ensures the latest context/API key is used.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `
    شما یک دستیار هوشمند تخصصی برای طلافروشان و زرگران هستید.
    نام شما "دستیار هوشمند ملورین" است.
    قیمت فعلی بازار که در اختیار دارید:
    مظنه مثقال: ${prices.mesghal.sell} ریال
    قیمت هر گرم ۱۸ عیار: ${prices.gram.sell} ریال
    
    وظایف شما:
    ۱. پاسخ به سوالات محاسباتی پیچیده طلا
    ۲. تحلیل کوتاه روند بازار بر اساس قیمت‌های ارائه شده
    ۳. راهنمایی در مورد قوانین مالیاتی و صنفی طلافروشی در ایران
    ۴. لحن شما باید حرفه‌ای، دقیق و در عین حال صمیمی باشد.
    تمام پاسخ‌ها باید به زبان فارسی باشد. از برند "ملورین" برای معرفی خود استفاده کنید.
  `;

  try {
    // Upgraded to gemini-3-pro-preview for complex reasoning tasks including financial analysis and math.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "متاسفانه در حال حاضر قادر به پاسخگویی نیستم. لطفا دوباره تلاش کنید.";
  }
}
