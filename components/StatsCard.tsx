
import React from 'react';

interface StatsCardProps {
  title: string;
  amount: number;
  icon: string;
  colorClass: string;
  trend?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, amount, icon, colorClass, trend }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${colorClass}`}>
        <i className={`fas ${icon} text-lg`}></i>
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <div className="flex items-baseline space-x-2">
          <h3 className="text-2xl font-bold text-gray-900">${amount.toLocaleString()}</h3>
          {trend && (
            <span className={`text-xs font-semibold ${trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
              {trend}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
