import type { APIRoute } from 'astro';
import { llmsFullTxt } from '../data/llm';

/** Ukrainian version (primary). Russian is in src/pages/ru/. */
export const GET: APIRoute = () =>
  new Response(llmsFullTxt('uk'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
