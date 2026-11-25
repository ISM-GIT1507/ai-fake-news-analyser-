import React from 'react';

export const MetricCard = ({ title, value, icon: Icon, change, changeType = 'positive', color = 'emerald', subtitle }) => {
  const colorStyles = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cyan: 'bg-teal-50 text-teal-700 border-teal-200',
    rose: 'bg-rose-50 text-rose-700 border-rose-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    slate: 'bg-slate-50 text-slate-700 border-slate-200',
  };

  const selectedBadgeStyle = colorStyles[color] || colorStyles.emerald;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${selectedBadgeStyle}`}>
          {Icon && <Icon className="w-4 h-4" />}
        </div>
      </div>

      <div className="flex items-baseline gap-3">
        <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 font-mono">{value}</h3>
        {change && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
            changeType === 'positive' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}>
            {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-500 font-normal">{subtitle}</p>
      )}
    </div>
  );
};
