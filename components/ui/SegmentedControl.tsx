
import React from 'react';

interface Option {
  label: string;
  value: string;
}

interface SegmentedControlProps {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  errorMessage?: string;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  label,
  options,
  value,
  onChange,
  error,
  errorMessage,
}) => {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-lg font-medium text-slate-700 ml-1">
        {label} <span className="text-blue-700">*</span>
      </label>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {options.map((option) => {
          const isSelected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`
                py-4 px-2 rounded-xl text-lg font-medium transition-all duration-200 border-2
                ${isSelected 
                  ? 'bg-blue-700 border-blue-700 text-white shadow-md transform scale-[1.02]' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-blue-200'
                }
                ${error && !isSelected ? 'border-red-300 bg-red-50' : ''}
              `}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      
      {error && errorMessage && (
        <span className="text-red-500 text-sm ml-1 font-medium animate-pulse">
          {errorMessage}
        </span>
      )}
    </div>
  );
};
