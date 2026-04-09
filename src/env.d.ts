/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly CAL_COM_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
