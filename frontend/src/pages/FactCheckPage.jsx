import React, { useState } from 'react';
import { CheckSquare, Search, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { factCheckAPI } from '../services/api';
import { ResultCard } from '../components/ResultCard';

export const FactCheckPage = () => {
  const [claim, setClaim] = useState('');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const sampleClaims = [
    "5G cellular networks spread or cause the COVID-19 virus",
    "Apollo 11 moon landing was staged on a film studio",
    "Vaccines contain biometric microchips for tracking populations",
    "The Earth is flat and surrounded by a giant Antarctic ice wall",
    "Human greenhouse gas emissions are scientifically proven to cause climate change"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!claim.trim()) {
      setError('Please enter a factual claim to verify.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await factCheckAPI.verifyClaim({
        claim: claim.trim(),
        context: context.trim() || null
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Fact-checking verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const selectSample = (sampleText) => {
    setClaim(sampleText);
    setError(null);
    setResult(null);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
          <span>Evidence Retrieval Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Institutional Fact-Checking Engine</h1>
        <p className="text-xs text-slate-500">
          Corroborate viral claims and statements against authoritative databases, peer-reviewed medical publications, government research archives, and verified international fact-checkers.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Claim Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">Factual Claim to Verify *</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="e.g. 5G cell towers cause COVID-19 or Apollo 11 moon landing was staged..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">Optional Context or Background</label>
          <textarea
            rows={2}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Provide context regarding where this claim was circulated, speakers involved, or specific dates..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>

        {/* Sample Claim Pills */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-600 block">Test Common Viral Claims:</span>
          <div className="flex flex-wrap gap-2">
            {sampleClaims.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => selectSample(item)}
                className="text-xs px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-200 transition-colors text-left"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching Authoritative Evidence...</span>
              </>
            ) : (
              <>
                <CheckSquare className="w-4 h-4" />
                <span>Verify Claim</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Result Display */}
      {result && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Fact Check Verification Record</span>
          </div>
          <ResultCard result={result} onReset={() => setResult(null)} />
        </div>
      )}
    </div>
  );
};
