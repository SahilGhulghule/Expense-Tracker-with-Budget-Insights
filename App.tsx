
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, BudgetInsight } from './types';
import { CATEGORIES, INITIAL_TRANSACTIONS } from './constants';
import { StatsCard } from './components/StatsCard';
import { TransactionForm } from './components/TransactionForm';
import { getFinancialInsights } from './services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [insights, setInsights] = useState<BudgetInsight | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  const totalIncome = useMemo(() => 
    transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
  [transactions]);

  const totalExpense = useMemo(() => 
    transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
  [transactions]);

  const balance = totalIncome - totalExpense;

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayTransactions = transactions.filter(t => t.date === date);
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        income: dayTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
        expense: dayTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
      };
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const data = CATEGORIES.map(cat => ({
      name: cat.name,
      value: expenses.filter(t => t.category === cat.id).reduce((acc, t) => acc + t.amount, 0),
      color: cat.color
    })).filter(item => item.value > 0);
    return data;
  }, [transactions]);

  const addTransaction = (newT: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newT,
      id: Math.random().toString(36).substr(2, 9)
    };
    setTransactions(prev => [transaction, ...prev]);
  };

  const removeTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    const data = await getFinancialInsights(transactions);
    setInsights(data);
    setIsAnalyzing(false);
  };

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Amount', 'Category', 'Description'];
    const rows = transactions.map(t => [t.date, t.type, t.amount, t.category, t.description]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n" 
      + rows.map(e => e.join(",")).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "smartspend_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                <i className="fas fa-chart-line text-white text-xl"></i>
              </div>
              <h1 className="text-xl font-black tracking-tight text-gray-900">SmartSpend <span className="text-indigo-600">AI</span></h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={exportCSV}
                className="hidden sm:flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors"
              >
                <i className="fas fa-file-export"></i>
                <span>Export CSV</span>
              </button>
              <button 
                onClick={() => setIsFormOpen(true)}
                className="flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
              >
                <i className="fas fa-plus"></i>
                <span>New Transaction</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCard title="Total Balance" amount={balance} icon="fa-coins" colorClass="bg-indigo-500" />
          <StatsCard title="Total Income" amount={totalIncome} icon="fa-arrow-up" colorClass="bg-emerald-500" trend="+12.5%" />
          <StatsCard title="Total Expenses" amount={totalExpense} icon="fa-arrow-down" colorClass="bg-rose-500" trend="-4.2%" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Content Column */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Charts Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Activity Overview</h2>
                <div className="flex space-x-2">
                   <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                      <span className="text-xs text-gray-500 font-medium">Income</span>
                   </div>
                   <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-rose-500 rounded-full"></div>
                      <span className="text-xs text-gray-500 font-medium">Expense</span>
                   </div>
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="income" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Insights Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-2xl shadow-xl text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                  <i className="fas fa-brain text-9xl"></i>
               </div>
               <div className="relative z-10">
                  <div className="flex items-center space-x-3 mb-6">
                     <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                        <i className="fas fa-magic text-xl"></i>
                     </div>
                     <h2 className="text-xl font-bold">Smart Insights & Analytics</h2>
                  </div>
                  
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center py-8 space-y-4">
                       <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                       <p className="font-medium animate-pulse">Analyzing your spending patterns...</p>
                    </div>
                  ) : insights ? (
                    <div className="space-y-6">
                       <p className="text-indigo-100 text-lg leading-relaxed">{insights.summary}</p>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                             <h3 className="text-sm font-bold uppercase tracking-wider mb-3 text-indigo-200">Key Observations</h3>
                             <ul className="space-y-2">
                                {insights.insights.map((item, i) => (
                                   <li key={i} className="flex items-start space-x-2 text-sm">
                                      <i className="fas fa-check-circle mt-1 text-indigo-300"></i>
                                      <span>{item}</span>
                                   </li>
                                ))}
                             </ul>
                          </div>
                          <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                             <h3 className="text-sm font-bold uppercase tracking-wider mb-3 text-indigo-200">Action Plan</h3>
                             <ul className="space-y-2">
                                {insights.recommendations.map((item, i) => (
                                   <li key={i} className="flex items-start space-x-2 text-sm">
                                      <i className="fas fa-lightbulb mt-1 text-yellow-300"></i>
                                      <span>{item}</span>
                                   </li>
                                ))}
                             </ul>
                          </div>
                       </div>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                       <p className="text-indigo-100 mb-6">Unlock deep financial intelligence by letting our AI analyze your transactions.</p>
                       <button 
                        onClick={runAnalysis}
                        className="px-8 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-indigo-50 transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                       >
                          Generate AI Report
                       </button>
                    </div>
                  )}
               </div>
            </div>

            {/* Transactions List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
               <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">Recent Transactions</h2>
                  <button className="text-sm text-indigo-600 font-bold hover:underline">View All</button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="bg-gray-50 text-xs font-bold text-gray-400 uppercase tracking-widest">
                           <th className="px-6 py-4">Description</th>
                           <th className="px-6 py-4">Category</th>
                           <th className="px-6 py-4">Date</th>
                           <th className="px-6 py-4 text-right">Amount</th>
                           <th className="px-6 py-4"></th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-100">
                        {transactions.map((t) => {
                           const category = CATEGORIES.find(c => c.id === t.category);
                           return (
                              <tr key={t.id} className="hover:bg-gray-50/50 transition-colors group">
                                 <td className="px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                       <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white`} style={{ backgroundColor: category?.color }}>
                                          <i className={`fas ${category?.icon} text-xs`}></i>
                                       </div>
                                       <span className="font-semibold text-gray-900">{t.description}</span>
                                    </div>
                                 </td>
                                 <td className="px-6 py-4">
                                    <span className="text-sm text-gray-500 capitalize">{category?.name}</span>
                                 </td>
                                 <td className="px-6 py-4">
                                    <span className="text-sm text-gray-500">{new Date(t.date).toLocaleDateString()}</span>
                                 </td>
                                 <td className="px-6 py-4 text-right">
                                    <span className={`font-bold ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                       {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                                    </span>
                                 </td>
                                 <td className="px-6 py-4 text-right">
                                    <button 
                                      onClick={() => removeTransaction(t.id)}
                                      className="text-gray-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all p-2"
                                    >
                                       <i className="fas fa-trash-alt"></i>
                                    </button>
                                 </td>
                              </tr>
                           );
                        })}
                     </tbody>
                  </table>
               </div>
            </div>
          </div>

          {/* Sidebar Widgets */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Expense Breakdown */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
               <h2 className="text-lg font-bold text-gray-900 mb-6">Spending Breakdown</h2>
               <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                        <Pie
                           data={categoryData}
                           innerRadius={60}
                           outerRadius={80}
                           paddingAngle={5}
                           dataKey="value"
                        >
                           {categoryData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                           ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                     </PieChart>
                  </ResponsiveContainer>
               </div>
               <div className="mt-4 space-y-3">
                  {categoryData.slice(0, 5).map((item, i) => (
                     <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                           <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                           <span className="text-sm text-gray-600 font-medium">{item.name}</span>
                        </div>
                        <span className="text-sm font-bold text-gray-900">${item.value.toLocaleString()}</span>
                     </div>
                  ))}
               </div>
            </div>

            {/* Savings Goal Progress */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
               <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900">Savings Goal</h2>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">New Car</span>
               </div>
               <div className="space-y-4">
                  <div className="flex justify-between items-end">
                     <div>
                        <p className="text-2xl font-black text-gray-900">$12,450</p>
                        <p className="text-xs text-gray-400 font-medium">Target: $25,000</p>
                     </div>
                     <span className="text-sm font-bold text-indigo-600">49.8%</span>
                  </div>
                  <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                     <div className="h-full bg-indigo-600 rounded-full" style={{ width: '49.8%' }}></div>
                  </div>
                  <button className="w-full py-2.5 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-100 transition-colors">
                     Edit Savings Goal
                  </button>
               </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
               <div className="flex items-center space-x-2 text-amber-700 mb-3">
                  <i className="fas fa-lightbulb"></i>
                  <h3 className="font-bold">Daily Tip</h3>
               </div>
               <p className="text-sm text-amber-800 leading-relaxed font-medium">
                  Studies show that users who track expenses daily spend 15% less on impulsive purchases. Keep it up!
               </p>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <TransactionForm 
          onAdd={addTransaction} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}

      {/* Floating Action Button for Mobile */}
      <button 
         onClick={() => setIsFormOpen(true)}
         className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center text-xl active:scale-90 transition-transform z-40"
      >
         <i className="fas fa-plus"></i>
      </button>
    </div>
  );
};

export default App;
