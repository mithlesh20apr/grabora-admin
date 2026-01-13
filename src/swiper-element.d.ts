// Minimal type declarations for the Swiper element bundle used in `src/main.ts`.
// This silences TS7016 where no type declarations are shipped with the package.
declare module 'swiper/element/bundle' {
  /**
   * Registers Swiper web components (custom elements).
   * The application calls `register()` in `src/main.ts`.
   */
  export function register(): void;
}
