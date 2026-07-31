import React, { useState } from 'react';
import { X, Upload, Image, Sparkles, HelpCircle } from 'lucide-react';

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageAttached: (imageSrc: string, customQuestion: string) => void;
}

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({
  isOpen,
  onClose,
  onImageAttached
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [customQuestion, setCustomQuestion] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    setCustomQuestion('');
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleConfirmImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (previewUrl && selectedFile) {
      const questionText = customQuestion.trim() || `Find v1, v2, v3 and I1, I2, I3 for the given circuit (${selectedFile.name})`;
      onImageAttached(previewUrl, questionText);
      handleClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="glass-panel border border-slate-700/80 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center space-x-2">
            <Image className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-lg text-white">Attach Diagram & Type Your Question</h3>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleConfirmImage} className="p-5 space-y-4">
          
          {!previewUrl ? (
            <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl cursor-pointer bg-slate-900/40 transition group">
              <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition">
                <Upload className="w-6 h-6" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-300">
                Click or Drag & Drop Circuit Diagram, Graph, or Note
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Upload image (PNG, JPG, WEBP)
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <div className="space-y-4">
              
              {/* Image Preview */}
              <div className="relative h-48 rounded-xl overflow-hidden border border-slate-700 bg-slate-950 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Uploaded diagram"
                  className="max-h-full max-w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setSelectedFile(null);
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-red-600 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Student Question Input Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
                  <span>What specific question do you want to ask about this image?</span>
                </label>
                <input
                  type="text"
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="e.g. Find total current I_total or Find equivalent resistance R_eq"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Submit Action Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 font-bold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 transition flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Send Image & Question to Socratic Tutor</span>
              </button>

            </div>
          )}

        </form>

      </div>
    </div>
  );
};
