import '@testing-library/jest-dom/vitest';

/*
 * jsdom brauzerning kuzatuv API larini bermaydi, `motion` esa ularsiz
 * ishlamaydi. Stub'lar ATAYLAB jim: hech qachon ishga tushmaydi,
 * ya'ni testda animatsiya boshlanmaydi va element boshlang'ich
 * holatida qoladi. Bu bizga qulay — biz kontent borligini sinaymiz,
 * animatsiyani emas.
 */
class BoshIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  // TypeScript 6 ning DOM ta'rifi buni ham talab qiladi.
  readonly scrollMargin = '';
  readonly thresholds: readonly number[] = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

class BoshResizeObserver implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

globalThis.IntersectionObserver = BoshIntersectionObserver;
globalThis.ResizeObserver = BoshResizeObserver;

/*
 * Standart javob: harakat kamaytirilmagan. Harakatni kamaytirishni
 * sinaydigan test buni o'zi `vi.spyOn` bilan almashtiradi.
 */
globalThis.matchMedia = (query: string): MediaQueryList =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;
