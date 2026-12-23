import React from 'react';
import { 
  ShieldCheck, AlertTriangle, ExternalLink, Info, CheckCircle2, 
  XCircle, HelpCircle, Layers, Cpu, Calendar, Image as ImageIcon,
  Globe, BookOpen
} from 'lucide-react';
import { CredibilityBadge } from './CredibilityBadge';

export const ResultCard = ({ result, onReset }) => {
  if (!result) return null;

  const {
    title,
    classification,
    confidence_score,
    sensationalism_score,
    explanation,
    claims = [],
    evidence_items = [],
    metadata = {},
    created_at
  } = result;

  const getConfidenceBarColor = (score) => {
    if (score >= 80) return 'bg-emerald-600';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getClaimBadge = (assessment) => {
    switch (assessment) {
      case 'Verified':
        return <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified</span>;
      case 'Disputed':
      case 'Misleading':
        return <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 font-semibold"><XCircle className="w-3.5 h-3.5 text-rose-600" /> Disputed</span>;
      default:
        return <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold"><HelpCircle className="w-3.5 h-3.5 text-amber-600" /> Unverified</span>;
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 space-y-8 border border-slate-200 shadow-sm">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <CredibilityBadge classification={classification} size="lg" />
            {created_at && (
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(created_at).toLocaleDateString()}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{title || 'Verification Report'}</h2>
        </div>

        {onReset && (
          <button
            onClick={onReset}
            className="self-start md:self-center px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            New Analysis
          </button>
        )}
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Confidence Score */}
        <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
            <span>Evidence Strength & Confidence</span>
            <span className="font-mono font-bold text-slate-900 text-sm">{confidence_score}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${getConfidenceBarColor(confidence_score)}`}
              style={{ width: `${Math.min(100, Math.max(5, confidence_score))}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Corroborated against primary institutional repositories and forensic signals.
          </p>
        </div>

        {/* Sensationalism Index */}
        {sensationalism_score !== undefined && sensationalism_score !== null && sensationalism_score > 0 && (
          <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-3">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
              <span>Sensationalism & Clickbait Index</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{sensationalism_score}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 transition-all duration-700"
                style={{ width: `${Math.min(100, Math.max(5, sensationalism_score))}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Detects emotional exaggeration, clickbait vocabulary, and punctuation cues.
            </p>
          </div>
        )}

        {/* Analysis Engine */}
        <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Cpu className="w-4 h-4 text-emerald-600" />
            <span>Inspection Engine</span>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            {metadata.engine || 'NLP & Primary Fact Retrieval'}
          </p>
          {metadata.is_demo && (
            <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Standard Deterministic Engine
            </span>
          )}
        </div>
      </div>

      {/* Detailed Human Explanation */}
      <div className="p-6 rounded-2xl bg-emerald-50/40 border border-emerald-100 space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-emerald-600" />
          Editorial Assessment & Explanation
        </h3>
        <p className="text-sm text-slate-700 leading-relaxed font-normal">
          {explanation}
        </p>
        {metadata.demo_notice && (
          <p className="text-[11px] text-slate-500 italic pt-2 border-t border-emerald-100">
            Note: {metadata.demo_notice}
          </p>
        )}
      </div>

      {/* Extracted Claims Section */}
      {claims && claims.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-400" />
            Extracted Factual Claims ({claims.length})
          </h3>
          <div className="space-y-2.5">
            {claims.map((claimObj, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors space-y-2"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-semibold text-slate-900 flex-1">
                    "{claimObj.claim}"
                  </p>
                  <div>{getClaimBadge(claimObj.assessment)}</div>
                </div>
                {claimObj.details && (
                  <p className="text-xs text-slate-600">{claimObj.details}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Evidence & Sources Section */}
      {evidence_items && evidence_items.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Authoritative Evidence & Citations ({evidence_items.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {evidence_items.map((ev, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-emerald-300 transition-all space-y-3 flex flex-col justify-between shadow-sm"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-800 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                      {ev.reliability_tier || 'Authoritative Source'}
                    </span>
                    {ev.stance && (
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        ev.stance === 'supporting'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : ev.stance === 'contradicting'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {ev.stance.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{ev.source_name}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {ev.evidence_summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                  <span>{ev.publication_date || 'Archived record'}</span>
                  {ev.source_url && (
                    <a
                      href={ev.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold"
                    >
                      Visit Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Media Forensics & Keyframes */}
      {metadata && (metadata.keyframes || metadata.ela_score !== undefined || metadata.exif) && (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            Forensic Metadata & Digital Artifacts
          </h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
            {metadata.format && (
              <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                <span className="text-slate-500 block text-[11px] mb-0.5">Format</span>
                <span className="font-mono font-bold text-slate-900">{metadata.format}</span>
              </div>
            )}
            {metadata.dimensions && (
              <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                <span className="text-slate-500 block text-[11px] mb-0.5">Dimensions</span>
                <span className="font-mono font-bold text-slate-900">{metadata.dimensions}</span>
              </div>
            )}
            {metadata.d_hash && (
              <div className="p-3 rounded-xl bg-white border border-slate-200/80 col-span-2">
                <span className="text-slate-500 block text-[11px] mb-0.5">Perceptual dHash</span>
                <span className="font-mono text-emerald-800 text-[11px] truncate block">{metadata.d_hash}</span>
              </div>
            )}
            {metadata.duration_seconds !== undefined && (
              <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                <span className="text-slate-500 block text-[11px] mb-0.5">Duration</span>
                <span className="font-mono font-bold text-slate-900">{metadata.duration_seconds}s</span>
              </div>
            )}
            {metadata.fps && (
              <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                <span className="text-slate-500 block text-[11px] mb-0.5">Frame Rate</span>
                <span className="font-mono font-bold text-slate-900">{metadata.fps} FPS</span>
              </div>
            )}
          </div>

          {/* Video Keyframes Gallery */}
          {metadata.keyframes && metadata.keyframes.length > 0 && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-slate-700">Sampled Video Keyframes:</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {metadata.keyframes.map((kf, i) => (
                  <div key={i} className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
                    <img 
                      src={kf.image_url} 
                      alt={`Keyframe at ${kf.timestamp_sec}s`} 
                      className="w-full h-24 object-cover" 
                    />
                    <div className="p-2 text-[10px] flex justify-between bg-white text-slate-600 border-t border-slate-100">
                      <span>{kf.timestamp_sec}s</span>
                      <span className="font-mono font-semibold text-emerald-700">Sharpness {kf.sharpness}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {metadata.limitations && (
            <p className="text-[11px] text-slate-500 italic pt-2">
              Forensic Note: {metadata.limitations}
            </p>
          )}
        </div>
      )}

      {/* Knowledge & Reference Summary */}
      {metadata && metadata.encyclopedia_summary && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-700" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Background Knowledge: {metadata.encyclopedia_summary.title}
              </h3>
            </div>
            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              {metadata.encyclopedia_summary.publisher}
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {metadata.encyclopedia_summary.summary}
          </p>
          {metadata.encyclopedia_summary.source_url && (
            <a
              href={metadata.encyclopedia_summary.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline pt-1"
            >
              <span>Read Full Reference Article</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      )}

      {/* Most Relevant & Related Real-World News & Articles */}
      {metadata && metadata.related_articles && metadata.related_articles.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-600" />
              Most Relevant &amp; Related News &amp; Articles ({metadata.related_articles.length})
            </h3>
            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
              Live Relevance Ranked
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {metadata.related_articles.map((art, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/90 hover:border-emerald-300 transition-all space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                    <span className="font-bold text-emerald-800">{art.publisher}</span>
                    <span>{art.published_at || 'Recent'}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">{art.title}</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-3">{art.summary}</p>
                </div>
                {art.source_url && (
                  <div className="pt-2 border-t border-slate-200/60">
                    <a
                      href={art.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      <span>Read Full Article</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
