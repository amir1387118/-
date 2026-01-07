
import React, { useState, useEffect, useCallback } from 'react';
import { AppView, InventoryItem, Transaction, User, CoinData, PriceSource } from './types.ts';
import Sidebar from './components/Sidebar.tsx';
import Dashboard from './components/Dashboard.tsx';
import AbshodehSection from './components/AbshodehSection.tsx';
import AjnasSection from './components/AjnasSection.tsx';
import CoinsSection from './components/CoinsSection.tsx';
import Calculator from './components/Calculator.tsx';
import GeminiAssistant from './components/GeminiAssistant.tsx';
import TransactionsSection from './components/TransactionsSection.tsx';
import Login from './components/Login.tsx';
import AdminPanel from './components/AdminPanel.tsx';
import Logo from './components/Logo.tsx';
import { fetchFromSource } from './services/priceService.ts';

const MESGHAL_TO_GRAM_18K = 4.3318;

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [basePrice, setBasePrice] = useState<number>(82450000); 
  const [spread, setSpread] = useState<number>(100000); 
  const [isAutoUpdate, setIsAutoUpdate] = useState<boolean>(false); 
  const [apiStatus, setApiStatus] = useState<'online' | 'offline' | 'error'>('offline');
  const [lastFetchTime, setLastFetchTime] = useState<Date>(new Date());

  // مدیریت منابع وب‌سرویس
  const [priceSources, setPriceSources] = useState<PriceSource[]>(() => {
    const saved = localStorage.getItem('melorin_price_sources');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('melorin_price_sources', JSON.stringify(priceSources));
  }, [priceSources]);

  const [users, setUsers] = useState<User[]>([
    { id: 'admin', name: 'مدیریت ملورین', phone: '09918087884', nationalId: '000', password: '1111', role: 'admin', goldBalance: 1000, rialBalance: 5000000000, goldCreditBalance: 0, goldCreditLimit: 0, rialCreditLimit: 0 },
    { id: 'zargar', name: 'گالری الماس', phone: '09123456789', nationalId: '123', password: '0000', role: 'zargar', goldBalance: 50, rialBalance: 0, goldCreditBalance: 0, goldCreditLimit: 200, rialCreditLimit: 500000000 }
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: '1', name: 'النگو داماس ۱۸ عیار', weight: 12.450, carat: 18, ojrat: 7, profit: 7, tax: 9, category: 'bracelet', stock: 5 },
    { id: '2', name: 'سرویس کارتیه لوکس', weight: 34.200, carat: 18, ojrat: 12, profit: 7, tax: 9, category: 'set', stock: 1 },
    { id: '3', name: 'انگشتر تک نگین برلیان', weight: 4.200, carat: 18, ojrat: 20, profit: 7, tax: 9, category: 'ring', stock: 0 }
  ]);

  const refreshPrices = useCallback(async () => {
    if (!isAutoUpdate) return;
    
    const activeSource = priceSources.find(s => s.isActive);
    if (!activeSource) {
      setApiStatus('offline');
      return;
    }

    try {
      const data = await fetchFromSource(activeSource);
      if (data.status === 'online' && data.mesghal) {
        setBasePrice(data.mesghal);
        setLastFetchTime(new Date());
        setApiStatus('online');
      } else {
        setApiStatus('error');
      }
    } catch (err) {
      setApiStatus('error');
    }
  }, [isAutoUpdate, priceSources]);

  useEffect(() => {
    if (isAutoUpdate) {
      refreshPrices();
      const interval = setInterval(refreshPrices, 60000);
      return () => clearInterval(interval);
    }
  }, [isAutoUpdate, refreshPrices]);

  useEffect(() => {
    const loader = document.getElementById('loading-screen');
    if (loader) {
      loader.style.opacity = '0';
      const timeout = setTimeout(() => loader.remove(), 500);
      return () => clearTimeout(timeout);
    }
  }, []);

  const prices = {
    mesghal: { buy: basePrice, sell: basePrice + spread, lastUpdate: lastFetchTime },
    gram: { buy: Math.floor(basePrice / MESGHAL_TO_GRAM_18K), sell: Math.floor((basePrice + spread) / MESGHAL_TO_GRAM_18K), lastUpdate: lastFetchTime }
  };

  const coins: CoinData[] = [
    { id: 'emami', name: 'سکه امامی (طرح جدید)', buy: 541000000, sell: 543500000, icon: '🟡' },
    { id: 'bahar', name: 'تمام بهار آزادی', buy: 498000000, sell: 501000000, icon: '⚪' },
    { id: 'nim', name: 'نیم بهار آزادی', buy: 275000000, sell: 278000000, icon: '🌗' },
    { id: 'rob', name: 'ربع بهار آزادی', buy: 165000000, sell: 168000000, icon: '🌘' },
  ];

  const handleTransaction = (tx: Omit<Transaction, 'id' | 'date'>, isCredit: boolean = false) => {
    if (!currentUser) return;
    const newTx: Transaction = { ...tx, id: Math.random().toString(36).substr(2, 9), date: new Date() };
    setTransactions(prev => [newTx, ...prev]);
    setCurrentUser(prev => {
      if (!prev) return null;
      let newGoldBalance = prev.goldBalance;
      let newGoldCreditBalance = prev.goldCreditBalance;
      let newRialBalance = prev.rialBalance;

      if (tx.type === 'Abshodeh') {
        if (tx.action === 'Buy') newGoldBalance += tx.quantity;
        if (tx.action === 'Sell') newGoldBalance -= tx.quantity;
      } else if (tx.type === 'Jenass') {
        if (isCredit) newGoldCreditBalance += tx.quantity;
        else newGoldBalance -= tx.quantity;
      } else if (tx.type === 'Settlement') {
        newGoldBalance -= tx.quantity;
        newGoldCreditBalance -= tx.quantity;
      } else if (tx.type === 'Coin') {
        if (tx.action === 'Buy') newRialBalance -= tx.total;
        if (tx.action === 'Sell') newRialBalance += tx.total;
      }
      
      return { ...prev, goldBalance: newGoldBalance, goldCreditBalance: newGoldCreditBalance, rialBalance: newRialBalance };
    });
    setUsers(prevUsers => prevUsers.map(u => u.id === currentUser.id ? { ...u, goldBalance: currentUser.goldBalance, goldCreditBalance: currentUser.goldCreditBalance, rialBalance: currentUser.rialBalance } : u));
  };

  if (!currentUser) return <Login onLogin={(p, pass) => {
    const user = users.find(u => u.phone === p && u.password === pass);
    if (user) { setCurrentUser(user); return true; }
    return false;
  }} />;

  return (
    <div className="flex h-screen bg-[#05070a] text-right overflow-hidden" dir="rtl">
      <Sidebar 
        activeView={currentView} setView={setCurrentView} 
        isAdmin={currentUser.role === 'admin'} onLogout={() => setCurrentUser(null)}
        isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}
      />
      <main className="flex-1 overflow-y-auto p-4 md:p-10">
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div className="flex items-center gap-4">
             <div className="lg:hidden text-2xl cursor-pointer" onClick={() => setIsSidebarOpen(true)}>☰</div>
             <Logo className="h-10" />
          </div>
          <div className="flex gap-3">
             <button 
                onClick={refreshPrices}
                className={`premium-card px-6 py-2 rounded-2xl text-center min-w-[150px] relative border-white/10 hover:border-yellow-500/30 transition-all active:scale-95 ${apiStatus === 'error' ? 'bg-red-500/5 border-red-500/20' : ''}`}
             >
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${apiStatus === 'online' ? 'bg-green-500 animate-pulse' : apiStatus === 'error' ? 'bg-red-500' : 'bg-slate-600'}`}></span>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">
                    {apiStatus === 'error' ? 'خطا در شبکه' : `مظنه فروش ${isAutoUpdate ? 'Live' : 'Manual'}`}
                  </p>
                </div>
                <p className={`text-sm font-black tabular-nums ${apiStatus === 'error' ? 'text-red-400' : 'text-yellow-500'}`}>{prices.mesghal.sell.toLocaleString()}</p>
             </button>
             <div className="bg-orange-500/10 border border-orange-500/20 px-6 py-2 rounded-2xl text-center min-w-[120px]">
                <p className="text-[10px] text-slate-500 font-bold">موجودی طلا</p>
                <p className="text-sm font-black text-white tabular-nums">{currentUser.goldBalance.toFixed(3)} G</p>
             </div>
             <div className="bg-green-500/10 border border-green-500/20 px-6 py-2 rounded-2xl text-center min-w-[120px]">
                <p className="text-[10px] text-slate-500 font-bold">موجودی ریال</p>
                <p className="text-sm font-black text-white tabular-nums">{currentUser.rialBalance.toLocaleString()} <small className="text-[8px]">R</small></p>
             </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto">
          {currentView === AppView.DASHBOARD && (
            <Dashboard 
              prices={prices} inventory={inventory} transactions={transactions} 
              user={currentUser} otherUsers={users} onTransfer={() => {}} 
              onSettleCredit={(amount) => handleTransaction({
                type: 'Settlement', action: 'Received', details: `تسویه بدهی نسیه - [${currentUser.name}]`,
                quantity: amount, unitPrice: prices.gram.sell, total: 0
              })} 
              alerts={[]} setAlerts={() => {}} 
            />
          )}
          {currentView === AppView.ABSHODEH && <AbshodehSection prices={prices} spread={spread} onTransaction={handleTransaction} user={currentUser} />}
          {currentView === AppView.AJNAS && <AjnasSection inventory={inventory} setInventory={setInventory} onTransaction={handleTransaction} currentUser={currentUser} prices={prices} />}
          {currentView === AppView.COINS && <CoinsSection coins={coins} onTransaction={handleTransaction} user={currentUser} />}
          {currentView === AppView.TRANSACTIONS && <TransactionsSection transactions={transactions} user={currentUser} />}
          {currentView === AppView.CALCULATOR && <Calculator currentPrices={prices} />}
          {currentView === AppView.AI_ASSISTANT && <GeminiAssistant prices={prices} transactions={transactions} />}
          {currentView === AppView.ADMIN_PANEL && (
            <AdminPanel 
              users={users} setUsers={setUsers} basePrice={basePrice} setBasePrice={setBasePrice} 
              spread={spread} setSpread={setSpread} transactions={transactions} onManualAdjustment={() => {}} 
              isAutoUpdate={isAutoUpdate} setIsAutoUpdate={setIsAutoUpdate}
              priceSources={priceSources} setPriceSources={setPriceSources}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
