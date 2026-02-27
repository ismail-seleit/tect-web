import React, { useRef, useState, KeyboardEvent } from 'react';
import Button from './Button';


interface ChatInputProps {
  onSend: (content: string, type: 'text' | 'image', options?: { useStyleExtraction?: boolean }) => void;
  placeholder?: string;
  disabled?: boolean;
  showStyleToggle?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSend, placeholder = "Type your vision...", disabled, showStyleToggle }) => {
  const [text, setText] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [extractStyleOnly, setExtractStyleOnly] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSendText = () => {
    if (text.trim() && !disabled) {
      onSend(text.trim(), 'text');
      setText("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/') && !disabled) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onSend(reader.result as string, 'image', { useStyleExtraction: extractStyleOnly });
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  // Drag & Drop Handlers
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div
      className="w-full bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800 p-4 md:p-6 sticky bottom-0 z-50"
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Drop Overlay */}
      {isDragOver && (
        <div className="absolute inset-0 bg-zinc-900/95 z-50 flex items-center justify-center border-t border-indigo-500/50">
          <div className="text-indigo-400 font-display text-lg tracking-wider animate-pulse flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            DROP STYLE REFERENCE
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto flex flex-col gap-3">
        {/* Style Extraction Toggle */}
        {showStyleToggle && (
          <div className="flex items-center justify-end gap-2 mb-1">
            <label className="text-[10px] items-center flex gap-2 font-mono uppercase tracking-wider text-zinc-400 cursor-pointer select-none hover:text-zinc-300 transition-colors">
              Extract Style Description Only (Don't Send Image)
              <div
                className={`w-8 h-4 rounded-full p-0.5 transition-colors duration-200 ease-in-out ${extractStyleOnly ? 'bg-indigo-500' : 'bg-zinc-700'}`}
                onClick={() => setExtractStyleOnly(!extractStyleOnly)}
              >
                <div className={`aspect-square h-full bg-white rounded-full shadow-sm transform transition-transform duration-200 ${extractStyleOnly ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            </label>
          </div>
        )}

        <div className="flex items-end gap-3 relative w-full">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Upload Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="p-3.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-sm border border-transparent hover:border-zinc-700 transition-all disabled:opacity-30 self-stretch"
            title="Upload Reference"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </button>

          {/* Text Area */}
          <div className="flex-1 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 focus-within:border-zinc-500 rounded-sm flex items-center transition-colors">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className="w-full bg-transparent text-zinc-100 placeholder-zinc-600 p-3.5 max-h-32 focus:outline-none resize-none font-sans text-sm leading-relaxed"
              style={{ minHeight: '52px' }}
            />
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSendText}
            disabled={!text.trim() || disabled}
            className="h-[52px] w-[52px] !p-0 rounded-sm flex-shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 ml-0.5">
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;