import React from 'react';
import { Database } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export default function EmptyState({ 
  title = "No Data Found", 
  description = "No records are available at the moment. Connect a database to load real data.",
  icon
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center border-2 border-dashed border-slate-200/60 rounded-2xl bg-slate-50/50 transition-all hover:bg-slate-50/80">
      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-slate-100 text-slate-400 mb-4 ring-8 ring-slate-50">
        {icon || <Database className="w-6 h-6 stroke-[1.5]" />}
      </div>
      <h4 className="font-display text-base font-semibold text-slate-700 tracking-tight mb-1">
        {title}
      </h4>
      <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
        {description}
      </p>
    </div>
  );
}
