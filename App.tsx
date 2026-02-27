import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import ChatInterface from './components/ChatInterface';
import ImageUploader from './components/ImageUploader';
import ChatInput from './components/ChatInput';
import Button from './components/Button';
import { AppState, Message, ArchitecturalDirection } from './types';
import AuthGate from './components/AuthGate';
import SettingsModal from './components/SettingsModal';
import {
  analyzeGeometryImage,
  analyzeTextConcept,
  generateArchitecturalDirections,
  generateFinalPrompt,
  generateNextSteps,
  generateEditDirections,
  generateEditExecutionPrompt,
  analyzeStyleImage,
  setGeminiApiKey
} from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [appState, setAppState] = useState<AppState>(AppState.Idle);

  // Replaces simple string state with structured input state
  const [geometryInput, setGeometryInput] = useState<{ type: 'image' | 'text', content: string } | null>(null);

  const [userContext, setUserContext] = useState<{ type: 'text' | 'image', content: string } | null>(null);
  const [renderedImage, setRenderedImage] = useState<string | null>(null);

  // Auth State
  // If we are in DEV mode AND a key is present, auto-authorize.
  // In PROD (Build), always require AuthGate.
  const [isAuthorized, setIsAuthorized] = useState<boolean>(import.meta.env.DEV && !!process.env.API_KEY);
  const [showSettings, setShowSettings] = useState(false);

  const handleUnlock = (key: string) => {
    setGeminiApiKey(key);
    setIsAuthorized(true);
  };

  const handleUpdateKey = (newKey: string) => {
    setGeminiApiKey(newKey);
    localStorage.setItem('tect_gemini_key', newKey);
    // Optional: Show a toast or feedback
  };

  const addMessage = (role: 'user' | 'assistant', content: string, type: Message['type'] = 'text', extras: Partial<Message> = {}) => {
    setMessages(prev => [...prev, {
      id: uuidv4(),
      role,
      content,
      type,
      ...extras
    }]);
  };

  const setTyping = (typing: boolean) => {
    if (typing) {
      setMessages(prev => [...prev, { id: 'typing-indicator', role: 'assistant', type: 'text', content: '', isTyping: true }]);
    } else {
      setMessages(prev => prev.filter(m => m.id !== 'typing-indicator'));
    }
  };

  // --- INITIAL FLOW: GEOMETRY INPUT ---

  const handleInitialImageUpload = useCallback(async (base64: string) => {
    setGeometryInput({ type: 'image', content: base64 });
    setAppState(AppState.AnalyzingGeometry);

    // Mark as GEOMETRY category for Emerald styling
    addMessage('user', '', 'image', { imageData: base64, imageCategory: 'geometry' });
    setTyping(true);

    try {
      const analysis = await analyzeGeometryImage(base64);
      setTyping(false);

      addMessage('assistant', `GEOMETRY ANALYSIS COMPLETE.\n\nIdentified Tier: ${analysis.tier}\n${analysis.summary}\n\nTo proceed, please define the aesthetic direction. You may describe the materials and atmosphere, or drag & drop a reference image below.`);

      setAppState(AppState.AwaitingContextInput);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "Analysis failed. Please ensure the image format is correct and try again.");
      setAppState(AppState.Idle);
      setGeometryInput(null);
    }
  }, []);

  const handleInitialTextConfig = useCallback(async (text: string) => {
    setGeometryInput({ type: 'text', content: text });
    setAppState(AppState.AnalyzingGeometry);

    addMessage('user', text);
    setTyping(true);

    try {
      const analysis = await analyzeTextConcept(text);
      setTyping(false);

      addMessage('assistant', `CONCEPT ANALYSIS.\n\n${analysis.summary}\n\nNow, let's define the style. Please upload a reference image or describe the mood/materials you want to apply to this concept.`);
      setAppState(AppState.AwaitingContextInput);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "I couldn't process that concept description. Please try again.");
      setAppState(AppState.Idle);
      setGeometryInput(null);
    }
  }, []);

  // --- SECONDARY FLOW: STYLE CONTEXT ---

  const handleContextInput = useCallback(async (content: string, type: 'text' | 'image') => {
    if (!geometryInput) return;

    setUserContext({ type, content });
    setAppState(AppState.GeneratingDirections);

    if (type === 'text') {
      addMessage('user', content);
    } else {
      // Mark as STYLE category for Indigo styling
      addMessage('user', '', 'image', { imageData: content, imageCategory: 'style' });
    }

    setTyping(true);

    try {
      const result = await generateArchitecturalDirections(geometryInput, { type, content });
      setTyping(false);

      addMessage('assistant', `Based on the ${geometryInput.type === 'text' ? 'concept' : 'geometry'} and style context, here are three proposed architectural directions:`);
      addMessage('assistant', '', 'options', { options: result.directions });

      setAppState(AppState.AwaitingDirectionSelection);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "Unable to generate directions. Please clarify the style input.");
      setAppState(AppState.AwaitingContextInput);
    }
  }, [geometryInput]);

  // --- DIRECTION SELECTION ---

  const handleDirectionSelect = useCallback(async (direction: ArchitecturalDirection) => {
    if (!geometryInput || !userContext) return;

    addMessage('user', `Selected Direction: ${direction.title}`);

    setAppState(AppState.GeneratingPrompt);
    setTyping(true);

    try {
      const prompt = await generateFinalPrompt(geometryInput, userContext, direction.title, direction.description);

      setTyping(false);
      addMessage('assistant', 'Architectural brief generated successfully.', 'prompt-output', { content: prompt });

      setTyping(true);
      const nextSteps = await generateNextSteps(geometryInput, direction.title + ": " + direction.description, prompt);
      setTyping(false);

      addMessage('assistant', "Refinements & Variations:", 'options', { options: nextSteps.directions });

      setAppState(AppState.AwaitingNextStepSelection);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "Prompt generation failed.");
      setAppState(AppState.AwaitingDirectionSelection);
    }

  }, [geometryInput, userContext]);

  const handleNextStepSelect = useCallback(async (direction: ArchitecturalDirection) => {
    if (!geometryInput || !userContext) return;

    addMessage('user', `Refining: ${direction.title}`);
    setAppState(AppState.GeneratingPrompt);
    setTyping(true);

    try {
      const prompt = await generateFinalPrompt(geometryInput, userContext, direction.title, direction.description);

      setTyping(false);
      addMessage('assistant', 'Updated brief:', 'prompt-output', { content: prompt });

      setTyping(true);
      const nextSteps = await generateNextSteps(geometryInput, direction.title + ": " + direction.description, prompt);
      setTyping(false);

      addMessage('assistant', "Further Iterations:", 'options', { options: nextSteps.directions });

      setAppState(AppState.AwaitingNextStepSelection);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "Refinement failed.");
      setAppState(AppState.AwaitingNextStepSelection);
    }
  }, [geometryInput, userContext]);

  // --- REFINEMENT WORKFLOW ---

  const handleStartRefinement = () => {
    setAppState(AppState.AwaitingRenderUpload);
    addMessage('assistant', "Excellent. Please upload the generated image you wish to refine.");
  };

  const handleRenderUpload = async (base64: string) => {
    setRenderedImage(base64);
    setAppState(AppState.AwaitingEditRequest);

    // Mark as RENDER category (neutral)
    addMessage('user', '', 'image', { imageData: base64, imageCategory: 'render' });
    addMessage('assistant', "Image received. How would you like to edit this? (e.g., 'Make it look like a rainy night', 'Change the concrete to wood', 'Add people in the foreground')");
  };

  const handleEditRequest = async (content: string) => {
    if (!renderedImage) return;

    addMessage('user', content);
    setAppState(AppState.GeneratingEditDirections);
    setTyping(true);

    try {
      const result = await generateEditDirections(renderedImage, content);
      setTyping(false);

      addMessage('assistant', "Here are three editorial strategies to execute your request:");
      addMessage('assistant', '', 'options', { options: result.directions });

      setAppState(AppState.AwaitingEditDirectionSelection);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "I couldn't analyze the image for those edits. Please try a simpler request.");
      setAppState(AppState.AwaitingEditRequest);
    }
  };

  const handleEditDirectionSelect = async (direction: ArchitecturalDirection) => {
    if (!renderedImage) return;

    addMessage('user', `Strategy: ${direction.title}`);
    setAppState(AppState.GeneratingEditPrompt);
    setTyping(true);

    try {
      const editPrompt = await generateEditExecutionPrompt(renderedImage, direction.title, direction.description);
      setTyping(false);

      addMessage('assistant', "Technical Edit Instructions Generated:", 'prompt-output', { content: editPrompt });

      // Loop back: Allow user to select another option from the list or type a new request.
      setAppState(AppState.AwaitingEditDirectionSelection);

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "Failed to generate edit instructions.");
      setAppState(AppState.AwaitingEditDirectionSelection);
    }
  };

  const handleOptionSelect = (direction: ArchitecturalDirection) => {
    if (appState === AppState.AwaitingDirectionSelection) {
      handleDirectionSelect(direction);
    } else if (appState === AppState.AwaitingNextStepSelection) {
      handleNextStepSelect(direction);
    } else if (appState === AppState.AwaitingEditDirectionSelection) {
      handleEditDirectionSelect(direction);
    }
  };

  const handleRestart = () => {
    setMessages([]);
    setAppState(AppState.Idle);
    setGeometryInput(null);
    setUserContext(null);
    setRenderedImage(null);
  };

  const handleDownloadSession = () => {
    if (messages.length === 0) return;

    const sessionText = messages.map(m => {
      let content = m.content;
      if (m.type === 'options' && m.options) {
        content = m.options.map(o => `[${o.title}]: ${o.description}`).join('\n');
      } else if (m.type === 'image') {
        content = '[Image Upload]';
      }
      return `[${m.role.toUpperCase()}] (${m.type})\n${content}\n${'-'.repeat(60)}`;
    }).join('\n\n');

    const blob = new Blob([sessionText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tect-session-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // --- ANALYZE STYLE IMAGE (NEW) ---
  const analyzeStyleAndSetContext = async (base64Image: string) => {
    // 1. Show temporary "Analyzing" state
    addMessage('assistant', "Analyzing style reference...", 'text', { isTyping: true });
    setTyping(true);

    try {
      const result = await analyzeStyleImage(base64Image);
      setTyping(false);

      // 2. Add the extracted text as a USER message (so they see what happened)
      // We pretend the USER typed this description.
      addMessage('user', `(Style via Image): ${result.styleDescription}`, 'text');

      // 3. Proceed with the normal text flow
      handleContextInput(result.styleDescription, 'text');

    } catch (error) {
      setTyping(false);
      addMessage('assistant', "Failed to extract style from image. Please try again or describe it manually.");
    }
  };


  // --- ANALYZE STYLE IMAGE (NEW) ---



  // Input Handling
  const handleInputSend = (content: string, type: 'text' | 'image', options?: { useStyleExtraction?: boolean }) => {
    if (appState === AppState.Idle) {
      if (type === 'text') handleInitialTextConfig(content);
      else handleInitialImageUpload(content);
    } else if (appState === AppState.AwaitingContextInput) {
      // CHECK FOR STYLE EXTRACTION
      if (type === 'image' && options?.useStyleExtraction) {
        analyzeStyleAndSetContext(content);
      } else {
        handleContextInput(content, type);
      }
    } else if (appState === AppState.AwaitingRenderUpload && type === 'image') {
      handleRenderUpload(content);
    } else if (appState === AppState.AwaitingEditRequest && type === 'text') {
      handleEditRequest(content);
    } else if (appState === AppState.AwaitingEditDirectionSelection && type === 'text') {
      handleEditRequest(content);
    }
  };

  const getInputPlaceholder = () => {
    if (appState === AppState.Idle) return "Describe your architectural concept OR drag a geometry image...";
    if (appState === AppState.AwaitingRenderUpload) return "Upload your generated image...";
    if (appState === AppState.AwaitingEditRequest) return "Describe your edits...";
    if (appState === AppState.AwaitingEditDirectionSelection) return "Choose a strategy or type a new request...";
    return "Type your style vision (e.g. 'Brutalist concrete with warm wood')...";
  };

  if (!isAuthorized) {
    return <AuthGate onUnlock={handleUnlock} />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center selection:bg-indigo-500/30">

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} onUpdateKey={handleUpdateKey} />}

      {/* Header */}
      <header className="w-full border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 border border-zinc-700 bg-zinc-900 flex items-center justify-center rounded-sm">
              <span className="font-display font-bold text-lg text-white">t</span>
            </div>
            <div>
              <h1 className="text-sm font-display font-bold tracking-widest text-white uppercase">tect</h1>
              <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">AI Design Partner</p>
            </div>
          </div>
          <div className="flex items-center gap-6">

            {/* Settings Button (NEW) */}
            <button
              onClick={() => setShowSettings(true)}
              className="text-zinc-500 hover:text-white transition-colors"
              title="Settings & API Key"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.581-.495.644-.869l.214-1.281z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>

            {messages.length > 0 && (
              <Button
                variant="ghost"
                onClick={handleDownloadSession}
                className="hidden md:flex text-xs uppercase tracking-wider h-8 border-zinc-800 hover:bg-zinc-800"
                title="Download entire session log"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5 mr-1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                Save Session
              </Button>
            )}
            <div className="hidden md:flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
              <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-medium">System Online</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col relative">

        {appState === AppState.Idle && messages.length === 0 ? (
          // Landing State
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <div className="max-w-2xl space-y-8">
              <h2 className="text-5xl md:text-7xl font-display font-medium text-white tracking-tight leading-[1.1]">
                Architectural <br />
                <span className="text-zinc-600">Vision Synthesis</span>
              </h2>
              <p className="text-zinc-400 max-w-lg mx-auto text-lg font-light leading-relaxed">
                Transform conceptual descriptions or geometry studies into high-fidelity rendering directives.
                Powered by Gemini 3 Flash.
              </p>
              <div className="w-full max-w-sm mx-auto pt-8">
                <ImageUploader onImageSelected={handleInitialImageUpload} label="UPLOAD GEOMETRY IMAGE" />
              </div>
              <p className="text-zinc-600 text-sm font-mono uppercase tracking-widest mt-8">OR TYPE CONCEPT BELOW</p>
            </div>
          </div>
        ) : (
          // Chat State
          <ChatInterface
            messages={messages}
            onOptionSelect={handleOptionSelect}
            onStyleImageUpload={() => { }}
            onRestart={handleRestart}
            onRefineClick={handleStartRefinement}
            showRefineButton={appState === AppState.AwaitingNextStepSelection || appState === AppState.Done}
          />
        )}
      </main>

      {/* Input Area */}
      {/* Always show input unless checking key or full screen loading */}
      <div className="w-full animate-slide-up">
        <ChatInput
          onSend={handleInputSend}
          placeholder={getInputPlaceholder()}
          // We never disable text unless busy, but handle drag logic inside ChatInput
          disabled={false}
          showStyleToggle={appState === AppState.AwaitingContextInput}
        />
      </div>
    </div>
  );
};

export default App;