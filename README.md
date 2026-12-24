<div align="center">

# Portfolio de Marcos Luque Montiel

**Backend & Full-Stack Developer · Java · Python**

[![Publicar](https://github.com/maarcoos8/maarcoos8.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/maarcoos8/maarcoos8.github.io/actions/workflows/deploy.yml)

[**Ver la web**](https://maarcoos8.github.io) · [English version](https://maarcoos8.github.io/en/) · [LinkedIn](https://www.linkedin.com/in/marcos-luque-montiel-9202b93b1)

<img src="docs/dia.png" alt="Portada de día: un sol entre nubes sobre el mar, con gaviotas y un velero" width="49%">
<img src="docs/noche.png" alt="Portada de noche: la luna sobre el mar, con estrellas y murciélagos" width="49%">

</div>

## La idea

El mar de Málaga al atardecer. De día hay sol, nubes y gaviotas; al cambiar al tema oscuro sale la luna, llegan los murciélagos y se enciende La Farola, el faro del puerto.

- **El mar se mueve con el ratón.** Son olas por capas dibujadas en un canvas propio, sin librerías. Las más cercanas pasan por delante del barco y del faro.
- **Los dibujos son código.** Sol, luna, nubes, velero y faro son SVG hechos para esta web.
- **El movimiento no molesta.** Se calma solo a los pocos segundos y desaparece si el sistema pide menos animaciones.
- **Todo se lee sin JavaScript**, en español y en inglés, en claro y en oscuro.

## Hecho con

[Astro](https://astro.build) · [Tailwind CSS](https://tailwindcss.com) · TypeScript · Canvas y SVG · [Mona Sans](https://github.com/github/mona-sans) · Playwright para las comprobaciones · GitHub Actions y Pages para publicar

## Ponerlo en marcha

Hace falta Node 24.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # revisa tipos y genera dist/
npm run preview  # sirve dist/
```

## Cómo está organizado

```text
src/
├── components/   secciones y dibujos (Sky, Disc, Farola…)
├── content/      un fichero por proyecto e idioma
├── i18n/ui.ts    el resto de textos, en español e inglés
├── scripts/      el mar (sea.ts) y las animaciones al bajar (reveal.ts)
└── styles/       colores, letra y movimiento
scripts/          comprobaciones e imágenes para compartir
```

<details>
<summary><strong>Añadir un proyecto</strong></summary>

<br>

Crea el mismo fichero en `src/content/projects/es/` y `src/content/projects/en/`. No hay que tocar el diseño.

- `featured: true` lo muestra en grande; sin esa línea va a «Otros proyectos».
- `order` decide la posición.
- Las capturas van en `src/assets/projects/`. Usa `device: phone` si son de móvil.
- Sin capturas, `flow` dibuja un esquema de pasos (ver `crm-club-holidays.md`).

Los campos están descritos en `src/content.config.ts`.

</details>

<details>
<summary><strong>Comprobaciones</strong></summary>

<br>

Con la web en marcha, y usando el Chrome instalado:

```bash
npm run check                    # tema, menús, visor, animaciones, CV
npm run links                    # enlaces rotos
npm run shots -- nombre --full   # capturas en móvil, tablet y escritorio
npm run og                       # imágenes para compartir
```

</details>

<details>
<summary><strong>Publicación</strong></summary>

<br>

Cada push a `main` publica la web en GitHub Pages (`.github/workflows/deploy.yml`). El repositorio tiene que llamarse `maarcoos8.github.io`, porque las rutas parten de la raíz del dominio. Con dominio propio puede llamarse de cualquier forma.

</details>
