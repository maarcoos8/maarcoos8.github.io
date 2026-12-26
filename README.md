<div align="center">

# Portfolio de Marcos Luque Montiel

**Backend & Full-Stack Developer · Java · Python**

[![Publicar](https://github.com/maarcoos8/maarcoos8.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/maarcoos8/maarcoos8.github.io/actions/workflows/deploy.yml)

[**Ver la web**](https://maarcoos8.github.io) · [English version](https://maarcoos8.github.io/en/) · [LinkedIn](https://www.linkedin.com/in/marcos-luque-montiel-9202b93b1)

<img src="docs/claro.png" alt="Portada en claro: siete módulos 3D de colores giran en anillo bajo el nombre" width="49%">
<img src="docs/oscuro.png" alt="Portada en oscuro, con los mismos módulos" width="49%">

</div>

## La idea

Cada proyecto es un módulo de hardware en 3D, con su conector y su portada. Son las mismas siete piezas de principio a fin: giran en anillo tras el nombre, se enchufan a una placa, enseñan sus capturas y terminan en abanico.

- **El HTML manda.** Cada hueco de la página marca dónde va cada módulo, así que el 3D se adapta a cualquier pantalla.
- **Las letras tapan los módulos.** El titular es texto normal; la escena usa su silueta para ocultar lo que pasa por detrás.
- **Las tecnologías responden.** Al señalar una se levantan los proyectos que la usan.
- **El movimiento no molesta.** Solo se dibuja cuando algo cambia, y las piezas no viajan si el sistema pide menos animaciones.
- **Todo se lee sin 3D ni JavaScript**, en español y en inglés, en claro y en oscuro.

## Hecho con

[Astro](https://astro.build) · [Three.js](https://threejs.org) · [Tailwind CSS](https://tailwindcss.com) · TypeScript · [Mona Sans](https://github.com/github/mona-sans) · Playwright para las comprobaciones · GitHub Actions y Pages para publicar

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
├── components/   secciones de la página
├── content/      un fichero por proyecto e idioma
├── i18n/ui.ts    el resto de textos, en español e inglés
├── scripts/      la escena 3D (scene.ts), las portadas (covers.ts) y los colores (modules.ts)
└── styles/       colores, letra y movimiento
scripts/          comprobaciones e imágenes para compartir
```

<details>
<summary><strong>Añadir un proyecto</strong></summary>

<br>

Crea el mismo fichero en `src/content/projects/es/` y `src/content/projects/en/`. No hay que tocar el diseño.

- `featured: true` lo muestra en grande; sin esa línea va a «Otros proyectos».
- `order` decide la posición.
- El color del módulo va en `src/scripts/modules.ts` y su dibujo, en `src/scripts/covers.ts`.
- Las capturas van en `src/assets/projects/`. Usa `device: phone` si son de móvil.
- Sin capturas, `flow` dibuja un esquema de pasos (ver `crm-club-holidays.md`).

Los campos están descritos en `src/content.config.ts`.

</details>

<details>
<summary><strong>Comprobaciones</strong></summary>

<br>

Con la web en marcha, y usando el Chrome instalado:

```bash
npm run check                    # tema, menús, visor, escena 3D, CV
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
