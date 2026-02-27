import React, { useState, useEffect } from 'react';
import Button from './Button';

interface SettingsModalProps {
    onClose: () => void;
    onUpdateKey: (newKey: string) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, onUpdateKey }) => {
    const [apiKey, setApiKey] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const currentKey = localStorage.getItem('tect_gemini_key');
        if (currentKey) {
            setApiKey(currentKey);
        }
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (apiKey.trim().startsWith('AIza')) {
            onUpdateKey(apiKey.trim());
            onClose();
        } else {
            setError("Invalid Google API Key");
        }
    };

    return (
        <div className="fixed inset-0 z-[70] bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-6 animate-fade-in">
            <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <h3 className="text-lg font-display font-medium text-white mb-6">Settings</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                            Google Gemini API Key
                        </label>
                        <input
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="AIza..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono text-sm"
                        />
                    </div>

                    {error && (
                        <div className="text-red-400 text-xs text-center">
                            {error}
                        </div>
                    )}

                    <div className="pt-2">
                        <Button className="w-full justify-center">Update Key</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SettingsModal;
