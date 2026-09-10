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
      // `transition-[transform,border-color]` ATAYLAB aniq:
      // `transition-all` `height` va `width` ni ham qamrab olardi va
      // telefonda sekinlashtirardi.
      className={`rounded-karta border border-chegara bg-fon-karta p-5 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-brend-yorug/40 ${className}`}
    >
      {children}
    </div>
  );
}
