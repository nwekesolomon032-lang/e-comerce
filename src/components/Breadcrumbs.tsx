import React from 'react';
import {ChevronRight} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({items, className = ''}: BreadcrumbsProps) {
  const {navigate} = useStore();

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-1.5 text-xs text-[#59544C] ${className}`}
    >
      <button
        type="button"
        onClick={() => navigate('/')}
        className="transition-colors hover:text-[#161513] whitespace-nowrap"
      >
        Home
      </button>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#AFA99E]" aria-hidden="true" />
            {item.to && !isLast ? (
              <button
                type="button"
                onClick={() => navigate(item.to!)}
                className="transition-colors hover:text-[#161513] whitespace-nowrap"
              >
                {item.label}
              </button>
            ) : (
              <span
                className={isLast ? 'font-medium text-[#161513] truncate max-w-[260px]' : ''}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
