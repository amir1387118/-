
import React, { useState, useRef, useEffect } from 'react';
import { askGemini } from '../services/geminiService.ts';
import { GoldPrice, Transaction } from '../types.ts';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

interface GeminiAssistantProps {
  prices: { mesghal: GoldPrice, gram: GoldPrice };
  transactions: Transaction[];
}

const GeminiAssistant: React.FC<GeminiAssistantProps> = ({ prices, transactions }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: 'سلام! من دستیار هوشمند ملورین هستم. می‌توانم معاملات شما را تحلیل کنم یا به سوالات تخصصی طلا پاسخ دهم.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (customPrompt?: string) => {
    const promptText = customPrompt || input;
    if (!promptText.trim() || isLoading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: promptText }]);
    setIsLoading(true);

    const response = await askGemini(promptText, prices);
    setMessages(prev => [...prev, { role: 'ai', text: response || 'خطایی رخ داد' }]);
    setIsLoading(false);
  };

  const analyzeActivity = () => {
    const summary = transactions.map(t => `${t.action} ${t.type} به مقدار ${t.quantity || t.total}`).join(' | ');
    const prompt = `این لیست تراکنش‌های اخیر من است: ${summary}. لطفا یک تحلیل حرفه‌ای از عملکرد مالی من ارائه بده و بگو میانگین خرید و فروش من چگونه بوده و توصیه‌ای برای سود بیشتر داری؟`;
    handleSend(prompt);
  };

  return (
    <div className="max-w-4xl mx-auto h-[75vh] flex flex-col bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
      <div className="p-6 bg-slate-800/50 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center text-2xl shadow-lg animate-pulse">🤖</div>
          <div>
            <h3 className="font-bold text-white">دستیار هوشمند ملورین</h3>
            <p className="text-[10px] text-green-500 font-bold uppercase">Melorin AI Engine v2.5</p>
          </div>
        </div>
        <button 
          onClick={analyzeActivity}
          className="px-4 py-2 bg-orange-500/10 border border-orange-500/30 text-orange-500 rounded-xl text-xs font-black hover:bg-orange-500 hover:text-white transition-all"
        >
          📊 تحلیل هوشمند عملکرد من
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950/30">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[85%] p-5 rounded-3xl shadow-lg leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-orange-500 text-white rounded-br-none' 
                : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
            }`}>
              <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-end">
            <div className="bg-slate-800 p-4 rounded-3xl rounded-bl-none border border-slate-700 flex gap-1">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></span>
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-slate-800/30 border-t border-slate-800">
        <div className="relative flex gap-3">
          <input 
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="سوال یا درخواستی دارید؟ اینجا بنویسید..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-2xl px-6 py-4 text-white outline-none focus:border-orange-500 transition-all text-sm"
          />
          <button 
            onClick={() => handleSend()}
            disabled={isLoading}
            className="px-8 py-4 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-2xl font-black transition-all shadow-xl active:scale-95"
          >
            ارسال
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeminiAssistant;
