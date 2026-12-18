# YouRock web

Sitio estático (HTML/CSS/JS, sin frameworks) de YouRock: camisetas sublimadas para equipos.

## Verlo en local
```bash
cd yourock_web && python3 serve.py
```
Abrir http://localhost:8099. Hace falta el servidor porque la página lee los JSON de `data/`.
`serve.py` desactiva el caché del navegador, así los cambios se ven al recargar.

## Dónde se cambia cada cosa
- **Número de WhatsApp:** primera línea de `js/main.js`.
- **Instagram:** `index.html` y `modelos.html` (menú, footer y bloque final).
- **Páginas:** `index.html` (portada con una selección de modelos) y `modelos.html` (catálogo completo con filtros y buscador).
- **Modelos de camisetas:** `data/models.json`.
  - `id`: código único (`YR-001` a `YR-220`). No se repite nunca; los nuevos siguen desde `YR-221`.
  - `category`: `Originales` o `Diseños de fútbol` (esta última todavía sin modelos).
  - `featured: true`: aparece en la portada (conviene unos 8).
  - `image`: mockup de frente en `assets/img/models/`.
  - `pattern` + `ink` (opcional): diseño plano sin números, habilita escribir apellido y número en la camiseta interactiva.
- **Tabla de talles:** `data/sizes.json`.
- **Textos:** `index.html` (los que dicen "Completar" están pendientes: mínimo por pedido y envíos).
- **Colores y tipografías:** variables al principio de `css/styles.css`.
- **Año del footer:** fijo en 2027 en `index.html` y `modelos.html`.
