import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  disabled,
  ...props 
}) => {
  const baseStyles = "px-5 py-2.5 text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 border tracking-wide";
  
  // Design System: Sharper corners (rounded-sm), minimalist borders
  const variants = {
    primary: "bg-white text-black border-white hover:bg-zinc-200 hover:border-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:border-zinc-800 shadow-[0_0_15px_rgba(255,255,255,0.1)]",
    secondary: "bg-zinc-800 text-zinc-100 border-zinc-700 hover:bg-zinc-700 hover:border-zinc-600 disabled:opacity-50",
    outline: "bg-transparent text-zinc-300 border-zinc-700 hover:border-zinc-400 hover:text-white disabled:opacity-50",
    ghost: "bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-zinc-800/50"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} rounded-sm ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin h-3 w-3 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          PROCESSING
        </>
      ) : children}
    </button>
  );
};

export default Button;