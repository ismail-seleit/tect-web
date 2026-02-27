import React, { useRef, useState } from 'react';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  label?: string;
  subLabel?: string;
  compact?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  onImageSelected, 
  label = "UPLOAD GEOMETRY", 
  subLabel = "Drag & drop or click to browse",
  compact = false 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`
        relative group cursor-pointer transition-all duration-300
        border border-dashed rounded-sm overflow-hidden
        ${isDragging 
          ? 'border-white bg-zinc-900 scale-[1.01]' 
          : 'border-zinc-700 bg-black hover:border-zinc-500 hover:bg-zinc-900/50'}
        ${compact ? 'p-6' : 'p-12 aspect-[16/9] flex items-center justify-center'}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      <div className="flex flex-col items-center gap-4 text-center z-10">
        <div className={`
          border border-zinc-700 rounded-sm flex items-center justify-center transition-colors group-hover:border-zinc-500 group-hover:text-white
          ${compact ? 'w-10 h-10 text-zinc-500' : 'w-16 h-16 text-zinc-600'}
        `}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className={compact ? "w-5 h-5" : "w-8 h-8"}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </div>
        
        <div className="space-y-1">
          <p className="font-display font-medium tracking-wide text-zinc-300 uppercase text-sm">{label}</p>
          {!compact && <p className="text-zinc-500 text-xs font-light">{subLabel}</p>}
        </div>
      </div>

      {/* Grid Background Effect */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
        style={{
           backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
           backgroundSize: '20px 20px'
        }}
      ></div>
    </div>
  );
};

export default ImageUploader;