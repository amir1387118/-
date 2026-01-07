
import React from 'react';
import { AppView } from '../types.ts';
import Logo from './Logo.tsx';

interface SidebarProps {
  activeView: AppView;
  setView: (view: AppView) => void;
  isAdmin: boolean;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setView, isAdmin, onLogout, isOpen, onClose }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, label: 'پیشخوان مدیریتی', icon: '📊' },
    { id: AppView.ABSHODEH, label: 'معاملات آبشده', icon: '🔥' },
    { id: AppView.AJNAS, label: 'ویترین بنکداری', icon: '💍' },
    { id: AppView.COINS, label: 'مسکوکات و سکه', icon: '🪙' },
    { id: AppView.TRANSACTIONS, label: 'سوابق و فاکتورها', icon: '📖' },
    { id: AppView.CALCULATOR, label: 'ماشین حساب', icon: '🧮' },
    { id: AppView.AI_ASSISTANT, label: 'هوش مصنوعی', icon: '🤖' },
  ];

  if (isAdmin) {
    menuItems.push({ id: AppView.ADMIN_PANEL, label: 'کنترل پنل مدیر', icon: '⚙️' });
  }

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm lg:hidden transition-opacity duration-500 ease-in-out z-[90] ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      ></div>

      <aside className={`
        fixed lg:static inset-y-0 right-0 h-full bg-[#080a0f] border-l border-yellow-500/10 p-8 flex flex-col shadow-[20px_0_50px_rgba(0,0,0,0.5)] z-[100] transition-all duration-500 ease-in-out transform
        ${isOpen ? 'translate-x-0 w-72' : 'translate-x-full lg:translate-x-0 lg:w-0 lg:p-0 lg:opacity-0 lg:overflow-hidden'}
      `}>
        <div className={`mb-14 flex items-center justify-center relative ${!isOpen ? 'lg:hidden' : ''}`}>
          <Logo className="h-16" />
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto custom-scrollbar no-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setView(item.id); if(window.innerWidth < 1024) onClose(); }}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group border ${
                activeView === item.id
                  ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500 shadow-[0_0_20px_rgba(245,158,11,0.05)]'
                  : 'text-slate-500 hover:bg-white/5 hover:text-slate-300 border-transparent'
              }`}
            >
              <span className={`text-xl transition-transform duration-300 group-hover:scale-125 ${activeView === item.id ? 'grayscale-0' : 'grayscale opacity-50'}`}>
                {item.icon}
              </span>
              <span className="font-bold text-sm tracking-tight whitespace-nowrap">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8 border-t border-yellow-500/5 space-y-6">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-red-500/70 hover:bg-red-500/10 hover:text-red-500 transition-all border border-transparent font-black text-sm"
          >
            <span className="text-xl">🚪</span>
            <span className="whitespace-nowrap">خروج از پنل</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
