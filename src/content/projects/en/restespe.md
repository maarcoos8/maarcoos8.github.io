---
title: PinFood (RestEspe)
order: 2
featured: true
context: "Final degree project"
summary: "With a specific diet, it is not always easy to know where you can eat. This app shows nearby restaurants that suit yours on a map."
stack: [Flutter, FastAPI, SQLAlchemy, PostgreSQL, PostGIS]
links:
  - label: Code
    href: https://github.com/maarcoos8/RestEspe
device: phone
images:
  - src: ../../../assets/projects/pinfood-listado.png
    alt: "List of restaurants sorted by distance"
  - src: ../../../assets/projects/pinfood-ficha.png
    alt: "Restaurant card with the diets it caters for and its rating"
  - src: ../../../assets/projects/pinfood-carta.png
    alt: "Restaurant menu with every dish tagged by diet"
---
- Distance search that runs in the database with PostGIS.
- Diet filter: a place only shows up if it covers every diet you pick.
- Each restaurant’s diets update automatically from the dishes on its menu.
- Reviews with ratings, and community votes to validate each listing.
- Google sign-in and role-based permissions.
