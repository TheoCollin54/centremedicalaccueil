
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  icon,
  ...props 
}) => {
  // Increased py-5 to py-6, text-xl to text-2xl
  const baseStyles = "relative flex items-center justify-center py-6 px-8 text-2xl font-bold rounded-2xl transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation";
  
  const variants = {
    primary: "bg-blue-700 text-white shadow-lg shadow-blue-700/20 hover:bg-blue-800 active:bg-blue-900",
    secondary: "bg-white text-blue-800 shadow-md border border-slate-100 hover:bg-slate-50",
    outline: "bg-transparent border-2 border-slate-300 text-slate-600 hover:bg-slate-100"
  };

  const widthClass = fullWidth ? "w-full" : "";

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthClass} ${className}`}
      {...props}
    >
      {icon && <span className="mr-4">{icon}</span>}
      {children}
    </button>
  );
};
