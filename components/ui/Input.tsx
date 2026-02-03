
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  label: string;
  error?: boolean;
  errorMessage?: string;
  multiline?: boolean;
  rows?: number;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  errorMessage, 
  className = '', 
  id,
  multiline = false,
  rows = 3,
  ...props 
}) => {
  const inputId = id || label.toLowerCase().replace(/\s/g, '-');
  
  // Increased p-5 to p-6, text-xl to text-2xl
  const baseClasses = `
    w-full p-6 text-2xl rounded-xl border-2 bg-white shadow-sm outline-none transition-all
    placeholder:text-slate-400
    ${error 
      ? 'border-red-500 focus:ring-4 focus:ring-red-100' 
      : 'border-slate-200 focus:border-blue-700 focus:ring-4 focus:ring-blue-100'
    }
  `;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Label increased to text-xl */}
      <label htmlFor={inputId} className="text-xl font-bold text-slate-700 ml-1">
        {label} <span className="text-blue-700">*</span>
      </label>
      
      {multiline ? (
        <textarea
          id={inputId}
          className={`${baseClasses} resize-y whitespace-pre-wrap break-words leading-relaxed`}
          rows={rows}
          {...props as React.TextareaHTMLAttributes<HTMLTextAreaElement>}
        />
      ) : (
        <input
          id={inputId}
          className={baseClasses}
          {...props as React.InputHTMLAttributes<HTMLInputElement>}
        />
      )}
      
      {error && errorMessage && (
        <span className="text-red-500 text-lg ml-1 font-medium animate-pulse">
          {errorMessage}
        </span>
      )}
    </div>
  );
};
