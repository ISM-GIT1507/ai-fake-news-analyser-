import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, Mail, Lock, AlertCircle, Loader2, 
  Sparkles, Quote, ArrowLeft, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login('guest@fakenewsanalyzer.local', 'guest123456');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-6 px-4">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Column: Human Editorial Showcase */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-8 pr-4">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Independent Fact Verification Network</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Know what's true before you share.
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              TruthLens cross-references breaking news, viral claims, photographs, and video clips against thousands of primary records, accredited journalism archives, and scientific bodies.
            </p>
          </div>

          {/* Testimonial Quote Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4 relative">
            <Quote className="w-8 h-8 text-emerald-600 opacity-20 absolute top-4 right-4" />
            <p className="text-xs text-slate-700 leading-relaxed italic">
              "In an ocean of AI-generated articles and sensational headline clickbait, TruthLens has become our essential first pass to catch viral falsehoods before they spread."
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
              <div className="w-9 h-9 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center font-bold text-xs text-emerald-800">
                DR
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 leading-tight">Dana Rivera</h4>
                <p className="text-[11px] text-slate-500">Senior Media Investigator, NewsLens Project</p>
              </div>
            </div>
          </div>

          {/* Live Platform Stats */}
          <div className="grid grid-cols-3 gap-4 pt-1">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm text-center">
              <span className="block text-xl font-mono font-extrabold text-emerald-700">99.4%</span>
              <span className="text-[10px] text-slate-500 font-medium">Source Accuracy</span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm text-center">
              <span className="block text-xl font-mono font-extrabold text-emerald-700">50K+</span>
              <span className="text-[10px] text-slate-500 font-medium">Verified Stories</span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-sm text-center">
              <span className="block text-xl font-mono font-extrabold text-emerald-700">0%</span>
              <span className="text-[10px] text-slate-500 font-medium">Political Bias</span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean White & Light Green Sign-In Form */}
        <div className="lg:col-span-6 max-w-md w-full mx-auto">
          <div className="mb-3">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Public Newsfeed & Fact-Checker</span>
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-md space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 mx-auto flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign in to TruthLens</h2>
              <p className="text-xs text-slate-500">Access your personal fact checks, saved audits, and media history</p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Quick Demo Access Button */}
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Explore as Guest Analyst (No signup required)</span>
            </button>

            <div className="relative flex items-center justify-center my-2">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[10px] uppercase tracking-wider text-slate-400 font-bold absolute">
                or enter email
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-700">Password</label>
                  <button type="button" onClick={() => alert("For this demonstration, use the 'Explore as Guest Analyst' button or reset via your profile.")} className="text-[11px] text-emerald-700 hover:underline">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-100 space-y-3">
              <Link
                to="/"
                className="w-full py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-emerald-800 text-xs font-bold text-center flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Browse News Wire Without Signing In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <p className="text-xs text-slate-600">
                New to TruthLens?{' '}
                <Link to="/register" className="text-emerald-700 hover:underline font-semibold">
                  Create a free account
                </Link>
              </p>
              <p className="text-[11px] text-slate-400">
                By continuing, you agree to our Editorial Principles & Terms.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
