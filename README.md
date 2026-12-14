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
| `css/portfolio.css` | Estilos de la portada y diseño adaptable |
| `js/portfolio.js` | GSAP/ScrollTrigger, frase rotativa, filtro de habilidades y terminal simulada |
| `css/home-refresh.css` | Paleta de secciones, retrato y detalles de portada |
| `js/cert-carousel.js` y `css/cert-carousel.css` | Recorrido 3D de certificaciones dentro de Formación |
| `conoceme.html` | Perfil personal |
| `js/radio.js` y `assets/radio/` | Lista secuencial de pistas y audio demo original |
| `js/navidad.js` | Saludo navideño y nieve bajo demanda |
| `proyectos/` | Fichas individuales de los proyectos |
| `assets/proyectos/` | Portadas y capturas agrupadas en una carpeta por proyecto |
| `assets/certificaciones/` | Imágenes originales de certificados |
| `assets/formacion/` | Logos de los centros educativos |
| `assets/documentos/` | Currículum y documentos |
| `assets/identidad/` | Favicon y silueta de Valencia |
| `assets/perfil/` | Retrato del portfolio |

En la terminal del portfolio, `help` lista los comandos; `projects` muestra los identificadores, `open <id>` desplaza a una tarjeta y `ficha <id>` abre la página de ese proyecto. Las certificaciones se despliegan al hacer scroll: vista conjunta, ampliación de la primera tarjeta y giro 3D para pasar de una a otra. La secuencia responde únicamente al desplazamiento de la página. Con movimiento reducido, pantalla baja o sin JavaScript, las cuatro se muestran en una lista estática con sus enlaces originales.

## Terminal y apariencia

Abre la terminal desde la cabecera. `help` describe los comandos; `man ls` explica las opciones de listado. Ejecuta con Intro, completa con Tab y usa las flechas para volver al historial. `theme` lista las paletas de la terminal. También puedes probar `neofetch`, `bird` y `sl`.

El botón de luna o sol cambia el tema de todas las páginas y lo recuerda en este navegador. `colorblind deuteranopia 80` aplica una paleta accesible al 80 %. También puedes elegir `protanopia`, `tritanopia` o `acromatopsia`; `colorblind off` restaura los colores. Es una adaptación visual, no una simulación ni un diagnóstico. Las fotos y las capturas se conservan sin filtros.

## Radio

La radio arranca en silencio. Si el navegador bloquea la reproducción automática, la emisora avanza en silencio con un reloj y se sintoniza en ese punto al pulsar el botón. La siguiente pista entra automáticamente y no hay botón de salto. Para usar música propia o autorizada, coloca los archivos en `assets/radio/` y edita el título, artista y ruta (`title`, `artist`, `file`) de cada pista en el arreglo `tracks` en `js/radio.js`. La radio muestra el título y el artista de la pista actual y los actualiza al pasar a la siguiente. Las pistas incluidas están marcadas como demo.

## Contacto

- [LinkedIn](https://www.linkedin.com/in/alvaroespinosamontesinos/)
- [GitHub](https://github.com/espinosa-dev)

## Setup interactivo

La página `setup.html` ofrece una recreación estilizada del escritorio, con una vista del interior de la torre y fichas navegables con ratón, teclado y toque. El 3D se carga al abrir la página. Las fichas se abren al pulsar el objeto directamente, o desde la lista accesible; si WebGL no está disponible, la lista sigue funcionando. La pizarra guarda sus dibujos solo en el almacenamiento local del navegador. No se incluyen las fotos de referencia.

Edita las fichas en `setup.html`; los modelos se crean con primitivas en `js/setup-scene.js`. Para regenerar el script tras tocar el modelo, ejecuta:

```powershell
npx --yes esbuild@0.25.0 js/setup-scene.js --bundle --minify --format=iife --global-name=PortfolioSetup3D --target=chrome105,firefox105,safari16 --outfile=js/setup.bundle.js
```

Three.js 0.170.0 se conserva localmente con su licencia MIT en `assets/vendor/three/`.

## Árbol de Navidad web

Desde Proyectos → Árbol de Navidad → Abrir el árbol web puedes encender las luces, elegir su color y activar la nieve. Los controles funcionan con teclado y la nieve queda estática si el dispositivo prefiere movimiento reducido. La escena vive fuera del portfolio: [GitHub Pages](https://espinosa-dev.github.io/ArbolNavidadWeb/) · [Repositorio](https://github.com/espinosa-dev/ArbolNavidadWeb).

### Terminal interactiva

La terminal del portfolio está simulada y no tiene acceso al sistema. La ficha de perfil de neofetch se inspira en [Neofetch](https://github.com/dylanaraps/neofetch). Tree dibuja el mapa de la web; ls -a muestra rutas ficticias y pistas; theme arch y theme ambar cambian solo la consola. Tab completa los comandos y argumentos compatibles, las flechas recuperan el historial y Escape cierra la ventana. La decoración animada respeta la preferencia de movimiento reducido.
