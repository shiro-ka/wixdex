/// <reference types="vite-plugin-pwa/info" />
/// <reference types="vite-plugin-pwa/vanillajs" />
import type { KVNamespace, D1Database, R2Bucket } from '@cloudflare/workers-types';

declare global {
  namespace App {
    interface Locals {
      user?: {
        id: string;
        email: string | null;
        displayName: string;
        username: string | null;
        blueskyDid: string | null;
        blueskyHandle: string | null;
      };
      sessionId?: string;
    }
    interface Platform {
      env: {
        APP_URL: string;
        DB: D1Database;
        OAUTH_STATE: KVNamespace;
        OAUTH_SESSION: KVNamespace;
        WIXDEX_SESSION: KVNamespace;
        RATE_LIMIT: KVNamespace;
        OG_IMAGES: R2Bucket;
        OAUTH_PRIVATE_KEYS: string;
        RESEND_API_KEY?: string;
        MAIL_FROM?: string;
      };
      context: {
        waitUntil(promise: Promise<unknown>): void;
      };
    }
  }
}

export {};
