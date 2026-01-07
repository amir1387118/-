
import React, { useState } from 'react';
import { GoldPrice } from '../types.ts';

interface CalculatorProps {
  currentPrices: { mesghal: GoldPrice, gram: GoldPrice };
}

const Calculator: React.FC<CalculatorProps> = ({ currentPrices }) => {
  const [weight, setWeight] = useState<string>('');
  const [carat, setCarat] = useState<number>(18);
  const [ojratPercent, setOjratPercent] = useState<string>('');
  const [profitPercent, setProfitPercent] = useState<string>('7');
  const [taxPercent, setTaxPercent] = useState<string>('9');
  
  const calculateSettleWeight = () => {
    const w = parseFloat(weight) || 0;
    const oj = parseFloat(ojratPercent) || 0;
    return w * (1 + (oj / 100));
  };

  const calculateCustomerPrice = () => {
    const w = parseFloat(weight) || 0;
    const oj = (parseFloat(ojratPercent) / 100) * currentPrices.gram.sell;
    const profit = (parseFloat(profitPercent) / 100) * (currentPrices.gram.sell + oj);
    const tax = (parseFloat(taxPercent) / 100) * (profit + oj);
    
    return Math.floor(w * (currentPrices.gram.sell + oj + profit + tax));
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in duration-700">
      {/* Wholesaler Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full"></div>
        <h2 className="text-xl font-black text-white mb-8 flex items-center gap-3">
           <span className="w-2 h-2 rounded-full bg-orange-500"></span>
           محاسبه تسویه بنکداری (همکار)
        </h2>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2">وزن خالص (G)</label>
            <input 
              type="number" value={weight} onChange={(e) => setWeight(e.target.value)} 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-5 text-2xl font-bold text-white outline-none focus:border-orange-500 transition-all text-left tabular-nums" 
              placeholder="0.000" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2">درصد اجرت (%)</label>
            <input 
              type="number" value={ojratPercent} onChange={(e) => setOjratPercent(e.target.value)} 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-5 text-xl font-bold text-white outline-none text-left tabular-nums" 
              placeholder="0" 
            />
          </div>
          <div className="mt-10 p-8 bg-slate-800/30 border border-white/5 rounded-[2rem] text-center">
            <p className="text-slate-500 text-[10px] font-black uppercase mb-2">وزن نهایی تسویه طلا</p>
            <p className="text-4xl font-black text-orange-400 tabular-nums">
              {calculateSettleWeight().toFixed(3)} 
              <span className="text-sm mr-2 font-black opacity-50">GRAM</span>
            </p>
          </div>
        </div>
      </div>

      {/* Retail Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-yellow-500/5 blur-3xl rounded-full"></div>
        <h2 className="text-xl font-black text-white mb-8 flex items-center gap-3">
           <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
           محاسبه فاکتور مشتری (خرده)
        </h2>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold mr-2">سود مغازه (%)</label>
              <input type="number" value={profitPercent} onChange={e => setProfitPercent(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-center tabular-nums" />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold mr-2">مالیات بر اجرت (%)</label>
              <input type="number" value={taxPercent} onChange={e => setTaxPercent(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-center tabular-nums" />
            </div>
          </div>
          <div className="mt-10 p-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-[2rem] text-slate-950">
             <p className="text-[10px] font-black opacity-70 mb-2 uppercase tracking-widest text-center">جمع کل فاکتور مشتری</p>
             <p className="text-4xl font-black text-center tabular-nums tracking-tighter">
                {calculateCustomerPrice().toLocaleString()}
                <span className="text-xs mr-2 font-bold opacity-80">RIAL</span>
             </p>
             <div className="mt-8 pt-8 border-t border-black/10 text-center">
                <p className="text-[10px] font-black opacity-60">مبنای قیمت هر گرم: {currentPrices.gram.sell.toLocaleString()} ریال</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;
