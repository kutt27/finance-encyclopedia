import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { sectionsById } from './data/taxonomy';

const sectionIds = [...sectionsById.keys()];

const concepts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/concepts' }),
  schema: z.object({
    title: z.string(),
    domain: z.string(),
    section: z.enum(sectionIds),
    summary: z.string(),
    formula: z.string().optional().default(''),
    tags: z.array(z.string()).default([]),
    personas: z.array(z.string()).default([]),
    calculator: z.string().optional(),
    reviewNeeded: z.boolean().default(false),
    related: z.array(z.string()).default([]),
    quiz: z
      .array(
        z.object({
          q: z.string(),
          options: z.array(z.string()).min(2),
          answer: z.number().int().min(0),
          why: z.string().optional(),
        })
      )
      .default([]),
  }),
});

const tracks = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/tracks' }),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    audience: z.string(),
    blurb: z.string(),
    modules: z
      .array(z.object({ section: z.enum(sectionIds) }))
      .min(1),
  }),
});

export const collections = { concepts, tracks };
