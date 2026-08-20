'use client';

import { useState } from 'react';
import { convertImage } from './actions';

export default function ImageConverterPage() {
  const [loading, setLoading] = useState(false);
  const [format, setFormat] = useState('webp');
  const [quality, setQuality] = useState(80);
  const [result, setResult] = useState<{ dataUrl: string; filename: string } | null>(null);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    const formElement = e.currentTarget;
    const formData = new FormData(formElement);
    formData.append('format', format);
    formData.append('quality', quality.toString());

    const response = await convertImage(formData);

    if (response.error) {
      setError(response.error);
    } else if (response.dataUrl && response.filename) {
      setResult({ dataUrl: response.dataUrl, filename: response.filename });
    }
    setLoading(false);
  }

  return (
    <main style={{ maxWidth: '480px', margin: '60px auto', fontFamily: 'sans-serif', padding: '24px', border: '1px solid #eaeaea', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Next.js Image Converter</h1>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Select Image (PNG, JPG):</label>
          <input 
            type="file" 
            name="image" 
            accept="image/png, image/jpeg, image/jpg" 
            required
            style={{ width: '100%' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Target Format:</label>
          <select 
            value={format} 
            onChange={(e) => setFormat(e.target.value)} 
            style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
          >
            <option value="webp">WebP</option>
            <option value="jpeg">JPEG</option>
            <option value="avif">AVIF</option>
            <option value="png">PNG</option>
          </select>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '6px', fontWeight: 500 }}>Quality ({quality}%):</label>
          <input 
            type="range" 
            min="10" 
            max="100" 
            value={quality} 
            onChange={(e) => setQuality(Number(e.target.value))} 
            style={{ width: '100%' }}
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          style={{ width: '100%', padding: '12px', background: '#000', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
        >
          {loading ? 'Converting...' : 'Convert Image'}
        </button>
      </form>

      {error && <p style={{ color: '#e00', marginTop: '16px' }}>{error}</p>}

      {result && (
        <div style={{ marginTop: '24px', textAlign: 'center', background: '#f9f9f9', padding: '16px', borderRadius: '8px' }}>
          <p style={{ color: '#10b981', fontWeight: 500, marginBottom: '12px' }}>Conversion Successful!</p>
          <a 
            href={result.dataUrl} 
            download={result.filename}
            style={{ display: 'inline-block', padding: '10px 20px', background: '#0070f3', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontWeight: 500 }}
          >
            Download {result.filename}
          </a>
        </div>
      )}
    </main>
  );
}