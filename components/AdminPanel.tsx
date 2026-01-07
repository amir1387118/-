
import React, { useState } from 'react';
import { User, Transaction, PriceSource } from '../types.ts';
import { fetchFromSource } from '../services/priceService.ts';

interface AdminPanelProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  basePrice: number;
  setBasePrice: (price: number) => void;
  spread: number;
  setSpread: (price: number) => void;
  onManualAdjustment: (userId: string, gold: number, rial: number, reason: string) => void;
  transactions: Transaction[];
  isAutoUpdate: boolean;
  setIsAutoUpdate: (val: boolean) => void;
  priceSources: PriceSource[];
  setPriceSources: React.Dispatch<React.SetStateAction<PriceSource[]>>;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  users, setUsers, basePrice, setBasePrice, spread, setSpread, 
  onManualAdjustment, transactions, isAutoUpdate, setIsAutoUpdate,
  priceSources, setPriceSources
}) => {
  const [newUser, setNewUser] = useState<Partial<User>>({
    name: '', 
    phone: '', 
    nationalId: '', 
    password: '', 
    role: 'zargar', 
    goldBalance: 0, 
    rialBalance: 0, 
    goldCreditLimit: 0, 
    rialCreditLimit: 0
  });

  const [editStates, setEditStates] = useState<Record<string, { gold: number, rial: number, reason: string, goldLimit: number, rialLimit: number }>>({});

  // حالت‌های مدیریت وب‌سرویس
  const [isSourceModalOpen, setIsSourceModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState<Partial<PriceSource> | null>(null);
  const [testResult, setTestResult] = useState<string | null>(null);

  const addUser = () => {
    if (newUser.name && newUser.phone && newUser.password) {
      const user: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: newUser.name!,
        phone: newUser.phone!,
        nationalId: newUser.nationalId || '',
        password: newUser.password!,
        role: 'zargar',
        goldBalance: Number(newUser.goldBalance) || 0,
        rialBalance: Number(newUser.rialBalance) || 0,
        goldCreditBalance: 0,
        goldCreditLimit: Number(newUser.goldCreditLimit) || 0,
        rialCreditLimit: Number(newUser.rialCreditLimit) || 0
      };
      setUsers([...users, user]);
      setNewUser({ 
        name: '', phone: '', nationalId: '', password: '', role: 'zargar', 
        goldBalance: 0, rialBalance: 0, goldCreditLimit: 0, rialCreditLimit: 0 
      });
      alert('همکار جدید با موفقیت در سامانه ملورین ثبت شد.');
    } else {
      alert('لطفاً فیلدهای اجباری (نام، موبایل و رمز عبور) را تکمیل کنید.');
    }
  };

  const saveSource = () => {
    if (!editingSource?.name || !editingSource?.url) return;
    
    if (editingSource.id) {
      setPriceSources(prev => prev.map(s => s.id === editingSource.id ? (editingSource as PriceSource) : s));
    } else {
      const newSrc: PriceSource = {
        ...editingSource as PriceSource,
        id: Math.random().toString(36).substr(2, 9),
        isActive: priceSources.length === 0
      };
      setPriceSources(prev => [...prev, newSrc]);
    }
    setIsSourceModalOpen(false);
    setEditingSource(null);
  };

  const testSource = async () => {
    if (!editingSource?.url) return;
    setTestResult('در حال بررسی...');
    const res = await fetchFromSource(editingSource as PriceSource);
    if (res.status === 'online') {
      setTestResult(`موفقیت! قیمت مثقال دریافتی: ${res.mesghal?.toLocaleString()}`);
    } else {
      setTestResult('خطا! دیتایی با این کلیدها یافت نشد یا آدرس اشتباه است.');
    }
  };

  const toggleSourceActive = (id: string) => {
    setPriceSources(prev => prev.map(s => ({
      ...s,
      isActive: s.id === id
    })));
  };

  const handleInputChange = (userId: string, field: 'gold' | 'rial' | 'reason' | 'goldLimit' | 'rialLimit', value: any) => {
    const currentUserData = users.find(u => u.id === userId);
    if (!currentUserData) return;

    setEditStates(prev => ({
      ...prev,
      [userId]: {
        gold: prev[userId]?.gold ?? currentUserData.goldBalance,
        rial: prev[userId]?.rial ?? currentUserData.rialBalance,
        goldLimit: prev[userId]?.goldLimit ?? currentUserData.goldCreditLimit,
        rialLimit: prev[userId]?.rialLimit ?? currentUserData.rialCreditLimit,
        reason: prev[userId]?.reason ?? '',
        [field]: value
      }
    }));
  };

  const applyUpdate = (userId: string) => {
    const data = editStates[userId];
    if (!data) return;

    setUsers(prev => prev.map(u => u.id === userId ? { 
      ...u, 
      goldCreditLimit: data.goldLimit, 
      rialCreditLimit: data.rialLimit,
      goldBalance: data.gold,
      rialBalance: data.rial
    } : u));

    alert('تغییرات با موفقیت اعمال شد.');
    const newStates = { ...editStates };
    delete newStates[userId];
    setEditStates(newStates);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      {/* بخش اول: تنظیمات قیمت و وب‌سرویس */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-black text-white">نرخ و آپدیت</h2>
            <div className="flex items-center gap-3">
              <span className="text-[10px] text-slate-500 font-bold">خودکار</span>
              <button 
                onClick={() => setIsAutoUpdate(!isAutoUpdate)}
                className={`w-12 h-6 rounded-full transition-all relative ${isAutoUpdate ? 'bg-green-500' : 'bg-slate-700'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isAutoUpdate ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-xs text-slate-500 block mb-2 mr-1">مظنه پایه دستی</label>
              <input 
                type="number" 
                disabled={isAutoUpdate}
                value={basePrice} 
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className={`w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-white text-3xl font-black outline-none focus:border-yellow-500 tabular-nums ${isAutoUpdate ? 'opacity-50' : ''}`}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 block mb-2 mr-1">پله (Spread)</label>
              <input 
                type="number" value={spread} onChange={(e) => setSpread(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-white text-2xl font-black outline-none tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-white">مدیریت وب‌سرویس‌های قیمت</h2>
              <button 
                onClick={() => { setEditingSource({ name: '', url: '', mesghalKey: 'p', gramKey: 'g', isActive: false }); setIsSourceModalOpen(true); }}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black"
              >+ افزودن API جدید</button>
           </div>
           
           <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar">
              {priceSources.map(src => (
                <div key={src.id} className="flex justify-between items-center p-4 bg-slate-950/50 rounded-2xl border border-white/5">
                   <div>
                      <p className="text-sm font-bold text-white">{src.name}</p>
                      <p className="text-[10px] text-slate-500 truncate max-w-xs">{src.url}</p>
                   </div>
                   <div className="flex items-center gap-3">
                      <button 
                        onClick={() => toggleSourceActive(src.id)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-black ${src.isActive ? 'bg-green-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}
                      >
                        {src.isActive ? 'فعال' : 'فعال‌سازی'}
                      </button>
                      <button onClick={() => { setEditingSource(src); setIsSourceModalOpen(true); }} className="text-xs">✏️</button>
                      <button onClick={() => setPriceSources(prev => prev.filter(s => s.id !== src.id))} className="text-xs">🗑️</button>
                   </div>
                </div>
              ))}
              {priceSources.length === 0 && <p className="text-center py-4 text-slate-600 text-xs">هیچ وب‌سرویسی تعریف نشده است.</p>}
           </div>
        </div>
      </div>

      {/* بخش دوم: ثبت همکار جدید (تکمیل شده) */}
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <h2 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
          <span className="text-2xl">👤</span> ثبت و پذیرش همکار جدید (زرگر)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">نام گالری / زرگر *</label>
            <input 
              type="text" placeholder="مثلاً: گالری خلیج فارس" 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm outline-none focus:border-yellow-500 transition-all" 
              value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">شماره همراه (نام کاربری) *</label>
            <input 
              type="tel" placeholder="0912..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left outline-none focus:border-yellow-500 transition-all" 
              value={newUser.phone} onChange={e => setNewUser({...newUser, phone: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">کد ملی / شناسه صنفی</label>
            <input 
              type="text" placeholder="001234..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left outline-none focus:border-yellow-500 transition-all" 
              value={newUser.nationalId} onChange={e => setNewUser({...newUser, nationalId: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">رمز عبور پنل *</label>
            <input 
              type="password" placeholder="****" 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left outline-none focus:border-yellow-500 transition-all" 
              value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} 
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">موجودی اولیه طلا (گرم)</label>
            <input 
              type="number" placeholder="0.000" 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left tabular-nums outline-none focus:border-orange-500" 
              value={newUser.goldBalance} onChange={e => setNewUser({...newUser, goldBalance: Number(e.target.value)})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">موجودی اولیه ریال</label>
            <input 
              type="number" placeholder="0" 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left tabular-nums outline-none focus:border-green-500" 
              value={newUser.rialBalance} onChange={e => setNewUser({...newUser, rialBalance: Number(e.target.value)})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">سقف اعتبار طلا (نسیه)</label>
            <input 
              type="number" placeholder="مثلاً: 500" 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left tabular-nums outline-none focus:border-yellow-500" 
              value={newUser.goldCreditLimit} onChange={e => setNewUser({...newUser, goldCreditLimit: Number(e.target.value)})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold mr-2 uppercase">سقف اعتبار ریال (نسیه)</label>
            <input 
              type="number" placeholder="مثلاً: 1,000,000,000" 
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white text-sm text-left tabular-nums outline-none focus:border-yellow-500" 
              value={newUser.rialCreditLimit} onChange={e => setNewUser({...newUser, rialCreditLimit: Number(e.target.value)})} 
            />
          </div>
        </div>

        <button 
          onClick={addUser} 
          className="w-full mt-10 py-5 gold-gradient text-slate-950 rounded-[1.5rem] font-black text-lg shadow-xl shadow-yellow-500/10 hover:scale-[1.01] active:scale-95 transition-all"
        >
          ایجاد حساب و فعال‌سازی پنل همکار
        </button>
      </div>

      {/* مودال مدیریت وب‌سرویس */}
      {isSourceModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
           <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl">
              <h3 className="text-2xl font-black text-white mb-8">پیکربندی وب‌سرویس قیمت</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                 <input 
                   placeholder="نام سرویس (مثلاً TGJU)" className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-sm" 
                   value={editingSource?.name} onChange={e => setEditingSource({...editingSource, name: e.target.value})}
                 />
                 <input 
                   placeholder="آدرس URL (شامل توکن)" className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-sm" 
                   value={editingSource?.url} onChange={e => setEditingSource({...editingSource, url: e.target.value})}
                 />
                 <input 
                   placeholder="مسیر ریشه در JSON (مثلاً data)" className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-sm" 
                   value={editingSource?.path} onChange={e => setEditingSource({...editingSource, path: e.target.value})}
                 />
                 <div className="grid grid-cols-2 gap-2">
                    <input 
                      placeholder="کلید مثقال" className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-sm" 
                      value={editingSource?.mesghalKey} onChange={e => setEditingSource({...editingSource, mesghalKey: e.target.value})}
                    />
                    <input 
                      placeholder="کلید گرم" className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-white text-sm" 
                      value={editingSource?.gramKey} onChange={e => setEditingSource({...editingSource, gramKey: e.target.value})}
                    />
                 </div>
              </div>

              {testResult && <p className="text-[10px] text-yellow-500 mb-4 font-bold text-center">{testResult}</p>}

              <div className="flex gap-4">
                 <button onClick={testSource} className="flex-1 py-4 bg-slate-800 text-white rounded-2xl font-black">تست اتصال</button>
                 <button onClick={saveSource} className="flex-1 py-4 gold-gradient text-slate-950 rounded-2xl font-black">ذخیره نهایی</button>
                 <button onClick={() => setIsSourceModalOpen(false)} className="px-6 py-4 bg-red-600/10 text-red-600 rounded-2xl font-black">لغو</button>
              </div>
           </div>
        </div>
      )}

      {/* جدول مدیریت همکاران */}
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-800/30">
            <h3 className="font-black text-white text-xl">مدیریت اعتبارات و موجودی همکاران</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase">Melorin Partners Management</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-800/50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                <th className="p-6">اطلاعات همکار</th>
                <th className="p-6">موجودی طلا / سقف نسیه</th>
                <th className="p-6">موجودی ریال / سقف نسیه</th>
                <th className="p-6">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {users.map(user => {
                const currentEdit = editStates[user.id] || { 
                  gold: user.goldBalance, 
                  rial: user.rialBalance, 
                  goldLimit: user.goldCreditLimit, 
                  rialLimit: user.rialCreditLimit, 
                  reason: '' 
                };
                return (
                  <tr key={user.id} className="text-slate-300 hover:bg-slate-800/20 transition-colors">
                    <td className="p-6">
                        <div className="font-black text-white">{user.name}</div>
                        <div className="text-[10px] text-slate-500 tabular-nums">{user.phone} {user.nationalId && `| ${user.nationalId}`}</div>
                    </td>
                    <td className="p-6">
                        <div className="flex flex-col gap-2">
                          <input 
                            type="number" value={currentEdit.gold} step="0.001"
                            className="bg-slate-950 border border-slate-800 rounded-xl p-2 w-32 text-left tabular-nums text-white text-xs outline-none focus:border-yellow-500"
                            onChange={(e) => handleInputChange(user.id, 'gold', Number(e.target.value))}
                          />
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] text-slate-600 uppercase font-bold">Credit Limit:</span>
                            <input 
                              type="number" value={currentEdit.goldLimit}
                              className="bg-transparent border-b border-slate-800 text-[10px] w-16 text-yellow-500 tabular-nums outline-none"
                              onChange={(e) => handleInputChange(user.id, 'goldLimit', Number(e.target.value))}
                            />
                          </div>
                        </div>
                    </td>
                    <td className="p-6">
                         <div className="flex flex-col gap-2">
                           <input 
                             type="number" value={currentEdit.rial} 
                             className="bg-slate-950 border border-slate-800 rounded-xl p-2 w-40 text-left tabular-nums text-white text-xs outline-none focus:border-yellow-500"
                             onChange={(e) => handleInputChange(user.id, 'rial', Number(e.target.value))}
                           />
                           <div className="flex items-center gap-1">
                             <span className="text-[9px] text-slate-600 uppercase font-bold">Credit Limit:</span>
                             <input 
                               type="number" value={currentEdit.rialLimit}
                               className="bg-transparent border-b border-slate-800 text-[10px] w-20 text-green-500 tabular-nums outline-none"
                               onChange={(e) => handleInputChange(user.id, 'rialLimit', Number(e.target.value))}
                             />
                           </div>
                         </div>
                    </td>
                    <td className="p-6">
                        <button 
                          onClick={() => applyUpdate(user.id)}
                          className="bg-white/5 hover:bg-yellow-500 hover:text-slate-950 border border-white/10 px-5 py-3 rounded-2xl text-[10px] font-black transition-all"
                        >بروزرسانی حساب</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
