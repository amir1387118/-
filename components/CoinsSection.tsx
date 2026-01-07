
import React, { useState } from 'react';
import { CoinData, Transaction, User } from '../types.ts';

interface CoinsSectionProps {
  coins: CoinData[];
  onTransaction: (tx: Omit<Transaction, 'id' | 'date'>) => void;
  user: User;
}

const CoinsSection: React.FC<CoinsSectionProps> = ({ coins, onTransaction, user }) => {
  const [selectedCoin, setSelectedCoin] = useState<CoinData | null>(null);
  const [count, setCount] = useState<number>(1);
  const [action, setAction] = useState<'Buy' | 'Sell'>('Buy');

  const handleTrade = () => {
    if (!selectedCoin) return;
    const price = action === 'Buy' ? selectedCoin.sell : selectedCoin.buy;
    const total = price * count;

    if (action === 'Buy' && user.rialBalance < total) {
      alert('موجودی ریالی شما برای این خرید کافی نیست.');
      return;
    }

    onTransaction({
      type: 'Coin',
      action,
      details: `${action === 'Buy' ? 'خرید' : 'فروش'} ${selectedCoin.name} - تعداد: ${count} - [${user.name}]`,
      quantity: count,
      unitPrice: price,
      total: total
    });

    setSelectedCoin(null);
    setCount(1);
    alert('تراکنش با موفقیت ثبت شد.');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">بازار مسکوکات ملورین</h2>
          <p className="text-slate-500 text-sm">خرید و فروش آنلاین انواع سکه بهار آزادی</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {coins.map(coin => (
          <div 
            key={coin.id} 
            className="premium-card rounded-[2.5rem] p-8 border border-white/5 hover:border-yellow-500/30 transition-all group cursor-pointer"
            onClick={() => setSelectedCoin(coin)}
          >
            <div className="text-4xl mb-6 group-hover:scale-110 transition-transform">{coin.icon}</div>
            <h3 className="text-lg font-black text-white mb-6">{coin.name}</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase">خرید از شما</span>
                <span className="text-sm font-black text-green-400 tabular-nums">{coin.buy.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase">فروش به شما</span>
                <span className="text-sm font-black text-yellow-500 tabular-nums">{coin.sell.toLocaleString()}</span>
              </div>
            </div>
            <button className="w-full mt-8 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-[10px] font-black text-slate-400 hover:text-white hover:border-white/20 transition-all">
              معامله سریع
            </button>
          </div>
        ))}
      </div>

      {selectedCoin && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-yellow-500/20 rounded-[3rem] p-10 max-w-lg w-full relative">
            <button onClick={() => setSelectedCoin(null)} className="absolute top-8 left-8 text-slate-500 hover:text-white text-2xl">✕</button>
            
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">{selectedCoin.icon}</div>
              <h3 className="text-2xl font-black text-white">{selectedCoin.name}</h3>
            </div>

            <div className="bg-slate-950 rounded-2xl p-1 mb-8 flex border border-white/5">
              <button 
                onClick={() => setAction('Buy')} 
                className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${action === 'Buy' ? 'bg-yellow-500 text-slate-950' : 'text-slate-500'}`}
              >خرید (سفارش)</button>
              <button 
                onClick={() => setAction('Sell')} 
                className={`flex-1 py-4 rounded-xl font-black text-sm transition-all ${action === 'Sell' ? 'bg-red-600 text-white' : 'text-slate-500'}`}
              >فروش (عرضه)</button>
            </div>

            <div className="space-y-6 mb-10">
              <div className="flex justify-between items-center px-2">
                <span className="text-slate-500 text-sm font-bold">تعداد سکه:</span>
                <div className="flex items-center gap-4 bg-slate-950 rounded-xl p-1 border border-white/5">
                  <button onClick={() => setCount(Math.max(1, count - 1))} className="w-10 h-10 flex items-center justify-center bg-slate-800 text-white rounded-lg">-</button>
                  <span className="text-xl font-black text-white w-12 text-center tabular-nums">{count}</span>
                  <button onClick={() => setCount(count + 1)} className="w-10 h-10 flex items-center justify-center bg-slate-800 text-white rounded-lg">+</button>
                </div>
              </div>
              <div className="h-px bg-white/5"></div>
              <div className="flex justify-between items-center px-2">
                <span className="text-slate-500 text-sm font-bold">مبلغ نهایی معامله:</span>
                <div className="text-right">
                  <p className="text-3xl font-black gold-text tabular-nums">{(count * (action === 'Buy' ? selectedCoin.sell : selectedCoin.buy)).toLocaleString()}</p>
                  <p className="text-[10px] text-slate-600 font-bold">ریال ایران</p>
                </div>
              </div>
            </div>

            <button 
              onClick={handleTrade}
              className={`w-full py-6 rounded-2xl font-black text-lg transition-all active:scale-95 shadow-2xl ${
                action === 'Buy' ? 'gold-gradient text-slate-950 shadow-yellow-500/10' : 'bg-red-600 text-white shadow-red-600/10'
              }`}
            >
              تایید و ثبت معامله {selectedCoin.name}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoinsSection;
