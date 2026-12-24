---
title: OrientAI
order: 1
featured: true
context: "Equipo de 2 · Backend de profesiones y RAG"
summary: "OrientAI te hace unas preguntas, propone profesiones reales y explica por qué encajan contigo. Para quien no sabe a qué dedicarse."
stack: [FastAPI, Gemini API, pandas, NumPy, Vercel]
links:
  - label: Ver la web
    href: https://orientai-demo.vercel.app/
  - label: Código
    href: https://github.com/maarcoos8/orientai
images:
  - src: ../../../assets/projects/orientai-inicio.png
    alt: "Página de inicio de OrientAI, con la pregunta «¿No sabes qué estudiar o a qué dedicarte?»"
  - src: ../../../assets/projects/orientai-resultados.png
    alt: "Resultados de OrientAI: lista de profesiones con el motivo por el que encaja cada una"
---
- API en FastAPI con límite de peticiones por IP, desplegada en Vercel.
- RAG sobre 3.005 profesiones de ESCO (Comisión Europea): datos con pandas, embeddings de Gemini y búsqueda MMR en NumPy, sin base de datos vectorial.
- Dos llamadas a Gemini con JSON validado con Pydantic, y tests con pytest.

La interfaz web y la parte de estudiantes son de mi compañero Francisco. Nació en la hackathon de Talent Land y la rehicimos como proyecto propio.
