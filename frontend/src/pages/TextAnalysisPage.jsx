import React, { useState } from 'react';
import { FileText, Globe, Send, Loader2, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { analysisAPI } from '../services/api';
import { ResultCard } from '../components/ResultCard';

export const TextAnalysisPage = () => {
  const [mode, setMode] = useState('text'); // 'text' | 'url'
  const [headline, setHeadline] = useState('');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const sampleArticles = [
    {
      title: 'Global Renewable Energy Deployment Reaches Record High',
      headline: 'International Energy Agency Confirms 50% Surge in Global Solar & Wind Additions',
      text: 'According to an official report published by the International Energy Agency (IEA), global renewable capacity additions grew by nearly 50% in the past year, representing the fastest growth rate in two decades. Executive Director Fatih Birol noted in a formal statement that ground-mounted solar PV and onshore wind installations were primarily responsible for the rapid acceleration across Europe and North America.'
    },
    {
      title: 'Secret Miracle Compound Cures Aging and All Diseases',
      headline: 'SHOCKING: Big Pharma is Terrified as Doctors Discover Miracle Root That Eradicates Every Illness Overnight!',
      text: 'You won\'t believe what scientists uncovered! A secret subterranean moss completely reverses aging, cures stage 4 terminal conditions in 12 hours, and eliminates fatigue permanently! Corrupt pharmaceutical agencies are trying to suppress and censor this information right now! Share this urgent alert with everyone before they delete it!'
    }
  ];

  const handleTextSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && !headline.trim()) {
      setError('Please provide news text or a headline to inspect.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analysisAPI.analyzeText({
        text: text.trim() || headline.trim(),
        headline: headline.trim() || null,
      });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Text analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleUrlSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a valid article URL.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analysisAPI.analyzeUrl({ url: url.trim() });
      setResult(data);
    } catch (err) {
      setError(err.message || 'URL article extraction and analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const loadSample = (sample) => {
    setMode('text');
    setHeadline(sample.headline);
    setText(sample.text);
    setError(null);
    setResult(null);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Language & Citation Forensics</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Article & Headline Verifier</h1>
        <p className="text-xs text-slate-500">
          Evaluate submitted news text, headlines, or live article links for sensationalism, unsupported claims, and empirical veracity.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => { setMode('text'); setError(null); }}
          className={`flex items-center gap-2 pb-3 text-xs font-bold border-b-2 transition-all ${
            mode === 'text'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          Raw Text / Headline
        </button>
        <button
          onClick={() => { setMode('url'); setError(null); }}
          className={`flex items-center gap-2 pb-3 text-xs font-bold border-b-2 transition-all ${
            mode === 'url'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Globe className="w-4 h-4" />
          News Article URL
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Input Form */}
      {mode === 'text' ? (
        <form onSubmit={handleTextSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Article Headline (Optional)</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Major clinical study confirms solar energy growth"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Article Content or Statement *</label>
            <textarea
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste article body, press release, social media statement, or investigative reporting here..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all leading-relaxed font-normal"
              required
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Try sample:</span>
              <button
                type="button"
                onClick={() => loadSample(sampleArticles[0])}
                className="hover:text-emerald-700 underline text-emerald-800 font-medium"
              >
                Reliable Study
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => loadSample(sampleArticles[1])}
                className="hover:text-rose-700 underline text-rose-800 font-medium"
              >
                Clickbait Hoax
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Evaluating Citations & Claims...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Analyze Content</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleUrlSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Target Web Article URL *</label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.reuters.com/world/... or online news article link"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                required
              />
            </div>
            <p className="text-[11px] text-slate-500">
              The engine automatically fetches the headline, byline, and article body while blocking malicious internal networks (SSRF protected).
            </p>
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
                  <span>Extracting & Verifying Article...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Extract & Verify URL</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Analysis Result Output */}
      {result && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Completed Analysis Output</span>
          </div>
          <ResultCard result={result} onReset={() => setResult(null)} />
        </div>
      )}
    </div>
  );
};
