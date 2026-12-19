import type { APIRoute } from 'astro';
import { getAllServices, toSearchDocuments } from '@/lib/services';

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(toSearchDocuments(await getAllServices())), {
    headers: { 'Content-Type': 'application/json' },
  });
