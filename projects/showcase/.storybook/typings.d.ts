declare module '*.md' {
  const content: string;
  export default content;
}

/** Vite raw imports: real source files shown in Storybook code panels. */
declare module '*?raw' {
  const content: string;
  export default content;
}
