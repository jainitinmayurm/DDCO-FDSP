/// <reference types="vite/client" />

declare module '*.v?raw' {
  const src: string;
  export default src;
}
