# Portfolio de Álvaro Espinosa

Portfolio estático en español, con proyectos seleccionados, fichas individuales, trayectoria laboral, formación e idiomas, certificaciones y habilidades.

## Ejecutar en local

Abre una terminal en esta carpeta y ejecuta:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Después entra en `http://127.0.0.1:8000/`. No necesita instalación de paquetes ni compilación. Si GSAP no está disponible o el navegador solicita movimiento reducido, el contenido y los controles siguen siendo utilizables.

## Archivos principales

| Ruta | Función |
| --- | --- |
| `index.html` | Portada y contenido de perfil |
| `css/portfolio.css` | Estilos de la portada, diseño adaptable y carrusel |
| `js/portfolio.js` | GSAP/ScrollTrigger, frase rotativa, filtro de habilidades y terminal simulada |
| `css/home-refresh.css` | Paleta de secciones, retrato y detalles de portada |
| `js/cert-carousel.js` y `css/cert-carousel.css` | Interacción 3D del carrusel de Formación |
| `conoceme.html` | Perfil personal |
| `js/radio.js` y `assets/radio/` | Lista secuencial de pistas y audio demo original |
| `js/navidad.js` | Saludo navideño y nieve bajo demanda |
| `proyectos/` | Fichas individuales de los proyectos |
| `assets/proyectos/` | Portadas y material de los proyectos |
| `assests/` | Imágenes originales de certificados y otros recursos de la versión anterior |

En la terminal del portfolio, `help` lista los comandos; `projects` muestra los identificadores, `open <id>` desplaza a una tarjeta y `ficha <id>` abre la página de ese proyecto. El carrusel funciona con botones, flechas del teclado y arrastre con ratón o dedo; permite seleccionar cualquier certificado sin reproducción automática.

## Radio

La radio arranca en silencio; el botón de sonido inicia la reproducción por petición del navegador. La siguiente pista entra automáticamente y no hay botón de salto. Para usar música propia o autorizada, coloca los archivos en `assets/radio/` y edita los títulos y rutas del arreglo `tracks` en `js/radio.js`. Las pistas incluidas están marcadas como demo.

## Contacto

- [LinkedIn](https://www.linkedin.com/in/alvaroespinosamontesinos/)
- [GitHub](https://github.com/espinosa-dev)
