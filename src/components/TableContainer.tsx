import React from 'react';
import EmptyState from './EmptyState';
import { TableProperties } from 'lucide-react';

interface TableContainerProps {
  headers: string[];
  children?: React.ReactNode; 
  title?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  id?: string;
}

export default function TableContainer({ 
  headers, 
  children, 
  title, 
  emptyTitle = "No Records Connected",
  emptyDescription = "There are currently no rows loaded in this schema. Real database rows are ready to be bound.",
  id 
}: TableContainerProps) {
  const hasRows = React.Children.count(children) > 0;

  return (
    <div id={id} className="w-full bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
      {title && (
        <div className="px-6 py-4 border-b border-slate-50 bg-slate-50/20">
          <h4 className="font-display font-semibold text-slate-800 text-sm tracking-tight">{title}</h4>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {headers.map((header, idx) => (
                <th 
                  key={idx} 
                  className="px-6 py-3.5 text-xs font-semibold text-slate-50 tracking-wider uppercase font-sans text-slate-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hasRows ? (
              children
            ) : (
              <tr>
                <td colSpan={headers.length} className="p-8">
                  <EmptyState 
                    title={emptyTitle}
                    description={emptyDescription}
                    icon={<TableProperties className="w-6 h-6 stroke-[1.5]" />}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
