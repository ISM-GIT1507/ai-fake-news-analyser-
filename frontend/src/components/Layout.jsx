import React from 'react';
import { Navbar } from './Navbar';
import { ShieldCheck, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-slate-800">
      {/* Main Top Navbar */}
      <Navbar />

      {/* Primary Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Clean White & Soft Green Footer */}
      <footer className="bg-white border-t border-slate-200/80 pt-12 pb-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Col */}
            <div className="space-y-3 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm font-bold tracking-tight text-slate-900">TruthLens</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Independent media verification and fact-checking intelligence. Grounded in primary sources, peer-reviewed evidence, and open journalistic transparency.
              </p>
            </div>

            {/* Quick Tools */}
            <div className="space-y-2.5 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">Verification Tools</h4>
              <ul className="space-y-1.5 text-slate-600">
                <li><Link to="/analyze/text" className="hover:text-emerald-700 transition-colors">Article & Text Verifier</Link></li>
                <li><Link to="/analyze/image" className="hover:text-emerald-700 transition-colors">Photo Forensics & ELA</Link></li>
              </ul>
            </div>

            {/* Editorial & Standards */}
            <div className="space-y-2.5 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">Editorial Standards</h4>
              <ul className="space-y-1.5 text-slate-600">
                <li><span className="hover:text-emerald-700 transition-colors cursor-pointer">Sourcing Methodology</span></li>
                <li><span className="hover:text-emerald-700 transition-colors cursor-pointer">Non-Partisan Commitment</span></li>
                <li><span className="hover:text-emerald-700 transition-colors cursor-pointer">Corrections Policy</span></li>
                <li><span className="hover:text-emerald-700 transition-colors cursor-pointer">Authoritative Data Sources</span></li>
              </ul>
            </div>

            {/* Developer & Platform */}
            <div className="space-y-2.5 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">API & Platform</h4>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <a href="/docs" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-emerald-700 font-semibold hover:underline">
                    FastAPI Swagger API <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© 2026 TruthLens Project. Built for public verification and educational literacy.</p>
            <div className="flex items-center gap-4">
              <span className="hover:text-slate-700 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-700 cursor-pointer">Terms of Service</span>
              <span className="hover:text-slate-700 cursor-pointer">API Status</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
