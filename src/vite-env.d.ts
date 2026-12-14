/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_GROQ_API_KEY?: string;
  readonly VITE_GROQ_API_KEY_2?: string;
  readonly VITE_GROQ_API_KEY_3?: string;
  readonly VITE_OPENAI_API_KEY?: string;
  readonly VITE_RSS_PROXY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
