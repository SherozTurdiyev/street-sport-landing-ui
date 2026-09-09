/**
 * Bo'lim ajratgichi: ingichka chiziq, o'rtasida doira — futbol
 * maydonining markaziy chizig'i.
 *
 * Ikki vazifani bir vaqtda bajaradi: oddiy ajratgich va sport
 * belgisi. Shu sabab u bezak emas, struktura.
 */
export function MarkaziyChiziq() {
  return (
    <svg
      aria-hidden="true"
      data-markaziy-chiziq
      viewBox="0 0 400 24"
      preserveAspectRatio="none"
      className="mb-10 h-6 w-full text-chegara"
    >
      <line
        x1="0"
        y1="12"
        x2="184"
        y2="12"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle
        cx="200"
        cy="12"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <line
        x1="216"
        y1="12"
        x2="400"
        y2="12"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}
