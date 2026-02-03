
import React, { useEffect, useRef, useState } from 'react';

interface RichTextEditorProps {
  label: string;
  value: string;
  onChange: (html: string) => void;
  error?: boolean;
  errorMessage?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  label,
  value,
  onChange,
  error,
  errorMessage
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [activeCommands, setActiveCommands] = useState<Record<string, boolean>>({
    bold: false,
    italic: false,
    underline: false,
    justifyLeft: false,
    justifyCenter: false
  });

  useEffect(() => {
    if (contentRef.current && contentRef.current.innerHTML !== value) {
      if (value === '' || contentRef.current.innerHTML === '') {
        contentRef.current.innerHTML = value;
      }
    }
  }, [value]);

  const checkCommandState = () => {
    setActiveCommands({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      justifyLeft: document.queryCommandState('justifyLeft'),
      justifyCenter: document.queryCommandState('justifyCenter'),
    });
  };

  const handleInput = () => {
    if (contentRef.current) {
      onChange(contentRef.current.innerHTML);
    }
    checkCommandState();
  };

  const execCommand = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    if (contentRef.current) {
      contentRef.current.focus();
      handleInput();
    }
  };

  const ToolbarButton = ({ 
    label: btnLabel, 
    command, 
    arg, 
    active = false 
  }: { label: string, command: string, arg?: string, active?: boolean }) => (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        execCommand(command, arg);
      }}
      className={`
        px-4 py-2 rounded-xl border-2 font-black transition-all active:scale-95 text-lg uppercase
        ${active 
          ? 'bg-blue-700 text-white border-blue-800 shadow-md scale-105' 
          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
        }
      `}
    >
      {btnLabel}
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      <label className="text-xl font-bold text-slate-700 ml-1 uppercase tracking-tight">
        {label} <span className="text-blue-700">*</span>
      </label>

      <div className={`
        flex flex-col rounded-2xl border-4 overflow-hidden bg-white shadow-sm transition-all
        ${error 
          ? 'border-red-500 focus-within:ring-4 focus-within:ring-red-100' 
          : isFocused 
            ? 'border-blue-600 ring-4 ring-blue-100' 
            : 'border-slate-100'
        }
      `}>
        <div className="flex flex-wrap gap-3 p-4 bg-slate-50 border-b-4 border-slate-100">
          <ToolbarButton label="Gras" command="bold" active={activeCommands.bold} />
          <ToolbarButton label="Italique" command="italic" active={activeCommands.italic} />
          <ToolbarButton label="Souligné" command="underline" active={activeCommands.underline} />
          <div className="w-px h-10 bg-slate-200 mx-2" />
          <ToolbarButton label="Gauche" command="justifyLeft" active={activeCommands.justifyLeft} />
          <ToolbarButton label="Centré" command="justifyCenter" active={activeCommands.justifyCenter} />
        </div>

        <div
          ref={contentRef}
          contentEditable
          onInput={handleInput}
          onSelect={checkCommandState}
          onKeyUp={checkCommandState}
          onMouseUp={checkCommandState}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="p-8 min-h-[400px] outline-none text-2xl leading-relaxed prose prose-blue max-w-none prose-p:my-4 prose-headings:text-blue-800 font-normal"
          style={{ overflowY: 'auto' }}
        />
      </div>

      {error && errorMessage && (
        <span className="text-red-500 text-lg ml-1 font-black animate-pulse uppercase">
          {errorMessage}
        </span>
      )}
    </div>
  );
};
