import React, { useEffect, useRef, useState } from 'react';
import { Message, ArchitecturalDirection, AppState } from '../types';
import Button from './Button';

interface ChatInterfaceProps {
  messages: Message[];
  onOptionSelect: (option: ArchitecturalDirection) => void;
  onStyleImageUpload: (base64: string) => void;
  onRestart: () => void;
  onRefineClick: () => void;
  showRefineButton: boolean;
}

const PromptDisplay: React.FC<{ content: string; onRestart: () => void }> = ({ content, onRestart }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tect-brief-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Advanced styling parser for the prompt text
  const renderStyledText = (text: string) => {
    // Regex splits text by:
    // 1. Hex Codes (e.g., #FFFFFF)
    // 2. "Image 1" (Case insensitive)
    // 3. "Image 2" (Case insensitive)
    const regex = /((?:#[0-9A-Fa-f]{6}\b)|(?:Image\s+1)|(?:Image\s+2))/gi;
    const parts = text.split(regex);

    return parts.map((part, index) => {
        // MATCH: Hex Code
        if (/^#[0-9A-Fa-f]{6}$/i.test(part)) {
            return (
                <span key={index} className="inline-flex items-center gap-2 align-middle mx-1 select-all group/hex">
                    <span 
                        className="w-12 h-4 rounded-sm inline-block shadow-sm ring-0" 
                        style={{ backgroundColor: part }}
                    ></span>
                    <span className="font-mono text-zinc-400 group-hover/hex:text-zinc-100 transition-colors font-medium">{part}</span>
                </span>
            );
        }
        
        // MATCH: Image 1 (Geometry/Structure - Emerald)
        if (/Image\s+1/i.test(part)) {
            return (
                <span key={index} className="text-emerald-400 font-medium border-b border-emerald-500/30 pb-[1px]">
                    {part}
                </span>
            );
        }

        // MATCH: Image 2 (Style/Atmosphere - Indigo)
        if (/Image\s+2/i.test(part)) {
            return (
                <span key={index} className="text-indigo-400 font-medium border-b border-indigo-500/30 pb-[1px]">
                    {part}
                </span>
            );
        }

        return part;
    });
  };

  return (
    <div className="mt-6 w-full max-w-2xl animate-fade-in">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-display">Generated Brief</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-display">Gemini 3 Flash</span>
      </div>
      <div className="p-6 bg-black border border-zinc-800 rounded-sm relative group transition-colors duration-500 hover:border-zinc-700">
        
        {/* Actions Toolbar */}
        <div className="absolute top-4 right-4 z-10 flex gap-2 transition-opacity duration-300 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
            {/* Download Button */}
            <Button
                variant="outline"
                onClick={handleDownload}
                className="text-[10px] h-8 px-3 tracking-widest uppercase bg-black border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500"
                title="Download as .txt"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 12.75l-3-3m0 0l3-3m-3 3h7.5" transform="rotate(-90 12 12)" />
                </svg>
            </Button>

            {/* Copy Button */}
            <Button
                variant="outline"
                onClick={handleCopy}
                disabled={copied}
                className={`
                text-[10px] h-8 px-0 w-24 tracking-widest uppercase bg-black transition-all duration-300
                ${copied 
                    ? '!border-emerald-500 !text-emerald-500' 
                    : 'border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500'}
                `}
            >
                <div className="relative w-full h-full flex items-center justify-center">
                <span 
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-300 transform ${
                    copied ? 'opacity-0 scale-50' : 'opacity-100 scale-100'
                    }`}
                >
                    COPY
                </span>
                <span 
                    className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-all duration-300 transform ${
                    copied ? 'opacity-100 scale-100' : 'opacity-0 scale-150'
                    }`}
                >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    COPIED
                </span>
                </div>
            </Button>
        </div>

        <pre className="whitespace-pre-wrap font-mono text-xs md:text-sm text-zinc-300 leading-relaxed border-l-2 border-zinc-800 pl-4 selection:bg-indigo-500/30">
          {renderStyledText(content)}
        </pre>
      </div>
      <div className="mt-8 flex justify-center">
        <Button onClick={onRestart} variant="ghost" className="text-xs uppercase tracking-widest text-zinc-500 hover:text-white">
          Start New Project
        </Button>
      </div>
    </div>
  );
};

const OptionItem: React.FC<{ 
  option: ArchitecturalDirection; 
  index: number; 
  onSelect: (option: ArchitecturalDirection) => void;
}> = ({ option, index, onSelect }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(option.title);
  const [editedDescription, setEditedDescription] = useState(option.description);

  // Reset state if option prop changes
  useEffect(() => {
    setEditedTitle(option.title);
    setEditedDescription(option.description);
  }, [option]);

  if (isEditing) {
    return (
      <div className="p-5 border border-zinc-600 bg-zinc-900 rounded-sm transition-all duration-300 animate-fade-in ring-1 ring-indigo-500/50">
        <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-display">Editing Direction {index + 1}</span>
            </div>
            <input
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="bg-zinc-950 border border-zinc-700 text-zinc-100 px-3 py-2 text-lg font-display font-medium focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 rounded-sm transition-all placeholder-zinc-600"
                placeholder="Style Title"
                autoFocus
            />
            <textarea
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                className="bg-zinc-950 border border-zinc-700 text-zinc-300 px-3 py-2 text-sm font-light focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 rounded-sm resize-none placeholder-zinc-600 leading-relaxed"
                rows={4}
                placeholder="Description..."
            />
            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-zinc-800">
                <button
                    onClick={() => {
                        setEditedTitle(option.title);
                        setEditedDescription(option.description);
                        setIsEditing(false);
                    }}
                    className="px-4 py-2 text-xs uppercase tracking-wider text-zinc-400 hover:text-white transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={() => onSelect({ ...option, title: editedTitle, description: editedDescription })}
                    className="px-4 py-2 bg-white text-black text-xs uppercase tracking-wider font-medium hover:bg-zinc-200 transition-colors rounded-sm flex items-center gap-2"
                >
                    <span>Generate with Changes</span>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                </button>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative text-left p-5 border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-900 hover:border-zinc-600 transition-all duration-300 rounded-sm overflow-hidden flex flex-col gap-2">
       {/* Selection Area - covers the card but leaves Edit button interactive */}
       <div 
         className="absolute inset-0 cursor-pointer z-0" 
         onClick={() => onSelect(option)}
         title="Click to generate prompt with this direction"
       ></div>

       {/* Header with Edit Button */}
       <div className="flex justify-between items-start relative z-10 pointer-events-none">
          <h4 className="font-display font-medium text-lg text-zinc-200 group-hover:text-white flex items-center gap-2 pr-12">
            <span className="w-1.5 h-1.5 bg-zinc-600 group-hover:bg-white rounded-full transition-colors flex-shrink-0"></span>
            {option.title}
          </h4>
          
          <div className="flex items-center gap-3 pointer-events-auto absolute top-0 right-0">
             <span className="text-xs font-display text-zinc-700 group-hover:text-zinc-500 transition-colors">0{index + 1}</span>
             <button
                onClick={(e) => {
                    e.stopPropagation();
                    setIsEditing(true);
                }}
                className="opacity-0 group-hover:opacity-100 transition-all duration-200 p-1.5 hover:bg-zinc-700 rounded-sm text-zinc-400 hover:text-white border border-transparent hover:border-zinc-600"
                title="Edit Suggestion"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
             </button>
          </div>
       </div>

       <p className="text-sm text-zinc-400 group-hover:text-zinc-300 pl-3.5 leading-relaxed font-light relative z-10 pointer-events-none line-clamp-3">
        {option.description}
       </p>
    </div>
  );
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  messages, 
  onOptionSelect,
  onStyleImageUpload,
  onRestart,
  onRefineClick,
  showRefineButton
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const renderContent = (msg: Message) => {
    switch (msg.type) {
      case 'image':
        let borderColor = 'border-zinc-800';
        let label = 'Input Source';
        let labelColor = 'text-white bg-black/50';
        
        // Dynamic Styling based on Category
        if (msg.imageCategory === 'geometry') {
            borderColor = 'border-emerald-500/60 shadow-[0_0_30px_-10px_rgba(16,185,129,0.3)]';
            label = 'GEOMETRY (IMG 1)';
            labelColor = 'text-emerald-100 bg-emerald-900/80 border-t-emerald-500/30';
        } else if (msg.imageCategory === 'style') {
            borderColor = 'border-indigo-500/60 shadow-[0_0_30px_-10px_rgba(99,102,241,0.3)]';
            label = 'STYLE (IMG 2)';
            labelColor = 'text-indigo-100 bg-indigo-900/80 border-t-indigo-500/30';
        } else if (msg.imageCategory === 'render') {
            borderColor = 'border-zinc-600';
            label = 'RENDER INPUT';
        }

        return (
          <div className="mt-4 mb-2">
             <div className={`relative group overflow-hidden border-2 rounded-sm max-w-sm transition-all duration-500 ${borderColor}`}>
                <img src={msg.imageData} alt="Uploaded content" className="w-full h-auto grayscale-[10%] group-hover:grayscale-0 transition-all duration-500" />
                <div className={`absolute bottom-0 left-0 w-full px-3 py-1.5 text-[10px] uppercase tracking-widest border-t backdrop-blur-md ${labelColor}`}>
                    {label}
                </div>
             </div>
          </div>
        );
      
      case 'options':
        return (
          <div className="grid grid-cols-1 gap-3 mt-6 w-full max-w-2xl animate-fade-in-up">
            {msg.options?.map((option, idx) => (
              <OptionItem 
                key={option.id} 
                option={option} 
                index={idx} 
                onSelect={onOptionSelect} 
              />
            ))}
          </div>
        );

      case 'prompt-output':
        return <PromptDisplay content={msg.content} onRestart={onRestart} />;

      default:
        // Plain text
        return <p className="whitespace-pre-wrap leading-7 font-light text-zinc-300">{msg.content}</p>;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-0 py-8 space-y-12 w-full max-w-3xl mx-auto scroll-smooth">
      {messages.map((msg) => (
        <div 
          key={msg.id} 
          className={`flex w-full animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div className={`
            flex flex-col gap-2 max-w-full md:max-w-[85%]
            ${msg.role === 'user' ? 'items-end' : 'items-start'}
          `}>
            {/* Label */}
            <span className={`text-[10px] uppercase tracking-[0.2em] font-display ${msg.role === 'user' ? 'text-zinc-600' : 'text-indigo-400'}`}>
              {msg.role === 'user' ? 'You' : 'tect'}
            </span>

            {/* Content Container */}
            <div className={`
              ${msg.role === 'user' 
                ? 'text-right' 
                : 'text-left'}
            `}>
              {renderContent(msg)}
            </div>
          </div>
        </div>
      ))}
      
      {/* Typing Indicator */}
      {messages.length > 0 && messages[messages.length - 1].isTyping && (
        <div className="flex justify-start w-full max-w-3xl mx-auto">
            <div className="flex flex-col gap-2">
                <span className="text-[10px] uppercase tracking-[0.2em] font-display text-indigo-400">tect</span>
                <div className="flex gap-1 h-6 items-center">
                    <div className="w-1 h-1 bg-zinc-500 animate-pulse"></div>
                    <div className="w-1 h-1 bg-zinc-500 animate-pulse delay-75"></div>
                    <div className="w-1 h-1 bg-zinc-500 animate-pulse delay-150"></div>
                </div>
            </div>
        </div>
      )}

      {/* Refine Render Button (Contextual) */}
      {showRefineButton && (
        <div className="flex justify-center mt-12 mb-8 animate-fade-in">
             <Button 
                onClick={onRefineClick} 
                variant="secondary"
                className="text-xs uppercase tracking-widest"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 mr-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
                I have a render to refine
             </Button>
        </div>
      )}

      <div ref={bottomRef} className="h-12" />
    </div>
  );
};

export default ChatInterface;