
import React, { useState } from 'react';
import { GoldPrice, InventoryItem, Transaction, User, PriceAlert } from '../types.ts';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  prices: { mesghal: GoldPrice, gram: GoldPrice };
  inventory: InventoryItem[];
  transactions: Transaction[];
  user: User;
  otherUsers: User[];
  onTransfer: (id: string, amount: number, type: 'gold' | 'rial') => void;
  onSettleCredit: (amount: number) => void;
  alerts: PriceAlert[];
  setAlerts: React.Dispatch<React.SetStateAction<PriceAlert[]>>;
}

const Dashboard: React.FC<DashboardProps> = ({ prices, inventory, transactions, user, otherUsers, onTransfer, onSettleCredit, alerts, setAlerts }) => {
  const [transferTarget, setTransferTarget] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferType, setTransferType] = useState<'gold' | 'rial'>('gold');
  const [settleAmount, setSettleAmount] = useState('');

  const data = [
    { time: '10:00', price: 71400000 },
    { time: '11:00', price: 71550000 },
    { time: '12:00', price: 71450000 },
    { time: '13:00', price: 71650000 },
    { time: '14:00', price: 71600000 },
    { time: '15:00', price: 71850000 },
  ];

  const filteredActivities = user.role === 'admin' 
    ? transactions 
    : transactions.filter(tx => tx.details.includes(`[${user.name}]`));

  return (
    <div className="space-y-8 animate-in fade-in duration-1000">
      {/* Top Stats Ticker */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'انس جهانی', value: '$2,745.20', trend: '+0.4%', color: 'text-green-400' },
          { label: 'دلار تهران', value: '715,400', trend: '-0.1%', color: 'text-red-400' },
          { label: 'طلای ۱۸ عیار', value: prices.gram.sell.toLocaleString(), trend: '+1.2%', color: 'text-yellow-500' },
          { label: 'سکه امامی', value: '542,300,000', trend: '+0.8%', color: 'text-orange-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900/50 border border-white/5 rounded-2xl p-4 flex flex-col justify-between">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{stat.label}</span>
            <div className="flex justify-between items-end mt-2">
              <span className={`text-sm font-black tabular-nums ${stat.color}`}>{stat.value}</span>
              <span className={`text-[9px] font-bold ${stat.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{stat.trend}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
             <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black text-white flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-yellow-500 animate-ping"></span>
                  روند مظنه طلا (مثقال)
                </h2>
                <div className="flex gap-2">
                  <span className="px-3 py-1 bg-slate-950 rounded-lg text-[10px] text-slate-400 font-bold border border-white/5">H: 71,900,000</span>
                  <span className="px-3 py-1 bg-slate-950 rounded-lg text-[10px] text-slate-400 font-bold border border-white/5">L: 71,200,000</span>
                </div>
             </div>
             <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.3} />
                    <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                    <YAxis hide domain={['dataMin - 50000', 'dataMax + 50000']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', fontSize: '12px' }}
                      itemStyle={{ color: '#f59e0b', fontWeight: '900' }}
                    />
                    <Area type="monotone" dataKey="price" stroke="#f59e0b" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={4} />
                  </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="premium-card rounded-[2.5rem] p-8">
                <h3 className="font-black text-white mb-6 flex items-center gap-3 text-lg">
                  <span className="text-2xl">⚡</span> تسویه سریع نسیه
                </h3>
                <div className="space-y-6">
                   <div className="relative">
                      <input 
                        type="number" placeholder="مقدار تسویه (گرم)..." 
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-5 text-lg text-white text-left tabular-nums outline-none focus:border-yellow-500/50"
                        value={settleAmount}
                        onChange={e => setSettleAmount(e.target.value)}
                      />
                      <span className="absolute right-6 top-6 text-slate-600 text-xs font-black">GRAM</span>
                   </div>
                   <button 
                     onClick={() => { onSettleCredit(Number(settleAmount)); setSettleAmount(''); }}
                     className="w-full py-5 bg-orange-500 text-slate-950 rounded-2xl font-black text-sm shadow-xl shadow-orange-500/10 hover:scale-[1.02] transition-all"
                   >تایید کسر از موجودی نقد</button>
                </div>
             </div>

             <div className="premium-card rounded-[2.5rem] p-8">
                <h3 className="font-black text-white mb-6 flex items-center gap-3 text-lg">
                  <span className="text-2xl">🚀</span> حواله آنی همکار
                </h3>
                <div className="space-y-4">
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white outline-none"
                    value={transferTarget}
                    onChange={e => setTransferTarget(e.target.value)}
                  >
                    <option value="">انتخاب زرگر/بنکدار مقصد...</option>
                    {otherUsers.filter(u => u.id !== user.id).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                  <div className="flex gap-3">
                    <input 
                      type="number" placeholder="مقدار..." 
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-white outline-none"
                      value={transferAmount}
                      onChange={e => setTransferAmount(e.target.value)}
                    />
                    <select 
                      className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-[10px] font-black text-orange-400 outline-none"
                      value={transferType}
                      onChange={e => setTransferType(e.target.value as 'gold' | 'rial')}
                    >
                      <option value="gold">G</option>
                      <option value="rial">ریال</option>
                    </select>
                  </div>
                  <button 
                    onClick={() => onTransfer(transferTarget, Number(transferAmount), transferType)}
                    className="w-full py-4 bg-slate-800 hover:bg-yellow-500 hover:text-slate-950 text-white rounded-xl text-xs font-black transition-all"
                  >ارسال حواله قطعی</button>
                </div>
             </div>
          </div>
        </div>

        <div className="space-y-8">
           <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-[3rem] p-10 shadow-2xl text-slate-950 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700"></div>
              <p className="text-xs font-black opacity-70 mb-2 tracking-widest uppercase">دارایی نقد (طلا)</p>
              <h2 className="text-5xl font-black tabular-nums tracking-tighter">
                {user.goldBalance.toFixed(3)}
                <small className="text-sm mr-2 font-bold opacity-80 uppercase">Gram</small>
              </h2>
              <div className="mt-10 pt-10 border-t border-black/10">
                <div className="flex justify-between items-end">
                   <div>
                      <p className="text-[10px] font-black opacity-60 mb-1 uppercase">بدهی نسیه فعال</p>
                      <p className="text-2xl font-black tabular-nums">{user.goldCreditBalance.toFixed(3)} گرم</p>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-black opacity-60 mb-1 uppercase">وضعیت حساب</p>
                      <span className="bg-black/10 px-3 py-1 rounded-full text-[10px] font-black">VIP GOLD</span>
                   </div>
                </div>
              </div>
           </div>

           <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl">
              <h3 className="font-black text-white mb-6 text-sm flex justify-between items-center">
                 <span>آخرین تراکنش‌ها</span>
                 <span className="text-[10px] text-slate-600 font-bold uppercase">View All</span>
              </h3>
              <div className="space-y-4">
                 {filteredActivities.slice(0, 6).map(tx => (
                   <div key={tx.id} className="flex justify-between items-center p-4 bg-slate-950/50 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
                      <div className="min-w-0">
                         <p className="text-[11px] text-slate-200 font-black truncate">{tx.details.split('-')[0]}</p>
                         <p className="text-[9px] text-slate-600 font-medium">{tx.date.toLocaleTimeString('fa-IR')}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-black tabular-nums ${tx.action === 'Buy' || tx.action === 'Sent' || tx.action === 'Credit' ? 'text-red-400' : 'text-green-400'}`}>
                          {tx.action === 'Buy' || tx.action === 'Sent' || tx.action === 'Credit' ? '-' : '+'}
                          {tx.total > 0 ? tx.total.toLocaleString() : tx.quantity.toFixed(3)}
                        </span>
                        <p className="text-[8px] text-slate-700 font-black uppercase">{tx.total > 0 ? 'RIAL' : 'GOLD'}</p>
                      </div>
                   </div>
                 ))}
                 {filteredActivities.length === 0 && (
                   <p className="text-center py-10 text-slate-700 text-xs font-bold">تراکنشی یافت نشد</p>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
