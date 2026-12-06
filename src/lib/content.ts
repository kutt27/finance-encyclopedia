import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { domains, sectionsById, type Domain } from '../data/taxonomy';

export type Concept = CollectionEntry<'concepts'>;

export async function allConcepts(): Promise<Concept[]> {
  const concepts = await getCollection('concepts');
  return concepts.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

/** Concepts grouped by section id, each group sorted by title. */
export function bySection(concepts: Concept[]): Map<string, Concept[]> {
  const map = new Map<string, Concept[]>();
  for (const concept of concepts) {
    const list = map.get(concept.data.section) ?? [];
    list.push(concept);
    map.set(concept.data.section, list);
  }
  for (const list of map.values()) {
    list.sort((a, b) => a.data.title.localeCompare(b.data.title));
  }
  return map;
}

export interface DomainWithSections extends Domain {
  sectionList: {
    id: string;
    title: string;
    blurb: string;
    concepts: Concept[];
  }[];
  conceptCount: number;
}

export function groupDomains(concepts: Concept[]): DomainWithSections[] {
  const grouped = bySection(concepts);
  return domains.map((domain) => {
    const sectionList = domain.sections.map((section) => ({
      id: section.id,
      title: section.title,
      blurb: section.blurb,
      concepts: grouped.get(section.id) ?? [],
    }));
    return {
      ...domain,
      sectionList,
      conceptCount: sectionList.reduce((n, s) => n + s.concepts.length, 0),
    };
  });
}

export function conceptHref(concept: Concept, base: string): string {
  return `${base}/concepts/${concept.id}/`;
}

export function sectionHref(sectionId: string, base: string): string {
  const ref = sectionsById.get(sectionId);
  if (!ref) return `${base}/domains/`;
  return `${base}/domains/${ref.domain.id}/${sectionId}/`;
}

export function sectionTitle(sectionId: string): string {
  return sectionsById.get(sectionId)?.section.title ?? sectionId;
}

export function domainOf(sectionId: string) {
  return sectionsById.get(sectionId)?.domain;
}

export function pick(concepts: Concept[], min = 3) {
  return concepts.slice(0, min);
}
