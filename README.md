# Cloud Practitioner · ReCoders® 2026

Sitio estático de estudio para AWS Certified Cloud Practitioner (CLF-C02). Autoría de la plataforma · Felipe Kessi Bustos.

## Banco de preguntas

El material de origen reúne 680 filas de 11 archivos CSV. Tras eliminar duplicados por enunciado, quedan 410 preguntas del archivo. De ellas, 407 tienen una clave disponible para los tests puntuados. Las tres restantes se conservan para revisión por respuestas ausentes o contradictorias. Los enunciados, alternativas y claves originales se mantienen en `data/questions.json`.

Se añadieron 44 preguntas originales de práctica en `data/practice-aws.json`.

| Tema | Preguntas nuevas |
| --- | ---: |
| AWS Well-Architected Framework | 12 |
| AWS Web Application Firewall (WAF) | 6 |
| AWS Cloud Adoption Framework (CAF) | 12 |
| Estrategias de migración a AWS (7 R) | 14 |

Las preguntas añadidas siguen el formato de respuesta única y múltiple de la guía de certificación. Son ejercicios originales basados en documentación pública de AWS. Incluyen explicaciones y enlaces a las fuentes. No son preguntas oficiales del examen.

## Funciones

- Repaso por tema con respuestas y explicaciones para las preguntas añadidas.
- Tests guiados aleatorios de 10, 20, 30, 65 o todas las preguntas disponibles, con filtro por categoría y cronómetro de tiempo transcurrido.
- Simulacro de 65 preguntas de todos los temas con cuenta regresiva de 90 minutos. Permite navegar, marcar preguntas y revisar las respuestas al finalizar.
- El simulacro se guarda en este navegador. El plazo continúa al salir o recargar y el intento se cierra al vencer el tiempo. Las preguntas sin responder cuentan como incorrectas.
- El puntaje mostrado es un porcentaje de práctica. No reproduce el puntaje escalado de AWS.
- Historial, precisión y avance guardados en `localStorage`.

El historial permanece en el navegador y dispositivo donde se usa el sitio. Si se borran sus datos, se pierde el avance.

## Fuentes de estudio

- [AWS Certified Cloud Practitioner · formato y duración](https://aws.amazon.com/es/certification/certified-cloud-practitioner/)
- [Guía oficial CLF-C02](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html)
- [AWS Web Application Firewall](https://docs.aws.amazon.com/waf/latest/developerguide/what-is-aws-waf.html)
- [AWS Cloud Adoption Framework](https://aws.amazon.com/es/cloud-adoption-framework/)
- [Estrategias de migración de AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html)

## Publicación

El sitio no necesita compilación. Para probar la estructura del banco se requiere Node.js.

```sh
node tests/validate-bank.mjs
node tests/exam-core.mjs
python3 -m http.server 8000
```

Abre `http://localhost:8000` para la prueba local.

### GitHub Pages

Sitio publicado en [GitHub Pages](https://kessillox.github.io/cloud-practitioner-study/) desde [Kessillox/cloud-practitioner-study](https://github.com/Kessillox/cloud-practitioner-study). El flujo `.github/workflows/deploy-pages.yml` valida el banco y publica la raíz al actualizar `main`.

### AWS S3 + CloudFront

1. Crea un bucket S3 privado y una distribución CloudFront con Origin Access Control.
2. Configura `index.html` como página predeterminada y autoriza a CloudFront a leer el bucket.
3. Publica los archivos estáticos conservando las rutas de `data/` y `assets/`.
4. Invalida la caché de CloudFront después de actualizar los archivos.

S3 y CloudFront facturan según uso. GitHub Pages permite mantener esta versión estática con un costo mínimo.

ReCoders® 2026 · Autoría · Felipe Kessi Bustos
