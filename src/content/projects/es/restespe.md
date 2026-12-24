---
title: PinFood (RestEspe)
order: 2
featured: true
context: "Trabajo de Fin de Grado"
summary: "Con una dieta específica, no siempre es fácil saber dónde puedes comer. Esta app muestra en un mapa los restaurantes cercanos que encajan con la tuya."
stack: [Flutter, FastAPI, SQLAlchemy, PostgreSQL, PostGIS]
links:
  - label: Código
    href: https://github.com/maarcoos8/RestEspe
device: phone
images:
  - src: ../../../assets/projects/pinfood-listado.png
    alt: "Listado de restaurantes ordenados por proximidad"
  - src: ../../../assets/projects/pinfood-ficha.png
    alt: "Ficha de un restaurante con las dietas que cubre y su valoración"
  - src: ../../../assets/projects/pinfood-carta.png
    alt: "Carta de un restaurante con cada plato etiquetado por dietas"
---
- Búsqueda por cercanía resuelta en la base de datos con PostGIS.
- Filtro por dietas: un sitio solo aparece si cubre todas las que eliges.
- Las dietas de cada restaurante se actualizan solas a partir de los platos de su carta.
- Reseñas con puntuación y votos de la comunidad para validar cada ficha.
- Acceso con Google y permisos por roles.
