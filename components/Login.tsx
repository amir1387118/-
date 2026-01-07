
import React, { useState } from 'react';
import Logo from './Logo.tsx';

interface LoginProps {
  onLogin: (phone: string, pass: string) => boolean;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = onLogin(phone, password);
    if (!success) {
      setError('اطلاعات وارد شده معتبر نیست');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020408] p-4 rtl relative overflow-hidden">
      <div className="w-full max-w-md premium-card rounded-[3rem] p-12 relative z-10 border border-yellow-500/10 animate-in zoom-in-95 duration-700">
        <div className="text-center mb-12">
          <Logo className="h-24 mb-10" />
          <h1 className="text-2xl font-black text-white mb-2 tracking-tight">ورود همکاران</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-slate-950/80 border border-yellow-500/5 rounded-2xl px-6 py-5 text-white outline-none focus:border-yellow-500/30 text-left" placeholder="شماره موبایل" required />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-950/80 border border-yellow-500/5 rounded-2xl px-6 py-5 text-white outline-none focus:border-yellow-500/30 text-left" placeholder="رمز عبور" required />
          {error && <div className="text-red-400 text-[10px] font-black p-3 rounded-xl text-center">{error}</div>}
          <button type="submit" className="w-full py-6 gold-gradient text-slate-950 rounded-2xl font-black text-lg animate-gold">ورود به پنل بازار</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
