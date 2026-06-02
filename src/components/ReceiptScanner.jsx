import { useState, useCallback, useRef } from 'react';
import { scanReceipt } from '../utils/receiptApi';

const API_KEY_STORAGE = 'billsplit_anthropic_key';
const IS_DEV = import.meta.env.DEV;

export default function ReceiptScanner({ onScan, onClose }) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '');
  const [showKey, setShowKey] = useState(false);
  const [image, setImage] = useState(null); // { base64, mimeType, url }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, WEBP, etc.).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setImage({ base64: dataUrl.split(',')[1], mimeType: file.type, url: dataUrl });
      setError('');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  async function handleScan() {
    if (IS_DEV && !apiKey.trim()) { setError('Please enter your Anthropic API key.'); return; }
    if (!image) { setError('Please upload a receipt image first.'); return; }

    if (IS_DEV) localStorage.setItem(API_KEY_STORAGE, apiKey.trim());
    setLoading(true);
    setError('');

    try {
      const result = await scanReceipt(image.base64, image.mimeType, apiKey.trim() || null);
      onScan(result);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const canScan = image && (!IS_DEV || apiKey.trim());

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Scan Receipt</h2>
            <p className="text-sm text-gray-500 mt-0.5">Claude will extract all items, tax, and tip automatically</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 space-y-4">

          {/* API key input — dev only */}
          {IS_DEV && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Anthropic API Key
                <span className="ml-1.5 text-xs font-normal text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">local dev only</span>
              </label>
              <div className="flex gap-2">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="sk-ant-..."
                  className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent"
                />
                <button
                  onClick={() => setShowKey(v => !v)}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-gray-500 hover:text-gray-700 text-sm transition-colors"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Saved in your browser. Not needed after deploying to Vercel.</p>
            </div>
          )}

          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !loading && fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
              loading ? 'cursor-default opacity-60' : 'cursor-pointer'
            } ${
              dragging
                ? 'border-indigo-400 bg-indigo-50'
                : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
            }`}
          >
            {image ? (
              <img
                src={image.url}
                alt="Receipt preview"
                className="max-h-52 mx-auto rounded-lg object-contain"
              />
            ) : (
              <div className="space-y-2">
                <svg className="w-10 h-10 text-gray-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-500">
                  Drag & drop or <span className="text-indigo-600 font-medium">browse files</span>
                </p>
                <p className="text-xs text-gray-400">JPG, PNG, WEBP supported</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => handleFile(e.target.files[0])}
            />
          </div>

          {image && !loading && (
            <button
              onClick={() => setImage(null)}
              className="text-sm text-gray-400 hover:text-red-500 transition-colors"
            >
              Remove image
            </button>
          )}

          {error && (
            <div className="text-sm text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">
              {error}
            </div>
          )}

          <button
            onClick={handleScan}
            disabled={loading || !canScan}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Scanning with Claude...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Scan Receipt
              </>
            )}
          </button>

        </div>
      </div>
    </div>
  );
}
