import type { APIRoute } from 'astro';
import { llmsTxt } from '../../data/llm';

/** Russian version for LLMs. */
export const GET: APIRoute = () =>
  new Response(llmsTxt('ru'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
