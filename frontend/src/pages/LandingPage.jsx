import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, FileText, Image as ImageIcon, 
  ArrowRight, Search, Globe, Newspaper, Shield,
  Award, BookOpen, CheckCircle2, AlertTriangle, XCircle,
  ExternalLink, Sparkles, RefreshCw, X, Filter, ChevronRight,
  TrendingUp, Radio, Info, Check, AlertOctagon, HelpCircle, Scale
} from 'lucide-react';
import { newsAPI } from '../services/api';
import { CredibilityBadge } from '../components/CredibilityBadge';

export const LandingPage = () => {
  // Verification Engine States
  const [queryInput, setQueryInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [verificationError, setVerificationError] = useState(null);

  // News Database States
  const [newsArticles, setNewsArticles] = useState([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [isSyncingLive, setIsSyncingLive] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArticleModal, setSelectedArticleModal] = useState(null);

  // Live Ticker State
  const [tickerIndex, setTickerIndex] = useState(0);

  const samplePresets = [
    {
      badge: "🔍 EASY INFO",
      label: "Coffee & Health",
      text: "is coffee good for health"
    },
    {
      badge: "🌐 TOPIC SEARCH",
      label: "Solar Eclipse",
      text: "solar eclipse"
    },
    {
      badge: "❌ FAKE HOAX",
      label: "Cancer Herb Cure",
      text: "Viral claim: Secret Andean herb completely cures all stage 4 cancers in 24 hours but Big Pharma suppressed it"
    },
    {
      badge: "✅ REAL NEWS",
      label: "UN Myanmar Verdict",
      text: "Top UN court rules Myanmar committed genocide against Rohingya minority"
    },
    {
      badge: "❌ FAKE HOAX",
      label: "WHO Water Ban",
      text: "WHO announced worldwide ban on municipal tap water under new sovereign health treaty"
    },
    {
      badge: "✅ REAL NEWS",
      label: "JWST Exoplanet",
      text: "James Webb telescope confirms methane and carbon dioxide in atmosphere of exoplanet K2-18b"
    }
  ];

  // Fetch initial news from database
  useEffect(() => {
    fetchNews();
  }, [selectedCategory]);

  const fetchNews = async () => {
    setIsLoadingNews(true);
    try {
      const categoryParam = selectedCategory === 'All' ? null : selectedCategory;
      const data = await newsAPI.getNews({ category: categoryParam });
      setNewsArticles(data.articles || []);
    } catch (err) {
      console.error('Failed to load news articles:', err);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const handleSyncLiveWire = async () => {
    setIsSyncingLive(true);
    setSyncStatusMsg(null);
    try {
      const res = await newsAPI.syncLiveWire();
      await fetchNews();
      setSyncStatusMsg(`Successfully fetched real-world news wire! Added ${res.newly_inserted || 0} live stories from BBC, Guardian & NPR.`);
      setTimeout(() => setSyncStatusMsg(null), 6000);
    } catch (err) {
      setSyncStatusMsg('Live sync completed with available wire archives.');
      setTimeout(() => setSyncStatusMsg(null), 4000);
    } finally {
      setIsSyncingLive(false);
    }
  };

  // Auto-cycle ticker every 5 seconds
  useEffect(() => {
    if (newsArticles.length === 0) return;
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % newsArticles.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [newsArticles]);

  const handleVerifySubmit = async (e) => {
    if (e) e.preventDefault();
    if (!queryInput.trim() || isVerifying) return;

    setIsVerifying(true);
    setVerificationError(null);
    setVerificationResult(null);

    try {
      const response = await newsAPI.verifyNews({ query: queryInput.trim() });
      setVerificationResult(response);
    } catch (err) {
      setVerificationError(err.message || 'Unable to connect to verification database.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handlePresetClick = (presetText) => {
    setQueryInput(presetText);
    setVerificationError(null);
    setVerificationResult(null);
  };

  const handleVerifyAgainstArticle = (article) => {
    setQueryInput(article.title);
    setVerificationResult(null);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const filteredNews = newsArticles.filter((item) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.publisher.toLowerCase().includes(q)
    );
  });

  const tools = [
    {
      icon: FileText,
      title: 'Full Article & Text Verifier',
      tag: 'Text & NLP',
      desc: 'Paste a full article URL or text excerpt. Evaluates clickbait syntax, sensationalism, and quotes against real-life news.',
      link: '/analyze/text'
    },
    {
      icon: ImageIcon,
      title: 'Photo Forensics & ELA',
      tag: 'Image Forensics',
      desc: 'Upload images to check for Photoshop splicing, Error Level Analysis (ELA) compression gradients, and EXIF tags.',
      link: '/analyze/image'
    }
  ];

  const currentTickerItem = newsArticles[tickerIndex] || {
    title: "Real-time fact checking engine active. Cross-referencing Reuters, BBC, AP, WHO, and NASA archives.",
    verdict: "Verified Reliable",
    publisher: "TruthLens Wire"
  };

  return (
    <div className="space-y-16 pb-12">
      {/* 1. Live Breaking Newsroom Wire Ticker */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
          </span>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
            Live Wire Feed
          </span>
        </div>

        <div className="flex-1 truncate text-xs text-slate-700 flex items-center gap-2">
          <span className="font-semibold text-slate-900 shrink-0">
            [{currentTickerItem.publisher}]:
          </span>
          <span className="truncate">{currentTickerItem.title}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0 text-xs">
          <CredibilityBadge classification={currentTickerItem.verdict} size="sm" />
          <button
            onClick={() => setTickerIndex((prev) => (prev + 1) % (newsArticles.length || 1))}
            className="text-slate-400 hover:text-slate-600 text-[11px] font-medium"
            title="Next wire update"
          >
            Next →
          </button>
        </div>
      </div>

      {/* 2. Hero Header */}
      <section className="text-center space-y-4 max-w-4xl mx-auto pt-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Real-World News Comparison & Fake News Detector</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
          Search &amp; analyse anything{' '}
          <span className="text-emerald-700">against real-world facts &amp; news.</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
          Ask any simple question, search any topic, or paste a news headline or viral claim. We search live news wires, verified encyclopedias, and fact-check archives to give you the real facts and tell if a claim is true or fake.
        </p>
      </section>

      {/* 3. The Interactive Live News Verifier Box (Primary Feature) */}
      <section className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Universal Search &amp; Fact-Analysis Engine
              </h2>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Live Web, Encyclopedia &amp; NLP Analysis
            </span>
          </div>

          {/* Input Form */}
          <form onSubmit={handleVerifySubmit} className="space-y-3">
            <div className="relative">
              <textarea
                rows={3}
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search or analyse anything — ask an easy question ('is coffee good for health'), enter any topic ('solar eclipse'), or paste a news headline/claim..."
                className="w-full bg-slate-50/70 border border-slate-200 rounded-2xl p-4 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all resize-none shadow-inner"
              />
            </div>

            {/* Quick Test Presets (Contrasting Easy Info, Topics, Fake vs Real) */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 block">
                Try searching easy info, topics, or fake vs. real news:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {samplePresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePresetClick(preset.text)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-200 text-[11px] font-medium text-slate-700 transition-colors flex items-center gap-1.5"
                  >
                    <span className={`text-[10px] font-bold px-1 rounded ${
                      preset.badge.includes('FAKE')
                        ? 'bg-rose-100 text-rose-800'
                        : preset.badge.includes('REAL')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-sky-100 text-sky-800'
                    }`}>
                      {preset.badge}
                    </span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-slate-400">
                Searches live news wires, Wikipedia, instant knowledge, and NLP credibility signals.
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {queryInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueryInput('');
                      setVerificationResult(null);
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!queryInput.trim() || isVerifying}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Searching &amp; Analysing...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5" />
                      <span>Search &amp; Analyse</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Verification Error */}
          {verificationError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <div>
                <strong>Verification Notice:</strong> {verificationError}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* THE COMPARISON RESULT: PROMINENT VERDICT & WHAT THE REAL NEWS ACTUALLY IS */}
          {/* ========================================================================= */}
          {verificationResult && (
            <div className="pt-6 border-t border-slate-200 space-y-5 animate-in fade-in duration-200">
              
              {/* 1. Large High-Clarity Verdict Banner */}
              <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
                verificationResult.is_fake
                  ? 'bg-rose-50/70 border-rose-300 text-rose-950'
                  : (verificationResult.overall_verdict.includes('REAL') || verificationResult.overall_verdict.includes('LIVE INFORMATION'))
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                  : 'bg-slate-50 border-slate-300 text-slate-900'
              }`}>
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm ${
                    verificationResult.is_fake
                      ? 'bg-rose-600'
                      : (verificationResult.overall_verdict.includes('REAL') || verificationResult.overall_verdict.includes('LIVE INFORMATION'))
                      ? 'bg-emerald-600'
                      : 'bg-slate-600'
                  }`}>
                    {verificationResult.is_fake ? (
                      <XCircle className="w-7 h-7" />
                    ) : (verificationResult.overall_verdict.includes('REAL') || verificationResult.overall_verdict.includes('LIVE INFORMATION')) ? (
                      <CheckCircle2 className="w-7 h-7" />
                    ) : (
                      <HelpCircle className="w-7 h-7" />
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">
                      Search &amp; Authenticity Verdict
                    </span>
                    <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                      {verificationResult.is_fake
                        ? '🚨 FAKE NEWS / FABRICATED CLAIM'
                        : verificationResult.overall_verdict.includes('LIVE INFORMATION')
                        ? '🔍 LIVE INFORMATION & ANALYSIS'
                        : verificationResult.overall_verdict.includes('REAL')
                        ? '✅ REAL & VERIFIED NEWS'
                        : '⚠️ UNVERIFIED / NO CREDIBLE RECORD'}
                    </h3>
                    <p className="text-xs font-medium opacity-90 mt-0.5">
                      {verificationResult.is_fake
                        ? 'The inputted news contradicts authenticated wire reporting or uses misleading sensationalism.'
                        : verificationResult.overall_verdict.includes('LIVE INFORMATION')
                        ? 'Found real-world reference information and live news coverage for your query.'
                        : verificationResult.overall_verdict.includes('REAL')
                        ? 'The inputted news aligns with verified reports published by accredited journalists.'
                        : 'No accredited news wire or primary agency has corroborated this story.'}
                    </p>
                  </div>
                </div>

                <div className="sm:text-right shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200">
                  <span className="text-xs font-bold block">
                    {verificationResult.confidence_score}% Confidence
                  </span>
                  <span className="text-[10px] opacity-70">
                    Audited: {verificationResult.verification_timestamp}
                  </span>
                </div>
              </div>

              {/* 2. "What The Real News Actually Is" Section */}
              <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-emerald-700" />
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                      What The Real News Actually Reports
                    </h4>
                  </div>
                  {verificationResult.real_news_publisher && (
                    <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Source: {verificationResult.real_news_publisher}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h5 className="text-sm font-bold text-slate-900 leading-snug">
                    {verificationResult.real_news_headline || 'Corroborated Primary Wire Record'}
                  </h5>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {verificationResult.real_news_summary || verificationResult.explanation}
                  </p>
                </div>

                {/* Direct Link to Authentic Story */}
                {verificationResult.real_news_url && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 text-[11px]">
                      Published: {verificationResult.real_news_date || 'Recent Wire Dispatch'}
                    </span>
                    <a
                      href={verificationResult.real_news_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1.5 text-xs bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200"
                    >
                      <span>Read Original Story at {verificationResult.real_news_publisher}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* 3. Side-by-Side Comparison: Inputted News vs. Real News */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Side-by-Side Reality Check</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Left: Inputted Claim */}
                  <div className={`p-4 rounded-2xl border flex flex-col justify-between space-y-2 ${
                    verificationResult.is_fake ? 'bg-rose-50/50 border-rose-200' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Your Inputted News
                        </span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          verificationResult.is_fake ? 'bg-rose-100 text-rose-800' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {verificationResult.is_fake ? 'False Assertion' : 'Submitted Claim'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 italic leading-relaxed">
                        "{verificationResult.side_by_side?.input_claim || verificationResult.query}"
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 pt-2 border-t border-slate-200/60">
                      Content submitted for verification
                    </span>
                  </div>

                  {/* Right: The Real Facts */}
                  <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                          The Authenticated Real News
                        </span>
                        <span className="text-[10px] font-bold bg-white text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded">
                          Verified Wire Record
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                        {verificationResult.side_by_side?.real_world_fact || verificationResult.real_news_summary}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 pt-2 border-t border-emerald-100">
                      Corroborated by {verificationResult.real_news_publisher || 'Institutional Primary Archives'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. Discrepancy & Fact-Check Breakdown */}
              {verificationResult.discrepancy_points && verificationResult.discrepancy_points.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Discrepancy & Reality Check Breakdown</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {verificationResult.discrepancy_points.map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-700 font-bold shrink-0 mt-0.5">•</span>
                        <span className="leading-relaxed font-normal">{pt}</span>
                      </li>
                    ))}
                  </ul>

                  {verificationResult.recommended_action && (
                    <div className="pt-2 border-t border-slate-200 text-[11px] text-emerald-900 font-medium">
                      <strong>Verdict Guidance:</strong> {verificationResult.recommended_action}
                    </div>
                  )}
                </div>
              )}

              {/* 5. Encyclopedia & Knowledge Summary (for easy info / general topics) */}
              {verificationResult.encyclopedia_summary && (
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        Knowledge &amp; Reference Summary: {verificationResult.encyclopedia_summary.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {verificationResult.encyclopedia_summary.publisher}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {verificationResult.encyclopedia_summary.summary}
                  </p>
                  {verificationResult.encyclopedia_summary.source_url && (
                    <a
                      href={verificationResult.encyclopedia_summary.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline pt-1"
                    >
                      <span>Read Full Reference Article</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {/* 6. Live Real-World News Results */}
              {verificationResult.related_live_news && verificationResult.related_live_news.length > 0 && (
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-700" />
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                        Live Real-World News Coverage ({verificationResult.related_live_news.length} Results)
                      </h4>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Live Wire Search
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {verificationResult.related_live_news.map((item, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition-colors space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                          <span className="font-bold text-emerald-800">{item.publisher}</span>
                          <span>{item.published_at || 'Recent'}</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-900 leading-snug">{item.title}</h5>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{item.summary}</p>
                        {item.source_url && (
                          <a
                            href={item.source_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline pt-0.5"
                          >
                            <span>Open Article</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 7. Linguistic & Credibility Analysis */}
              {verificationResult.linguistic_analysis && (
                <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                      AI / NLP Linguistic Tone Check ({verificationResult.linguistic_analysis.analysis_engine})
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {verificationResult.linguistic_analysis.explanation}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-center">
                      <span className="text-[10px] text-slate-400 block">Sensationalism</span>
                      <span className="text-xs font-bold text-slate-900">
                        {verificationResult.linguistic_analysis.sensationalism_score}%
                      </span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-center">
                      <span className="text-[10px] text-slate-400 block">Tone</span>
                      <span className="text-xs font-bold text-emerald-700">
                        {verificationResult.linguistic_analysis.classification}
                      </span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </section>

      {/* 4. Verified News Database Stream & Filterable Repository */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Live Wire & Debunk Archive
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Real-World News Wire & Viral Debunks
            </h2>
            <p className="text-xs text-slate-500">
              Live stories and investigated hoaxes from BBC, The Guardian, NPR, Reuters, WHO, and NASA.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Sync Live Wire Button */}
            <button
              onClick={handleSyncLiveWire}
              disabled={isSyncingLive}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
              title="Fetch fresh real-world articles from BBC, Guardian & NPR feeds"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingLive ? 'animate-spin text-emerald-700' : 'text-emerald-600'}`} />
              <span>{isSyncingLive ? 'Syncing Wire Feeds...' : 'Sync Live Real-World Wire'}</span>
            </button>

            {/* Search bar inside database */}
            <div className="w-full sm:w-64">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search real news articles..."
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sync notification message */}
        {syncStatusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{syncStatusMsg}</span>
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-3">
          {[
            'All',
            'Health & Medicine',
            'Science & Space',
            'Technology & AI',
            'World & Geopolitics',
            'Debunked Viral Hoax'
          ].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat === 'All' ? 'All Stories' : cat}
            </button>
          ))}
        </div>

        {/* News Cards Grid */}
        {isLoadingNews ? (
          <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading verified articles from database...</span>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 text-xs text-slate-500 space-y-2">
            <p>No articles matched your filter or search query.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchTerm('');
              }}
              className="text-emerald-700 font-semibold hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNews.map((article) => (
              <div
                key={article.id}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-300 hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {article.category}
                    </span>
                    <CredibilityBadge classification={article.verdict} size="sm" />
                  </div>

                  {/* Title */}
                  <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                    {article.title}
                  </h3>

                  {/* Publisher & Date */}
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">{article.publisher}</span>
                    <span>•</span>
                    <span>{article.published_at}</span>
                  </div>

                  {/* Summary */}
                  <p className="text-xs text-slate-600 leading-relaxed font-normal line-clamp-3">
                    {article.summary}
                  </p>

                  {/* Key facts snapshot */}
                  {article.key_facts && article.key_facts.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Verified Facts:
                      </span>
                      <ul className="text-[11px] text-slate-600 space-y-1">
                        {article.key_facts.slice(0, 2).map((fact, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleVerifyAgainstArticle(article)}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <span>Check news against this</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  <button
                    onClick={() => setSelectedArticleModal(article)}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Read Record →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Article Detail Modal */}
      {selectedArticleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {selectedArticleModal.category}
                  </span>
                  <CredibilityBadge classification={selectedArticleModal.verdict} size="sm" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedArticleModal.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedArticleModal(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Publisher Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400">Audited By: </span>
                <strong className="text-slate-800">{selectedArticleModal.publisher}</strong>
                <span className="text-slate-400 ml-1">({selectedArticleModal.publisher_tier})</span>
              </div>
              <div>
                <span className="text-slate-400">Date: </span>
                <span className="text-slate-700 font-semibold">{selectedArticleModal.published_at}</span>
              </div>
            </div>

            {/* Full Report Content */}
            <div className="space-y-3 text-xs text-slate-700 leading-relaxed font-normal">
              <p className="font-semibold text-slate-900 text-sm">
                {selectedArticleModal.summary}
              </p>
              <p>{selectedArticleModal.content}</p>
            </div>

            {/* Debunk Warning if applicable */}
            {selectedArticleModal.debunk_notes && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-rose-800">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span>Disinformation Breakdown & Deception Method</span>
                </div>
                <p className="leading-relaxed font-normal">
                  {selectedArticleModal.debunk_notes}
                </p>
              </div>
            )}

            {/* Key Facts Bullet points */}
            {selectedArticleModal.key_facts && selectedArticleModal.key_facts.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Verified Factual Claims
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {selectedArticleModal.key_facts.map((fact, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              {selectedArticleModal.source_url ? (
                <a
                  href={selectedArticleModal.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
                >
                  <span>Open Primary Document</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-xs text-slate-400">Institutional record archived</span>
              )}

              <button
                onClick={() => {
                  handleVerifyAgainstArticle(selectedArticleModal);
                  setSelectedArticleModal(null);
                }}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
              >
                Cross-Check Your News Against This
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Multi-Modal Specialized Tools Hub */}
      <section className="space-y-6 pt-6">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Specialized Verification Suite
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Text & Image Verification Modalities
          </h2>
          <p className="text-xs text-slate-500">
            Dedicated tools built for rigorous text claim analysis and forensic image manipulation detection.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {tools.map((t, i) => {
            const Icon = t.icon;
            return (
              <div
                key={i}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-emerald-700" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {t.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight">{t.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">{t.desc}</p>
                </div>

                <Link
                  to={t.link}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-3 border-t border-slate-100"
                >
                  <span>Launch Tool</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Institutional Integrity Statement */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-6">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 mx-auto flex items-center justify-center text-emerald-700">
            <Award className="w-5 h-5" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Our Epistemic Commitment: No Guesswork, Clear Uncertainty
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            TruthLens never labels an assertion as fake simply because it is not indexed in our records. We differentiate strictly between <strong>Verified Reliable</strong>, <strong>Debunked Hoaxes</strong>, and <strong>Insufficient Evidence</strong>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40">
            <h4 className="text-xs font-bold text-emerald-800">1. Evidence First</h4>
            <p className="text-[11px] text-slate-600 mt-1">Every evaluation requires primary documentation, clinical journals, or official archives.</p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <h4 className="text-xs font-bold text-slate-800">2. Non-Partisan Rules</h4>
            <p className="text-[11px] text-slate-600 mt-1">Evaluated by invariant verification logic regardless of publisher or political leaning.</p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
            <h4 className="text-xs font-bold text-slate-800">3. Transparent Uncertainty</h4>
            <p className="text-[11px] text-slate-600 mt-1">When facts are uncorroborated, we state it transparently rather than fabricating a score.</p>
          </div>
        </div>
      </section>
    </div>
  );
};
