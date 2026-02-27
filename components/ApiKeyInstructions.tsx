import React from 'react';
import Button from './Button';

interface ApiKeyInstructionsProps {
    onClose: () => void;
}

const steps = [
    {
        title: "Sign In to Google AI",
        description: "Navigate to Google AI Studio and sign in with your Google account.",
        action: { label: "Open Google AI Studio", url: "https://aistudio.google.com/app/apikey" }
    },
    {
        title: "Get API Key",
        description: "Click on the blue 'Get API Key' button in the top left corner.",
    },
    {
        title: "Create Key",
        description: "Select 'Create API Key in new project'. This is free for standard use.",
    },
    {
        title: "Copy & Paste",
        description: "Copy the key starting with 'AIza' and paste it into Tect.",
    }
];

const ApiKeyInstructions: React.FC<ApiKeyInstructionsProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 z-[60] bg-zinc-950/90 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-6 border-b border-zinc-800 bg-zinc-900/50">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-display font-medium text-white">How to get an API Key</h3>
                        <button
                            onClick={onClose}
                            className="text-zinc-500 hover:text-white transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <p className="text-zinc-400 text-sm mt-1">Follow these steps to unlock Tect with Google Gemini.</p>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {steps.map((step, index) => (
                        <div key={index} className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-sm font-mono text-white">
                                {index + 1}
                            </div>
                            <div className="flex-1 pt-1">
                                <h4 className="text-white font-medium mb-1">{step.title}</h4>
                                <p className="text-zinc-400 text-sm leading-relaxed mb-3">
                                    {step.description}
                                </p>
                                {step.action && (
                                    <a
                                        href={step.action.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors"
                                    >
                                        <span>{step.action.label}</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                        </svg>
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}

                    <div className="p-4 bg-zinc-950/50 rounded-lg border border-zinc-800/50">
                        <h4 className="text-zinc-300 text-sm font-medium mb-1">💡 Pro Tip: Rate Limits</h4>
                        <p className="text-zinc-500 text-xs leading-relaxed">
                            Google offers a free tier. If you need higher rate limits for heavy usage, you can enable billing in the same Google Cloud console settings.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex justify-end">
                    <Button onClick={onClose}>
                        I have my Key
                    </Button>
                </div>

            </div>
        </div>
    );
};

export default ApiKeyInstructions;
