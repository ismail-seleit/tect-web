import React, { useState, useEffect } from 'react';
import Button from './Button';

import ApiKeyInstructions from './ApiKeyInstructions';

interface AuthGateProps {
    onUnlock: (apiKey: string) => void;
}

const ACCESS_PASSWORD = "tect"; // Simple password for distribution

const AuthGate: React.FC<AuthGateProps> = ({ onUnlock }) => {
    const [password, setPassword] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [step, setStep] = useState<'password' | 'apikey'>('password');
    const [showInstructions, setShowInstructions] = useState(false);

    useEffect(() => {
        // If we want to hard bypass the API key request when deployed to web:
        // By setting the api key to 'SERVER_SUPPLIED', the app knows to just use the proxy.
        // We do this immediately upon successful password, or we can just mock it here
        // so the frontend doesn't complain about the missing key if it checking for it locally.
        const cachedKey = localStorage.getItem('tect_gemini_key');
        if (cachedKey) {
            onUnlock(cachedKey);
        }
    }, [onUnlock]);

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ACCESS_PASSWORD) {
            // Bypass API key screen in deployment mode since the proxy handles it.
            localStorage.setItem('tect_gemini_key', 'SERVER_PROXY_KEY');
            onUnlock('SERVER_PROXY_KEY');
            setStep('apikey');
            setError(null);
        } else {
            setError("Incorrect Access Password");
        }
    };

    const handleApiKeySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (apiKey.trim().startsWith('AIza')) {
            // Basic validation
            localStorage.setItem('tect_gemini_key', apiKey.trim());
            onUnlock(apiKey.trim());
        } else {
            setError("Invalid Google API Key (must start with AIza)");
        }
    };

    return (
        <>
            {showInstructions && <ApiKeyInstructions onClose={() => setShowInstructions(false)} />}

            <div className="fixed inset-0 z-50 bg-zinc-950 flex flex-col items-center justify-center p-6 animate-fade-in">
                <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-2xl">

                    <div className="flex flex-col items-center mb-8">
                        <div className="w-12 h-12 border border-zinc-700 bg-zinc-800 flex items-center justify-center rounded-sm mb-4">
                            <span className="font-display font-bold text-2xl text-white">t</span>
                        </div>
                        <h2 className="text-xl font-display font-medium text-white tracking-wide">
                            {step === 'password' ? 'ACCESS RESTRICTED' : 'CONNECT MODEL'}
                        </h2>
                        <p className="text-zinc-500 text-sm mt-2 text-center">
                            {step === 'password'
                                ? 'Please enter the access code to unlock the application.'
                                : 'Enter your Google Gemini API Key to continue.'}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-200 text-xs text-center rounded">
                            {error}
                        </div>
                    )}

                    {step === 'password' ? (
                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Access Password"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono text-sm"
                                autoFocus
                            />
                            <Button className="w-full justify-center">Unlock App</Button>
                        </form>
                    ) : (
                        <form onSubmit={handleApiKeySubmit} className="space-y-4">
                            <input
                                type="password"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                placeholder="AIza..."
                                className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono text-sm"
                                autoFocus
                            />
                            <div className="text-xs text-zinc-600 text-center px-4">
                                Your key is stored locally in your browser session and is never sent to our servers.
                                <button
                                    type="button"
                                    onClick={() => setShowInstructions(true)}
                                    className="block w-full mt-2 text-indigo-400 hover:text-indigo-300 underline focus:outline-none"
                                >
                                    Where do I get a key?
                                </button>
                            </div>
                            <Button className="w-full justify-center">Launch</Button>
                        </form>
                    )}
                </div>
            </div>
        </>
    );
};

export default AuthGate;
