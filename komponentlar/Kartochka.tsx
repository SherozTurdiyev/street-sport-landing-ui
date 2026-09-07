import type { ReactNode } from 'react';

export function Kartochka({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-karta border border-chegara bg-fon-karta p-5 ${className}`}
    >
      {children}
    </div>
  );
}
