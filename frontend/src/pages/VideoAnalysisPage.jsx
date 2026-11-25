import React, { useState, useEffect, useRef } from 'react';
import { Video, Upload, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { analysisAPI, historyAPI } from '../services/api';
import { ResultCard } from '../components/ResultCard';

export const VideoAnalysisPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [taskId, setTaskId] = useState(null);
  const [taskStatus, setTaskStatus] = useState(null);
  const [result, setResult] = useState(null);
  const pollTimerRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      processVideoFile(file);
    }
  };

  const processVideoFile = (file) => {
    const validExts = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska', 'video/x-m4v'];
    if (!validExts.includes(file.type) && !file.name.match(/\.(mp4|mov|webm|mkv|m4v)$/i)) {
      setError('Unsupported video format. Please upload MP4, MOV, or WebM.');
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      setError('Video file exceeds the 100 MB maximum threshold.');
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
    setResult(null);
    setTaskId(null);
    setTaskStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a video file.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const task = await analysisAPI.analyzeVideo(formData);
      setTaskId(task.task_id);
      setTaskStatus(task);
    } catch (err) {
      setError(err.message || 'Failed to upload video for processing.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!taskId) return;

    pollTimerRef.current = setInterval(async () => {
      try {
        const statusData = await analysisAPI.getVideoStatus(taskId);
        setTaskStatus(statusData);

        if (statusData.status === 'COMPLETED') {
          clearInterval(pollTimerRef.current);
          setLoading(false);
          if (statusData.result_id) {
            const finalReport = await historyAPI.getById(statusData.result_id);
            setResult(finalReport);
          }
        } else if (statusData.status === 'FAILED') {
          clearInterval(pollTimerRef.current);
          setLoading(false);
          setError(statusData.error_message || 'Video analysis failed in background worker.');
        }
      } catch (err) {
        clearInterval(pollTimerRef.current);
        setLoading(false);
        setError('Error polling video worker status.');
      }
    }, 1500);

    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, [taskId]);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          <Video className="w-3.5 h-3.5 text-emerald-600" />
          <span>Timeline & Keyframe Forensics</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Video Keyframe & Deepfake Inspector</h1>
        <p className="text-xs text-slate-500">
          Asynchronously extracts keyframes with OpenCV, evaluates temporal frame sharpness continuity, and checks for synthetic or spliced sequences.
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
        <div className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
          previewUrl ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50'
        }`}>
          {previewUrl ? (
            <div className="space-y-4">
              <div className="max-h-72 w-full flex items-center justify-center overflow-hidden rounded-xl bg-slate-100 p-2">
                <video
                  src={previewUrl}
                  controls
                  className="max-h-64 max-w-full rounded-lg shadow-sm"
                />
              </div>
              <div className="flex items-center justify-center gap-3">
                <span className="text-xs text-slate-700 font-mono font-medium">
                  {selectedFile?.name} ({(selectedFile?.size / 1024 / 1024).toFixed(2)} MB)
                </span>
                <label className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer">
                  Replace Video
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm"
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
                  Drag and drop a video file here, or{' '}
                  <label className="text-emerald-700 hover:underline cursor-pointer font-bold">
                    browse from device
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </p>
                <p className="text-xs text-slate-400 mt-1">Supported: MP4, MOV, WebM (Up to 100 MB)</p>
              </div>
            </div>
          )}
        </div>

        {/* Processing Progress Bar */}
        {loading && taskStatus && (
          <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-emerald-900 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                {taskStatus.current_step || 'Processing video streams...'}
              </span>
              <span className="font-mono font-bold text-emerald-800">{Math.round(taskStatus.progress || 0)}%</span>
            </div>
            <div className="w-full bg-emerald-200/60 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-500 rounded-full"
                style={{ width: `${taskStatus.progress || 10}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 italic">
              Keyframes are extracted at distributed timeline intervals for forensic sharpness checks.
            </p>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={loading || !selectedFile}
            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Extracting Video Frames...</span>
              </>
            ) : (
              <>
                <Video className="w-4 h-4" />
                <span>Analyze Video Keyframes</span>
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
            <span>Video Verification Complete</span>
          </div>
          <ResultCard result={result} onReset={() => { setResult(null); setSelectedFile(null); setPreviewUrl(null); }} />
        </div>
      )}
    </div>
  );
};
