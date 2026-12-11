import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-black/12 dark:border-white/12 bg-[#FFFDF9]/60 dark:bg-[#202432]/50 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#F6D88B]/35 dark:bg-[#F6D88B]/15 text-[#202432] dark:text-[#F6D88B]">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#202432] dark:text-[#F5F2EB]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#5B6172] dark:text-[#A2A9BD]">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-[14px] bg-[#202432] dark:bg-[#F6D88B] px-4 py-2 text-sm font-medium text-[#F8F5EF] dark:text-[#202432] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#202432] dark:focus-visible:ring-[#F6D88B]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
