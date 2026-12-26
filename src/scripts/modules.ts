/** Color de cada módulo 3D. `ink` es la tinta de la portada y `mark` el segundo tono del dibujo. */
export interface Look { color: string; ink: string; mark: string }
export const looks: Record<string, Look> = {
  orientai: { color: '#2a3fe0', ink: '#ffffff', mark: '#ffb59a' },
  restespe: { color: '#ff5b2e', ink: '#1a1210', mark: '#ffe3cf' },
  'crm-club-holidays': { color: '#0e6b52', ink: '#f2fff8', mark: '#8fe0b8' },
  midespensa: { color: '#f6c02c', ink: '#1d1704', mark: '#e4572e' },
  eventual: { color: '#f49ac1', ink: '#2b0b1c', mark: '#c81e5b' },
  wikimovies: { color: '#4fc0de', ink: '#06222b', mark: '#e23d3f' },
  'body-hop': { color: '#a596f2', ink: '#160f36', mark: '#4a2fd0' },
};
export const look = (slug: string): Look => looks[slug] ?? { color: '#6b7280', ink: '#ffffff', mark: '#d1d5db' };
