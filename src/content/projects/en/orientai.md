---
title: OrientAI
order: 1
featured: true
context: "Team of 2 · Job-matching backend and RAG"
summary: "OrientAI asks a few questions, suggests real occupations and explains why they suit you. For people who do not know what to do for a living."
stack: [FastAPI, Gemini API, pandas, NumPy, Vercel]
links:
  - label: Open the website
    href: https://orientai-demo.vercel.app/
  - label: Code
    href: https://github.com/maarcoos8/orientai
images:
  - src: ../../../assets/projects/orientai-inicio.png
    alt: "OrientAI home page, asking in Spanish “Not sure what to study or do for a living?”"
  - src: ../../../assets/projects/orientai-resultados.png
    alt: "OrientAI results: a list of occupations with the reason each one fits"
---
- FastAPI API with per-IP rate limiting, deployed on Vercel.
- RAG over 3,005 ESCO occupations (European Commission): pandas data pipeline, Gemini embeddings and MMR search in NumPy, with no vector database.
- Two Gemini calls with JSON validated by Pydantic, and tests with pytest.

My teammate Francisco built the web interface and the students’ side. It started at the Talent Land hackathon and we rebuilt it as our own project.
