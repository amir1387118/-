
import React, { useState, useRef } from 'react';
import { InventoryItem, Transaction, User, GoldPrice } from '../types.ts';

interface AjnasSectionProps {
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  onTransaction: (tx: Omit<Transaction, 'id' | 'date'>, isCredit: boolean) => boolean | void;
  currentUser: User;
  prices: { gram: GoldPrice };
}

const AjnasSection: React.FC<AjnasSectionProps> = ({ inventory, setInventory, onTransaction, currentUser, prices }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [buyingItem, setBuyingItem] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<Partial<InventoryItem> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const isAdmin = currentUser.role === 'admin';

  const categories = [
    { id: 'all', label: 'همه اجناس', icon: '💎' },
    { id: 'bracelet', label: 'النگو و دستبند', icon: '📿' },
    { id: 'necklace', label: 'گردنبند', icon: '🏅' },
    { id: 'ring', label: 'انگشتر', icon: '💍' },
    { id: 'set', label: 'سرویس', icon: '👑' },
  ];

  const calculateSettlementWeight = (item: InventoryItem) => {
    return item.weight * (1 + (item.ojrat / 100));
  };

  const handleSaveItem = () => {
    if (!editingItem?.name || !editingItem?.weight) return;

    if (editingItem.id) {
      // Edit existing
      setInventory(prev => prev.map(item => item.id === editingItem.id ? (editingItem as InventoryItem) : item));
    } else {
      // Add new
      const newItem: InventoryItem = {
        ...editingItem as InventoryItem,
        id: Math.random().toString(36).substr(2, 9),
        carat: editingItem.carat || 18,
        ojrat: Number(editingItem.ojrat) || 0,
        profit: 7,
        tax: 9,
        stock: Number(editingItem.stock) || 0,
        category: (editingItem.category as any) || 'other',
      };
      setInventory(prev => [...prev, newItem]);
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const executePurchase = (isCredit: boolean) => {
    if (!buyingItem) return;
    const settleWeight = calculateSettlementWeight(buyingItem);
    
    const isOrder = buyingItem.stock <= 0;

    if (!isOrder && !isCredit && currentUser.goldBalance < settleWeight) {
      alert('موجودی نقدی طلا برای این تسویه کافی نیست.');
      return;
    }

    onTransaction({
      type: 'Jenass',
      action: isCredit ? 'Credit' : 'Buy',
      details: `${isOrder ? 'ثبت سفارش' : 'خرید اجناس'}: ${buyingItem.name} - [${currentUser.name}]`,
      quantity: settleWeight, 
      unitPrice: prices.gram.sell,
      total: 0 
    }, isCredit);
    
    // کسر از موجودی انبار فقط در صورت خرید مستقیم (نه سفارش)
    if (!isOrder) {
      setInventory(prev => prev.map(i => i.id === buyingItem.id ? { ...i, stock: i.stock - 1 } : i));
    }

    setBuyingItem(null);
    if (isOrder) {
      alert('سفارش شما با موفقیت ثبت شد و در اسرع وقت آماده خواهد شد.');
    }
  };

  const filteredInventory = activeCategory === 'all' 
    ? inventory 
    : inventory.filter(i => i.category === activeCategory);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-top-4 duration-700 pb-20">
      {/* Header & Admin Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <h2 className="text-3xl font-black text-white">ویترین دیجیتال ملورین</h2>
        {isAdmin && (
          <button 
            onClick={() => { setEditingItem({ name: '', weight: 0, ojrat: 0, stock: 1, category: 'other' }); setIsModalOpen(true); }}
            className="px-8 py-4 bg-yellow-500 text-slate-950 rounded-2xl font-black text-sm shadow-xl shadow-yellow-500/10 hover:scale-105 transition-all"
          >
            ➕ افزودن جنس جدید به ویترین
          </button>
        )}
      </div>

      {/* Categories Scroller */}
      <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl whitespace-nowrap transition-all border ${
              activeCategory === cat.id 
                ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500 shadow-lg' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
            }`}
          >
            <span className="text-xl">{cat.icon}</span>
            <span className="font-black text-sm">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Grid Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredInventory.map(item => (
          <div key={item.id} className="premium-card rounded-[3rem] overflow-hidden group border border-white/5 hover:border-yellow-500/20 transition-all duration-500 relative">
            {/* Stock Badge */}
            <div className={`absolute top-6 left-6 z-10 px-3 py-1 rounded-full text-[10px] font-black border ${
              item.stock > 0 ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
            }`}>
              {item.stock > 0 ? `موجود: ${item.stock} عدد` : 'ناموجود / سفارشی'}
            </div>

            <div className="aspect-[4/3] bg-slate-950 relative overflow-hidden">
               {item.image ? (
                 <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-6xl opacity-20">💍</div>
               )}
               <div className="absolute top-6 right-6 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                  <span className="text-yellow-500 font-black text-xs">{item.ojrat}٪ اجرت</span>
               </div>
            </div>
            <div className="p-8">
               <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-black text-white mb-1">{item.name}</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">عیار {item.carat}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500 font-medium">وزن خالص</p>
                    <p className="text-lg font-black text-white tabular-nums">{item.weight.toFixed(3)} <small className="text-[10px]">گرم</small></p>
                  </div>
               </div>
               
               <div className="bg-slate-950/50 rounded-2xl p-4 border border-white/5 mb-8 flex justify-between items-center">
                  <span className="text-xs text-slate-500 font-bold">وزن تسویه بنکداری:</span>
                  <span className="text-xl font-black text-orange-500 tabular-nums">{calculateSettlementWeight(item).toFixed(3)} <small className="text-xs">G</small></span>
               </div>

               <div className="flex gap-3">
                 <button 
                   onClick={() => setBuyingItem(item)}
                   className={`flex-1 py-4 rounded-2xl font-black text-sm shadow-xl active:scale-95 transition-all ${
                     item.stock > 0 
                      ? 'gold-gradient text-slate-950' 
                      : 'bg-indigo-600 text-white shadow-indigo-600/10'
                   }`}
                 >
                   {item.stock > 0 ? 'تسویه و دریافت' : 'ثبت سفارش ساخت'}
                 </button>
                 {isAdmin && (
                   <div className="flex gap-2">
                     <button 
                       onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                       className="px-5 py-4 bg-blue-500/10 text-blue-500 rounded-2xl hover:bg-blue-500 hover:text-white transition-all"
                     >✏️</button>
                     <button 
                       onClick={() => { if(confirm('از حذف این کالا مطمئن هستید؟')) setInventory(prev => prev.filter(i => i.id !== item.id)); }} 
                       className="px-5 py-4 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all"
                     >🗑️</button>
                   </div>
                 )}
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Settlement/Order Modal */}
      {buyingItem && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-slate-900 border border-yellow-500/20 rounded-[3.5rem] p-12 max-w-xl w-full text-center shadow-2xl relative">
              <button onClick={() => setBuyingItem(null)} className="absolute top-8 left-8 text-slate-500 hover:text-white text-2xl">✕</button>
              <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center text-5xl mx-auto mb-8 border ${
                buyingItem.stock > 0 ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-indigo-500/10 border-indigo-500/20'
              }`}>
                {buyingItem.stock > 0 ? '📦' : '🕒'}
              </div>
              <h3 className="text-3xl font-black text-white mb-3">
                {buyingItem.stock > 0 ? 'تایید نهایی تسویه کالا' : 'درخواست ساخت کالا'}
              </h3>
              <p className="text-slate-400 text-sm mb-10 leading-relaxed">
                شما در حال {buyingItem.stock > 0 ? 'خرید' : 'سفارش'} <strong>{buyingItem.name}</strong> هستید.<br/>
                وزن تسویه نهایی: <span className="text-orange-500 font-black tabular-nums">{calculateSettlementWeight(buyingItem).toFixed(3)} گرم</span>
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <button onClick={() => executePurchase(false)} className="p-8 bg-slate-950 border border-slate-800 rounded-3xl hover:border-green-500 group transition-all">
                    <span className="block text-3xl mb-3">💰</span>
                    <span className="block text-white font-black mb-1">تسویه از موجودی</span>
                    <span className="block text-[10px] text-slate-500">کسر آنی از طلا</span>
                 </button>
                 <button onClick={() => executePurchase(true)} className="p-8 bg-slate-950 border border-slate-800 rounded-3xl hover:border-orange-500 group transition-all">
                    <span className="block text-3xl mb-3">📝</span>
                    <span className="block text-white font-black mb-1">تسویه نسیه</span>
                    <span className="block text-[10px] text-slate-500">ثبت در بدهی همکار</span>
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Add/Edit Modal (Admin Only) */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
           <div className="bg-slate-900 border border-slate-800 rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-black text-white">{editingItem?.id ? 'ویرایش کالا' : 'افزودن کالای جدید'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-500 text-2xl">✕</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold mr-2">نام کالا</label>
                  <input 
                    type="text" value={editingItem?.name} 
                    onChange={e => setEditingItem({...editingItem, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none focus:border-yellow-500"
                    placeholder="مثال: النگو داماس"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold mr-2">دسته‌بندی</label>
                  <select 
                    value={editingItem?.category} 
                    onChange={e => setEditingItem({...editingItem, category: e.target.value as any})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none"
                  >
                    {categories.filter(c => c.id !== 'all').map(cat => <option key={cat.id} value={cat.id}>{cat.label}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold mr-2">وزن خالص (گرم)</label>
                  <input 
                    type="number" value={editingItem?.weight} 
                    onChange={e => setEditingItem({...editingItem, weight: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none text-left tabular-nums"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold mr-2">درصد اجرت (%)</label>
                  <input 
                    type="number" value={editingItem?.ojrat} 
                    onChange={e => setEditingItem({...editingItem, ojrat: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none text-left tabular-nums"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold mr-2">موجودی انبار (تعداد)</label>
                  <input 
                    type="number" value={editingItem?.stock} 
                    onChange={e => setEditingItem({...editingItem, stock: Number(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none text-left tabular-nums"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-slate-500 font-bold mr-2">آدرس تصویر (URL)</label>
                  <input 
                    type="text" value={editingItem?.image} 
                    onChange={e => setEditingItem({...editingItem, image: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-white outline-none"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <button 
                onClick={handleSaveItem}
                className="w-full mt-10 py-6 gold-gradient text-slate-950 rounded-2xl font-black text-lg shadow-xl"
              >
                ذخیره در سیستم
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AjnasSection;