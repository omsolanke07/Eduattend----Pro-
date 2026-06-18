import React from 'react';

interface FormContainerProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  onSubmit?: (e: React.FormEvent) => void;
  id?: string;
}

export default function FormContainer({ title, subtitle, children, onSubmit, id }: FormContainerProps) {
  return (
    <div 
      id={id} 
      className="w-full max-w-xl mx-auto bg-white border border-slate-100 rounded-2xl p-6 md:p-8 shadow-xs hover:shadow-sm transition-all"
    >
      {(title || subtitle) && (
        <div className="mb-6 text-center">
          {title && (
            <h2 className="font-display text-2xl font-bold text-slate-800 tracking-tight">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          if (onSubmit) onSubmit(e);
        }} 
        className="space-y-4"
      >
        {children}
      </form>
    </div>
  );
}
