import React from 'react';
import { ShieldCheck, AlertTriangle, HelpCircle, FileQuestion, XCircle, CheckCircle2 } from 'lucide-react';

export const CredibilityBadge = ({ classification, size = 'md' }) => {
  const configs = {
    'Likely Reliable': {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: ShieldCheck,
      dot: 'bg-emerald-600',
    },
    'Verified Reliable': {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
      dot: 'bg-emerald-600',
    },
    'REAL / VERIFIED NEWS': {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
      dot: 'bg-emerald-600',
    },
    'LIVE INFORMATION & ANALYSIS': {
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      icon: CheckCircle2,
      dot: 'bg-emerald-600',
    },
    'Potentially Misleading': {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: AlertTriangle,
      dot: 'bg-amber-600',
    },
    'POTENTIALLY MISLEADING / DISTORTED': {
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      icon: AlertTriangle,
      dot: 'bg-amber-600',
    },
    'Debunked Hoax': {
      bg: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: XCircle,
      dot: 'bg-rose-600',
    },
    'Debunked Hoax / False': {
      bg: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: XCircle,
      dot: 'bg-rose-600',
    },
    'FAKE NEWS / DEBUNKED HOAX': {
      bg: 'bg-rose-50 text-rose-800 border-rose-200',
      icon: XCircle,
      dot: 'bg-rose-600',
    },
    'Unverified': {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: HelpCircle,
      dot: 'bg-slate-500',
    },
    'UNVERIFIED / NO CREDIBLE NEWS FOUND': {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: HelpCircle,
      dot: 'bg-slate-500',
    },
    'Unverified / No Matching Source': {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: HelpCircle,
      dot: 'bg-slate-500',
    },
    'Insufficient Evidence': {
      bg: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: FileQuestion,
      dot: 'bg-slate-500',
    },
  };

  const current = configs[classification] || configs['Unverified'];
  const Icon = current.icon;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1.5',
    md: 'px-3 py-1 text-xs gap-1.5',
    lg: 'px-4 py-2 text-sm gap-2 font-semibold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold ${current.bg} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      {classification}
    </span>
  );
};
