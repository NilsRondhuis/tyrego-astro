import type { APIRoute } from 'astro';
import { llmsFullTxt } from '../../data/llm';

/** Russian version for LLMs. */
export const GET: APIRoute = () =>
  new Response(llmsFullTxt('ru'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
