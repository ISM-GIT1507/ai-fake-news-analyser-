import React, { useState, useEffect } from 'react';
import { 
  History, Search, Trash2, Eye, Filter, 
  Loader2, X, RefreshCw 
} from 'lucide-react';
import { historyAPI } from '../services/api';
import { CredibilityBadge } from '../components/CredibilityBadge';
import { ResultCard } from '../components/ResultCard';

export const HistoryPage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [inputType, setInputType] = useState('all');
  const [classification, setClassification] = useState('all');
  const [search, setSearch] = useState('');

  // Selected Detail Modal
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (inputType !== 'all') params.input_type = inputType;
      if (classification !== 'all') params.classification = classification;
      if (search.trim()) params.search = search.trim();

      const data = await historyAPI.getAll(params);
      setRecords(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch analysis history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [inputType, classification]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this analysis record from your history?')) {
      return;
    }

    try {
      await historyAPI.deleteById(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  const handleViewDetail = async (id) => {
    setDetailLoading(true);
    try {
      const fullDetail = await historyAPI.getById(id);
      setSelectedRecord(fullDetail);
    } catch (err) {
      alert(`Failed to load details: ${err.message}`);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Analysis Archive & History</h1>
          <p className="text-xs text-slate-500 mt-1">
            Audit logs of past text, image, video, and fact-checking evaluations
          </p>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="self-start sm:self-center flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-600' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={fetchHistory} className="underline font-semibold">Retry</button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center gap-4">
        {/* Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search headline, claim, or URL..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white"
          />
        </form>

        {/* Medium Type Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={inputType}
            onChange={(e) => setInputType(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 w-full md:w-auto"
          >
            <option value="all">All Formats</option>
            <option value="text">Text Analysis</option>
            <option value="url">URL Articles</option>
            <option value="image">Image Forensics</option>
            <option value="video">Video Verification</option>
            <option value="fact_check">Fact Checking</option>
          </select>

          {/* Classification Filter */}
          <select
            value={classification}
            onChange={(e) => setClassification(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 w-full md:w-auto"
          >
            <option value="all">All Classifications</option>
            <option value="Likely Reliable">Likely Reliable</option>
            <option value="Potentially Misleading">Potentially Misleading</option>
            <option value="Unverified">Unverified</option>
            <option value="Insufficient Evidence">Insufficient Evidence</option>
          </select>
        </div>
      </div>

      {/* Record Table / Cards */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          <p className="text-xs text-slate-500">Loading analysis archive...</p>
        </div>
      ) : records.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200/90 shadow-sm text-center space-y-3">
          <History className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Analysis Records Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {search || inputType !== 'all' || classification !== 'all'
              ? 'Try relaxing your filter criteria or search keyword.'
              : 'You have not performed any evaluations yet. Run a text or media scan to start your audit history.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((item) => (
            <div
              key={item.id}
              onClick={() => handleViewDetail(item.id)}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-emerald-300 hover:shadow-md shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group transition-all"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase bg-slate-100 text-slate-700 border border-slate-200">
                    {item.input_type}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {new Date(item.created_at).toLocaleDateString()} • {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-1 font-normal">
                  {item.explanation}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <CredibilityBadge classification={item.classification} size="sm" />
                <span className="text-xs font-mono font-bold text-slate-800">
                  {item.confidence_score}%
                </span>
                <button
                  type="button"
                  onClick={(e) => handleDelete(item.id, e)}
                  title="Delete record"
                  className="p-2 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
          <div className="relative max-w-4xl w-full my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedRecord(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-sm"
            >
              <X className="w-5 h-5" />
            </button>
            <ResultCard result={selectedRecord} onReset={() => setSelectedRecord(null)} />
          </div>
        </div>
      )}
    </div>
  );
};
