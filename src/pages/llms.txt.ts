import type { APIRoute } from 'astro';
import { llmsTxt } from '../utils/llms';

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(llmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
