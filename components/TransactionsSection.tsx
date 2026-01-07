
import React, { useState } from 'react';
import { Transaction, User } from '../types.ts';
import Logo from './Logo.tsx';

interface TransactionsSectionProps {
  transactions: Transaction[];
  user: User;
}

const TransactionsSection: React.FC<TransactionsSectionProps> = ({ transactions, user }) => {
  const [selectedInvoice, setSelectedInvoice] = useState<Transaction | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center no-print">
        <div>
          <h2 className="text-3xl font-black text-white">دفتر کل معاملات</h2>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-800/40 text-slate-400 text-[10px] font-black border-b border-slate-800 uppercase">
                <th className="p-6">تاریخ</th>
                <th className="p-6">شرح معامله</th>
                <th className="p-6">وزن/مقدار</th>
                <th className="p-6 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/30">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/20 transition-all">
                  <td className="p-6 text-[10px] text-slate-500 tabular-nums">{tx.date.toLocaleDateString('fa-IR')}</td>
                  <td className="p-6 font-bold text-slate-300 text-xs">{tx.details}</td>
                  <td className="p-6 font-bold text-white text-xs tabular-nums">{tx.quantity > 0 ? tx.quantity.toFixed(3) : tx.total.toLocaleString()}</td>
                  <td className="p-6 text-center">
                    <button onClick={() => setSelectedInvoice(tx)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs">📜 فاکتور</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedInvoice && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md no-print">
          <div className="bg-white text-slate-900 w-full max-w-2xl rounded-3xl p-10 relative shadow-2xl print:m-0 print:p-8">
            <div className="flex justify-between items-center border-b-2 border-slate-100 pb-8 mb-8">
               <Logo className="h-16" />
               <h1 className="text-2xl font-black text-slate-800">فاکتور ملورین</h1>
            </div>
            <div className="bg-slate-50 rounded-2xl p-6 mb-8 text-sm">
               <p className="mb-2"><strong>مشتری:</strong> {user.name}</p>
               <p className="mb-2"><strong>شرح:</strong> {selectedInvoice.details}</p>
               <p className="text-xl font-black text-orange-600 mt-4">جمع کل: {selectedInvoice.total > 0 ? selectedInvoice.total.toLocaleString() + ' ریال' : selectedInvoice.quantity.toFixed(3) + ' گرم'}</p>
            </div>
            <button onClick={() => setSelectedInvoice(null)} className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold">بستن</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsSection;
