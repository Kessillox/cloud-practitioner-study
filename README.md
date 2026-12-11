# Cloud Practitioner · ReCoders® 2026

Sitio estático para estudiar preguntas de preparación para AWS Cloud Practitioner.

## Contenido del banco

- Se consolidaron 680 filas de 11 archivos CSV.
- Se quitaron las repeticiones por enunciado; quedan 410 preguntas únicas.
- 407 preguntas tienen una respuesta única registrada y pueden usarse en tests puntuados.
- Tres preguntas se conservan para revisión: una tiene respuestas correctas contradictorias entre pestañas y dos no tienen respuesta indicada. No aparecen en tests puntuados.
- Los enunciados, alternativas y claves de respuesta provienen de las hojas de origen. Las categorías se asignaron para facilitar el estudio.

## Funciones

- Repaso separado en cinco categorías.
- Tests aleatorios de 10, 20, 30 o todas las preguntas disponibles, con filtro por categoría.
- Preguntas de respuesta única y múltiple.
- Historial de resultados y respuestas, precisión global y preguntas practicadas.
- Progreso guardado en `localStorage` del navegador.

El historial queda en el navegador y dispositivo donde se usa el sitio. No hay cuenta, servidor, base de datos ni sincronización entre dispositivos. Si se borran los datos del navegador, se pierde el avance.

## Estructura

```text
cloud-practitioner-study/
├── index.html
├── app.js
├── styles.css
├── data/
│   └── questions.json
└── assets/
    └── logoReCoders.png
```

## Publicación

El sitio no necesita compilación: publica el contenido completo de esta carpeta.

### GitHub Pages

El sitio está publicado en [GitHub Pages](https://kessillox.github.io/cloud-practitioner-study/) desde el repositorio [Kessillox/cloud-practitioner-study](https://github.com/Kessillox/cloud-practitioner-study).

El flujo `.github/workflows/deploy-pages.yml` publica la carpeta raíz automáticamente cada vez que se actualiza `main`. No requiere una fase de compilación.

### AWS S3 + CloudFront

1. Crea un bucket S3 para alojamiento web estático y habilita el acceso de lectura mediante CloudFront Origin Access Control.
2. Crea una distribución CloudFront con el bucket como origen y `index.html` como página predeterminada.
3. Sube el contenido de esta carpeta al bucket, conservando la ruta `data/questions.json` y `assets/logoReCoders.png`.
4. Invalida la caché de la distribución después de actualizar el banco.

No se requiere API ni base de datos. S3 y CloudFront facturan según almacenamiento, solicitudes y transferencia; GitHub Pages suele ser la opción más simple para mantener el costo de esta primera versión al mínimo.

## Marca

ReCoders® 2026 · Autoría: Felipe Kessi Bustos

