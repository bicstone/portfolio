import type { APIRoute } from "astro";

import { createSecurityTxt } from "../../lib/security-txt";

export const GET: APIRoute = () =>
  new Response(createSecurityTxt(new Date()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
