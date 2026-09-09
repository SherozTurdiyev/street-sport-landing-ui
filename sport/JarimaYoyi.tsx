/**
 * Jarima maydoni va yoyi — sarlavha suratining ustida juda xira
 * turadi. Surat duotone qilingani uchun oq chiziq unga singib
 * ketadi va "maydon" hissini kuchaytiradi.
 */
export function JarimaYoyi({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 300"
      fill="none"
      className={className}
    >
      {/* Jarima maydoni to'rtburchagi */}
      <rect
        x="120"
        y="0"
        width="360"
        height="180"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Vratar maydoni */}
      <rect
        x="230"
        y="0"
        width="140"
        height="70"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Jarima yoyi */}
      <path
        d="M 232 180 A 80 80 0 0 0 368 180"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* 11 metrlik nuqta */}
      <circle cx="300" cy="120" r="3" fill="currentColor" />
    </svg>
  );
}
