import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = z.object({
  title: z.string(),
  description: z.string(),
  order: z.number(),
});

/** Documentación en español (la canónica: define las URL /docs/<id>/). */
const docs = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/docs' }),
  schema,
});

/** Traducción al inglés: mismo id que la página española; se muestra en la misma URL según el idioma. */
const docsEn = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/docs-en' }),
  schema,
});

export const collections = { docs, docsEn };
