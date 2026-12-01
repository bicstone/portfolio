import "astro/astro-jsx";

declare global {
  namespace JSX {
    // https://github.com/ota-meshi/eslint-plugin-astro#resolving-error-in-jsx-unsafe-return-of-an-any-typed-value
    type Element = HTMLElement;
  }
}
