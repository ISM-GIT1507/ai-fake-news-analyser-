import React, { useState } from 'react';
import { Image as ImageIcon, Upload, Loader2, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { analysisAPI } from '../services/api';
import { ResultCard } from '../components/ResultCard';

export const ImageAnalysisPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const processFile = (file) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Unsupported image format. Please upload JPEG, PNG, or WebP.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('File size exceeds the 15 MB threshold.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select an image file to analyze.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);
    if (context.trim()) {
      formData.append('context', context.trim());
    }

    try {
      const data = await analysisAPI.analyzeImage(formData);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Image forensic analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Image Forensics & Provenance</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Photo Authenticity & ELA Inspector</h1>
        <p className="text-xs text-slate-500">
          Inspect photographs for digital manipulation, localized JPEG re-compression discrepancies (ELA), camera EXIF headers, and generative AI tags.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Upload Box */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm space-y-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
            previewUrl
              ? 'border-emerald-300 bg-emerald-50/20'
              : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50'
          }`}
        >
          {previewUrl ? (
            <div className="space-y-4">
              <div className="max-h-72 w-full flex items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-2">
                <img
                  src={previewUrl}
                  alt="Upload Preview"
                  className="max-h-64 max-w-full object-contain rounded-lg shadow-sm"
                />
              </div>
              <div className="flex items-center justify-center gap-3">
                <span className="text-xs text-slate-700 font-mono font-medium">
                  {selectedFile?.name} ({(selectedFile?.size / 1024 / 1024).toFixed(2)} MB)
                </span>
                <label className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">
                  Replace Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-4 py-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 mx-auto flex items-center justify-center text-emerald-700">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Drag and drop a photo here, or{' '}
                  <label className="text-emerald-700 hover:underline cursor-pointer font-bold">
                    browse from device
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </p>
                <p className="text-xs text-slate-400 mt-1">Supported: JPG, PNG, WebP (Up to 15 MB)</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Related Topic, Headline, or Keywords (Optional — finds the most relevant news &amp; articles for this photo)
          </label>
          <input
            type="text"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. solar eclipse over Texas, flooding in Mumbai, or paste the caption shared with this image..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading || !selectedFile}
            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running Error Level & Compression Analysis...</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-4 h-4" />
                <span>Analyze Photo Forensics</span>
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
            <span>Forensic Findings Complete</span>
          </div>
          <ResultCard result={result} onReset={() => { setResult(null); setSelectedFile(null); setPreviewUrl(null); }} />
        </div>
      )}
    </div>
  );
};
