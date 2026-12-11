import type { APIRoute } from 'astro';
import { SITE } from '../data/site';

/**
 * Allow everyone, including AI crawlers (search and LLM answers).
 * Separate blocks for AI bots are an explicit signal that the site may be indexed and quoted.
 */
const aiBots = [
  'GPTBot', // OpenAI: training
  'OAI-SearchBot', // ChatGPT Search
  'ChatGPT-User', // ChatGPT, when a user asks it to open a page
  'ClaudeBot', // Anthropic
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended', // Gemini / AI Overviews
  'GoogleOther',
  'Applebot-Extended', // Apple Intelligence
  'Bingbot', // Bing and Copilot
  'meta-externalagent', // Meta AI
  'Amazonbot',
  'DuckAssistBot',
  'MistralAI-User',
  'cohere-ai',
  'YouBot',
  'CCBot', // Common Crawl (many LLMs are trained on it)
];

export const GET: APIRoute = () => {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /send.php',
    '',
    ...aiBots.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', '']),
    `Sitemap: ${new URL('/sitemap-index.xml', SITE.url)}`,
    '',
    `# LLM-friendly summary: ${new URL('/llms.txt', SITE.url)}`,
    `# Full LLM context: ${new URL('/llms-full.txt', SITE.url)}`,
    `# Russian version: ${new URL('/ru/llms.txt', SITE.url)} , ${new URL('/ru/llms-full.txt', SITE.url)}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
