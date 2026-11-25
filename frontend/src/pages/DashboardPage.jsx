import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, AlertTriangle, HelpCircle, Activity, FileText, 
  Image as ImageIcon, Video, CheckSquare, ArrowUpRight, Loader2, RefreshCw 
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { MetricCard } from '../components/MetricCard';
import { CredibilityBadge } from '../components/CredibilityBadge';

export const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardAPI.getStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-xs text-slate-500">Loading verification telemetry...</p>
      </div>
    );
  }

  const {
    total_analyses = 0,
    reliable_count = 0,
    misleading_count = 0,
    unverified_count = 0,
    average_confidence = 0,
    type_distribution = [],
    activity_trends = [],
    recent_analyses = []
  } = stats || {};

  const quickActions = [
    { title: 'Article & Headline Verifier', path: '/analyze/text', icon: FileText, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    { title: 'Photo Forensics & ELA', path: '/analyze/image', icon: ImageIcon, color: 'text-teal-700 bg-teal-50 border-teal-200' },
    { title: 'Video Timeline Inspector', path: '/analyze/video', icon: Video, color: 'text-slate-700 bg-slate-100 border-slate-200' },
    { title: 'Instant Claim Search', path: '/fact-check', icon: CheckSquare, color: 'text-emerald-800 bg-emerald-100 border-emerald-300' },
  ];

  const pieColors = ['#16A34A', '#0D9488', '#2563EB', '#64748B', '#059669'];

  return (
    <div className="space-y-8">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verification Dashboard</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time analytics on checked claims, news stories, and media forensics
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="self-start sm:self-center flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchStats} className="underline font-semibold">Retry</button>
        </div>
      )}

      {/* Primary 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricCard
          title="Total Stories Checked"
          value={total_analyses}
          icon={Activity}
          color="emerald"
          subtitle="Processed across text, image & video"
        />
        <MetricCard
          title="Likely Reliable"
          value={reliable_count}
          icon={ShieldCheck}
          color="emerald"
          change={total_analyses > 0 ? `${Math.round((reliable_count / total_analyses) * 100)}%` : '0%'}
          changeType="positive"
          subtitle="Verified by primary citations"
        />
        <MetricCard
          title="Potentially Misleading"
          value={misleading_count}
          icon={AlertTriangle}
          color="rose"
          change={total_analyses > 0 ? `${Math.round((misleading_count / total_analyses) * 100)}%` : '0%'}
          changeType="negative"
          subtitle="Contains disputed or altered claims"
        />
        <MetricCard
          title="Unverified / Inconclusive"
          value={unverified_count}
          icon={HelpCircle}
          color="amber"
          subtitle="Awaiting primary documentation"
        />
      </div>

      {/* Quick Launch Action Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, idx) => {
          const Icon = action.icon;
          return (
            <Link
              key={idx}
              to={action.path}
              className="bg-white p-4 rounded-2xl flex items-center justify-between group border border-slate-200/80 hover:border-emerald-300 hover:shadow-md transition-all shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${action.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-700">
                  {action.title}
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
            </Link>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Trends Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Verification Activity Timeline</h3>
              <p className="text-xs text-slate-500">7-day volume breakdown across reliability verdicts</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Avg Confidence: {average_confidence}%
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activity_trends}>
                <defs>
                  <linearGradient id="relColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A34A" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#16A34A" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="misColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '12px', fontSize: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.08)' }}
                  itemStyle={{ color: '#0F172A' }}
                />
                <Area type="monotone" dataKey="reliable" name="Reliable" stroke="#16A34A" strokeWidth={2} fillOpacity={1} fill="url(#relColor)" />
                <Area type="monotone" dataKey="misleading" name="Misleading" stroke="#E11D48" strokeWidth={2} fillOpacity={1} fill="url(#misColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Media Distribution Donut Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">Medium Distribution</h3>
            <p className="text-xs text-slate-500">Categorization by submitted input format</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            {type_distribution.some(d => d.value > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={type_distribution.filter(d => d.value > 0)}
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {type_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '12px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400 italic">No media distribution data yet</p>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            {type_distribution.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: pieColors[idx % pieColors.length] }} />
                  <span className="text-slate-600">{item.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Analyses List */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Recent Verification Audits</h3>
            <p className="text-xs text-slate-500">Latest media records evaluated against primary evidence</p>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            View Complete Archive <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recent_analyses.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <p className="text-sm text-slate-500">No analyses performed yet.</p>
            <Link to="/analyze/text" className="text-xs font-semibold text-emerald-700 hover:underline">
              Run your first analysis →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recent_analyses.map((item) => (
              <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-slate-50/60 rounded-xl px-2 transition-colors">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase bg-slate-100 text-slate-700 border border-slate-200">
                      {item.input_type}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-1">{item.explanation}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <CredibilityBadge classification={item.classification} size="sm" />
                  <Link
                    to={`/history`}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
