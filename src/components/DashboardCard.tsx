import React from 'react';

interface DashboardCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  children: React.ReactNode;
  id?: string;
  dotColor?: string; // e.g. bg-indigo-500, bg-emerald-500
  className?: string;
}

export default function DashboardCard({ title, subtitle, badge, children, id, dotColor, className = '' }: DashboardCardProps) {
  return (
    <div 
      id={id} 
      className={`bg-white border border-slate-250/60 rounded-2xl p-5 shadow-xs relative overflow-hidden transition-all duration-350 hover:shadow-sm hover:border-slate-300 flex flex-col ${className}`}
    >
      <div className="flex items-start justify-between mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          {dotColor && (
            <span className={`w-3 h-3 rounded-full shrink-0 ${dotColor} animate-pulse`} />
          )}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-800 tracking-tight uppercase">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {badge && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wider bg-slate-50 text-slate-500 border border-slate-200/40 uppercase">
            {badge}
          </span>
        )}
      </div>
      <div className="flex-1 flex flex-col justify-stretch">
        {children}
      </div>
    </div>
  );
}
