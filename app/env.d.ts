/// <reference types="vite/client" />

// VITE_* variables are embedded into the browser bundle: never store secrets in them.

interface ViteTypeOptions {
  // Makes access to undeclared variables a type error.
  strictImportMetaEnv: unknown;
}

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}
