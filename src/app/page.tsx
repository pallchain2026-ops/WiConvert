'use client';

import { useState, useRef } from 'react';
import { processImage } from './action';

export default function ImageToolPage() {
  const [mode, setMode] = useState<'convert' | 'compress'>('convert');
  const [loading, setLoading] = useState(false);
  const [format, setFormat] = useState('webp');
  const [quality, setQuality] = useState(85);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [result, setResult] = useState<{ dataUrl: string; filename: string } | null>(null);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/avif', 'image/svg+xml'];
    if (!validTypes.includes(file.type) && !file.name.endsWith('.svg')) {
      setError('Please upload a valid image file (PNG, JPG, JPEG, WebP, AVIF, SVG).');
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setResult(null);
    setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  // Drag and Drop Event Handlers
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select an image file first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('mode', mode);
    formData.append('format', format);
    formData.append('quality', quality.toString());

    const response = await processImage(formData);

    if (response.error) {
      setError(response.error);
    } else if (response.dataUrl && response.filename) {
      setResult({ dataUrl: response.dataUrl, filename: response.filename });
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900 font-sans flex flex-col relative overflow-hidden">
      
      {/* Background warm glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[250px] bg-gradient-to-tr from-amber-400/10 to-yellow-300/5 blur-[120px] pointer-events-none rounded-full" />

      {/* Header */}
      <header className="w-full border-b border-neutral-200/80 py-4 px-6 md:px-12 flex items-center justify-between bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
        
          <span className="font-extrabold tracking-tight text-lg text-neutral-900">
            Wi<span className="text-amber-500">Convert</span>
          </span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs text-neutral-600 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Engine Active
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-xl">
          
          {/* Title Area */}
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 mb-2">
              {result ? 'Ready For Delivery' : (mode === 'convert' ? 'Image Format Converter' : 'Image Compression Suite')}
            </h1>
            <p className="text-sm text-neutral-500 max-w-md mx-auto">
              {result 
                ? 'Your file has been processed successfully.'
                : 'Drag and drop any image or SVG asset below to instantly optimize it.'}
            </p>
          </div>

          {/* Card Container */}
          <div className="bg-white border border-neutral-200/80 rounded-3xl p-6 md:p-8 shadow-xl shadow-neutral-200/50 relative overflow-hidden">
            
            {/* Tabs */}
            {!result && (
              <div className="flex p-1 bg-neutral-100 rounded-2xl mb-6">
                <button
                  type="button"
                  onClick={() => setMode('convert')}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
                    mode === 'convert' 
                      ? 'bg-white text-neutral-900 shadow-sm' 
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  Convert Format
                </button>
                <button
                  type="button"
                  onClick={() => setMode('compress')}
                  className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
                    mode === 'compress' 
                      ? 'bg-white text-neutral-900 shadow-sm' 
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  Compress Image
                </button>
              </div>
            )}

            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 bg-white/90 backdrop-blur-md z-20 flex flex-col items-center justify-center p-6 text-center animate-fade-in space-y-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-2xl bg-amber-400/20 animate-ping" />
                  <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-400 flex items-center justify-center text-neutral-950 shadow-lg shadow-amber-500/30">
                    <svg className="animate-spin w-8 h-8 text-neutral-950" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="text-base font-bold text-neutral-900">
                    {mode === 'convert' ? 'Converting Asset...' : 'Compressing Asset...'}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1">Applying optimized vector and raster transformations</p>
                </div>
              </div>
            )}

            {result ? (
              /* Success & Download View */
              <div className="text-center space-y-6 py-4 animate-fade-in">
                <div className="w-20 h-20 bg-amber-50 border border-amber-200 text-amber-500 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                  <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-neutral-900 mb-1">{result.filename}</h3>
                  <p className="text-xs text-neutral-400 uppercase tracking-widest">
                    Mode: <span className="text-amber-600 font-semibold">{mode.toUpperCase()}</span> • Quality: {quality}%
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <a 
                    href={result.dataUrl} 
                    download={result.filename}
                    className="block w-full py-4 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-neutral-950 font-bold text-sm rounded-2xl transition shadow-lg shadow-amber-500/20 text-center active:scale-[0.98]"
                  >
                    Download File
                  </a>
                  
                  <button 
                    onClick={handleReset}
                    className="block w-full py-3.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-200 text-sm font-semibold rounded-2xl transition text-center cursor-pointer"
                  >
                    Process Another Image
                  </button>
                </div>
              </div>
            ) : (
              /* Form with Drag & Drop Zone */
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div>
                  <label className="block text-xs font-semibold tracking-wider text-neutral-500 uppercase mb-2">
                    Source File
                  </label>
                  
                  {previewUrl ? (
                    <div className="relative border border-neutral-200 rounded-2xl p-4 bg-neutral-50 flex flex-col items-center gap-4 text-center">
                      <div className="relative w-full h-52 rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 flex items-center justify-center">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                      </div>
                      <div className="w-full flex items-center justify-between px-2">
                        <p className="text-sm font-medium text-neutral-800 truncate max-w-[260px]">
                          {selectedFile?.name}
                        </p>
                        <button
                          type="button"
                          onClick={handleReset}
                          className="text-xs text-amber-600 hover:underline font-semibold cursor-pointer"
                        >
                          Change image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex flex-col items-center justify-center w-full h-56 px-6 border-2 border-dashed rounded-2xl cursor-pointer transition group ${
                        isDragging 
                          ? 'border-amber-500 bg-amber-50/50 scale-[0.99]' 
                          : 'border-neutral-300 hover:border-amber-400 hover:bg-amber-50/30'
                      }`}
                    >
                      <div className="flex flex-col items-center justify-center text-center">
                        <div className="w-12 h-12 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center text-neutral-500 group-hover:text-amber-500 group-hover:scale-110 transition mb-3">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4v16m8-8H4" />
                          </svg>
                        </div>
                        <p className="text-sm text-neutral-800 font-semibold mb-1">
                          {isDragging ? 'Drop your image here' : 'Click to upload or drag & drop'}
                        </p>
                        <p className="text-xs text-neutral-400">Supports PNG, JPG, WebP, AVIF, SVG</p>
                      </div>
                      <input 
                        ref={fileInputRef}
                        type="file" 
                        accept="image/png, image/jpeg, image/jpg, image/webp, image/avif, image/svg+xml" 
                        className="hidden" 
                        onChange={handleFileChange}
                      />
                    </div>
                  )}
                </div>

                {/* Target Format Switcher (Only visible in 'convert' mode) */}
         {/* Target Format Switcher */}
{mode === 'convert' && (
  <div>
    <label className="block text-xs font-semibold tracking-wider text-neutral-500 uppercase mb-2">
      Target Format
    </label>
    <div className="grid grid-cols-5 gap-2">
      {['webp', 'jpeg', 'avif', 'svg', 'ico'].map((fmt) => (
        <button
          type="button"
          key={fmt}
          onClick={() => setFormat(fmt)}
          className={`py-3 text-xs font-bold uppercase rounded-xl border transition cursor-pointer ${
            format === fmt 
              ? 'bg-neutral-900 text-white border-neutral-900 shadow-md shadow-neutral-900/10' 
              : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100'
          }`}
        >
          {fmt}
        </button>
      ))}
    </div>
  </div>
)}

                {/* Quality Slider */}
                <div>
                  <div className="flex justify-between text-xs font-semibold tracking-wider text-neutral-500 uppercase mb-2">
                    <span>Quality Level</span>
                    <span className="text-neutral-900 font-bold">{quality}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    value={quality} 
                    onChange={(e) => setQuality(Number(e.target.value))} 
                    className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>

                {/* Submit Button */}
                <button 
                  type="submit" 
                  disabled={loading || !selectedFile}
                  className="w-full py-4 px-4 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-neutral-950 font-bold text-sm rounded-2xl transition shadow-lg shadow-amber-500/20 active:scale-[0.98] disabled:opacity-40 cursor-pointer"
                >
                  {mode === 'convert' ? 'Convert Asset' : 'Compress Asset'}
                </button>
              </form>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium text-center">
                {error}
              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}