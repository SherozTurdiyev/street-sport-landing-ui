/**
 * Narx bloki ostidagi markaziy doira: `50 000` raqamini nishonga
 * o'xshatadi. Faqat shu bitta joyda ishlatiladi.
 */
export function MarkaziyDoira({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      fill="none"
      className={className}
    >
      <circle cx="100" cy="100" r="86" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="52" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="100" r="3" fill="currentColor" />
    </svg>
  );
}
