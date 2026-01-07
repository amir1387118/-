
import React, { useState } from 'react';
import { GoldPrice, Transaction, User } from '../types.ts';

interface AbshodehSectionProps {
  prices: { mesghal: GoldPrice, gram: GoldPrice };
  spread: number;
  onTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
  user: User;
}

const AbshodehSection: React.FC<AbshodehSectionProps> = ({ prices, spread, onTransaction, user }) => {
  const [weight, setWeight] = useState<string>('');
  const [unit, setUnit] = useState<'gram' | 'mesghal'>('mesghal');
  const [action, setAction] = useState<'Buy' | 'Sell'>('Buy');

  const quickWeights = unit === 'gram' ? [10, 50, 100, 250] : [1, 2, 5, 10];

  const calculateTotal = () => {
    const w = parseFloat(weight) || 0;
    const p = action === 'Buy' ? prices[unit].sell : prices[unit].buy;
    return Math.floor(w * p);
  };

  const handleConfirm = () => {
    const w = parseFloat(weight);
    if (!w) return;
    
    onTransaction({
      type: 'Abshodeh',
      action,
      details: `${action === 'Buy' ? 'خرید' : 'فروش'} آبشده - ${w} ${unit === 'gram' ? 'گرم' : 'مثقال'} - [${user.name}]`,
      quantity: unit === 'gram' ? w : w * 4.3318,
      unitPrice: action === 'Buy' ? prices[unit].sell : prices[unit].buy,
      total: calculateTotal()
    });
    setWeight('');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* Live Rate Header Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="premium-card rounded-3xl p-6 flex justify-between items-center border-yellow-500/10">
          <div>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">مظنه بازار (مثقال)</p>
            <p className="text-2xl font-black gold-text tabular-nums">{prices.mesghal.sell.toLocaleString()}</p>
          </div>
          <div className="text-left">
            <span className="text-[10px] bg-green-500/10 text-green-500 px-2 py-1 rounded-lg font-bold">زنده</span>
          </div>
        </div>
        <div className="premium-card rounded-3xl p-6 flex justify-between items-center border-white/5">
          <div>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">قیمت هر گرم (۱۸ عیار)</p>
            <p className="text-2xl font-black text-white tabular-nums">{prices.gram.sell.toLocaleString()}</p>
          </div>
          <div className="text-left text-slate-600 font-bold text-xs uppercase">Rial</div>
        </div>
        <div className="premium-card rounded-3xl p-6 flex justify-between items-center border-orange-500/10 bg-orange-500/5">
          <div>
            <p className="text-[10px] text-orange-500 font-black uppercase tracking-widest mb-1">پله معاملاتی ملورین</p>
            <p className="text-2xl font-black text-orange-400 tabular-nums">{spread.toLocaleString()}</p>
          </div>
          <div className="text-left text-orange-900 font-bold text-xs">Spread</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trading Terminal Sidebar */}
        <div className="lg:col-span-8 premium-card rounded-[3rem] p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500/40 to-transparent"></div>
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
            <div>
              <h2 className="text-3xl font-black text-white mb-2">ثبت معامله جدید</h2>
              <p className="text-slate-500 text-sm">تسویه آنی بر پایه عیار ۷۵۰ (۱۸ عیار)</p>
            </div>
            <div className="flex bg-slate-950 p-1 rounded-2xl border border-white/5">
              <button onClick={() => setAction('Buy')} className={`px-8 py-3 rounded-xl font-black transition-all ${action === 'Buy' ? 'bg-yellow-500 text-slate-950 shadow-lg' : 'text-slate-500'}`}>خرید</button>
              <button onClick={() => setAction('Sell')} className={`px-8 py-3 rounded-xl font-black transition-all ${action === 'Sell' ? 'bg-red-600 text-white shadow-lg' : 'text-slate-500'}`}>فروش</button>
            </div>
          </div>

          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex justify-between items-end px-2">
                  <label className="text-xs font-bold text-slate-400">مقدار معامله</label>
                  <div className="flex gap-2">
                    <button onClick={() => setUnit('mesghal')} className={`text-[10px] font-bold px-3 py-1 rounded-lg ${unit === 'mesghal' ? 'bg-orange-500/20 text-orange-400' : 'text-slate-600'}`}>M (مثقال)</button>
                    <button onClick={() => setUnit('gram')} className={`text-[10px] font-bold px-3 py-1 rounded-lg ${unit === 'gram' ? 'bg-orange-500/20 text-orange-400' : 'text-slate-600'}`}>G (گرم)</button>
                  </div>
                </div>
                <input 
                  type="number" value={weight} onChange={e => setWeight(e.target.value)}
                  placeholder="0.000"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-yellow-500/50 rounded-3xl px-8 py-8 text-white text-6xl font-black outline-none transition-all text-left tabular-nums"
                />
                <div className="flex flex-wrap gap-2">
                  {quickWeights.map(qw => (
                    <button key={qw} onClick={() => setWeight(qw.toString())} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-slate-400 rounded-xl text-xs font-bold border border-white/5 transition-all">
                      {qw} {unit === 'gram' ? 'گرم' : 'مثقال'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-8 bg-slate-950/50 rounded-[2.5rem] p-8 border border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-sm font-medium">فی واحد ({unit === 'gram' ? 'گرم' : 'مثقال'}):</span>
                  <span className="text-xl font-black text-white tabular-nums">
                    {(action === 'Buy' ? prices[unit].sell : prices[unit].buy).toLocaleString()}
                  </span>
                </div>
                <div className="h-px bg-white/5 w-full"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 text-sm font-medium">مبلغ کل قابل پرداخت:</span>
                  <div className="text-right">
                    <p className="text-3xl font-black gold-text tabular-nums">{calculateTotal().toLocaleString()}</p>
                    <p className="text-[10px] text-slate-600 font-bold">ریال ایران</p>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={handleConfirm}
              className={`w-full py-8 rounded-[2rem] font-black text-2xl transition-all active:scale-95 shadow-2xl ${
                action === 'Buy' 
                  ? 'gold-gradient text-slate-950 shadow-yellow-500/10' 
                  : 'bg-red-600 text-white shadow-red-600/10'
              }`}
            >
              تایید و ثبت نهایی معامله
            </button>
          </div>
        </div>

        {/* Rules Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="premium-card rounded-[2.5rem] p-8">
            <h3 className="text-white font-bold mb-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              قوانین و محدودیت‌ها
            </h3>
            <ul className="space-y-4">
              {[
                "تسویه حساب آبشده به صورت آنی از موجودی طلا انجام می‌شود.",
                "معاملات نسیه در بخش آبشده تنها با تایید مدیریت امکان‌پذیر است.",
                "قیمت‌ها هر ۳۰ ثانیه بر اساس نوسانات بازار به‌روزرسانی می‌شوند."
              ].map((rule, idx) => (
                <li key={idx} className="flex gap-3 items-start">
                  <span className="text-yellow-500 mt-1">✦</span>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">{rule}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AbshodehSection;
