import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '{es,en}/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      order: z.number(),
      /** true: ficha grande con capturas. false: fila en "Otros proyectos" */
      featured: z.boolean().default(false),
      /** Contexto en pocas palabras: "Equipo de 2", "Trabajo de Fin de Grado"… */
      context: z.string(),
      /** Una o dos frases: qué problema resuelve */
      summary: z.string(),
      stack: z.array(z.string()),
      links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
      /** Nota en lugar de enlaces, por ejemplo si el código es privado */
      note: z.string().optional(),
      /** web: capturas de escritorio (máx. 2). phone: capturas de móvil (máx. 3) */
      device: z.enum(['web', 'phone']).default('web'),
      images: z.array(z.object({ src: image(), alt: z.string() })).default([]),
      /** Esquema de pasos, para proyectos sin capturas */
      flow: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
    }),
});

export const collections = { projects };
