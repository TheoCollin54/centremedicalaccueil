
import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: string[];
  error?: boolean;
  errorMessage?: string;
}

export const Select: React.FC<SelectProps> = ({ 
  label, 
  options, 
  error, 
  errorMessage, 
  className = '', 
  id,
  ...props 
}) => {
  const selectId = id || label.toLowerCase().replace(/\s/g, '-');

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <label htmlFor={selectId} className="text-xl font-bold text-slate-700 ml-1 uppercase tracking-tight">
        {label} <span className="text-blue-700">*</span>
      </label>
      <div className="relative">
        <select
          id={selectId}
          className={`
            w-full p-6 text-2xl rounded-xl border-2 bg-white shadow-sm outline-none transition-all appearance-none
            ${error 
              ? 'border-red-500 focus:ring-4 focus:ring-red-100' 
              : 'border-slate-200 focus:border-blue-700 focus:ring-4 focus:ring-blue-100'
            }
          `}
          {...props}
        >
          <option value="" disabled>Sélectionner...</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
      {error && errorMessage && (
        <span className="text-red-500 text-lg ml-1 font-medium">
          {errorMessage}
        </span>
      )}
    </div>
  );
};
