# Portafolio de Dilan Garces

> Programo, diseño y aprendo lo que cada proyecto necesita.

Código de mi portafolio. Reúne cuatro proyectos de Ingeniería en Multimedia, y cada uno se cuenta con su propia escena. También muestra las webs que he publicado.

![Portada: los proyectos cuelgan de un riel](docs/inicio.webp)

**Estado:** primera versión en línea en [dilangarces.com](https://dilangarces.com).

[Propósito](#propósito) · [Proyectos](#proyectos) · [Proceso](#proceso) · [Resultado actual](#resultado-actual) · [Cómo trabajar en el sitio](#cómo-trabajar-en-el-sitio) · [Créditos](#créditos)

## Propósito

| | |
|---|---|
| **Para quién** | Clientes potenciales y reclutadores de tecnología e investigación |
| **Qué debe quedar claro** | Que me adapto: puedo resolver lo técnico, cuidar lo visual y liderar un equipo |
| **Cómo lo muestra** | Cada proyecto se vive primero y se explica después |

## Proyectos

| Garimpo | Feelsong |
|---|---|
| ![Recorrido de Garimpo: las nubes se abren y aparece la selva](docs/garimpo.webp) | ![Recorrido de Feelsong entre objetos de música en 3D](docs/feelsong.webp) |
| Encuentra minas ilegales de oro en fotos aéreas de la Amazonía. | Un show que cambia con la emoción de la canción. |
| **Rockey** | **Orquesta** |
| ![Recorrido de Rockey: la cámara baja del estadio a los discos](docs/rockey.webp) | ![Recorrido de Orquesta: los músicos se encienden uno por uno](docs/orquesta.webp) |
| Un juego 3D que se controla con la voz. | Un juego donde diriges la banda. |

| Proyecto | Mi papel | Hecho con |
|---|---|---|
| Garimpo | Preprocesamiento, segmentación, características y clasificación | Python, PyTorch, OpenCV, scikit-learn |
| Feelsong | El tablero y toda la parte visual | Python, scikit-learn, Canvas |
| Rockey | Dirección del equipo, voz, física y unión de los sistemas | TypeScript, Babylon.js, cannon-es, Vosk |
| Orquesta | Coordinación, escenario e interacciones | Unity, Maya |
| [Catering Pro](https://cateringpro.co) | Diseño, estructura y programación | HTML, CSS, JavaScript, Cloudflare Workers |

## Proceso

```mermaid
flowchart LR
  A[Estudiar 15 portafolios] --> B[Probar direcciones de diseño]
  B --> C[Boceto navegable]
  C --> D[Correcciones]
  D --> E[Sitio real]
  E --> F[Ajustes con git]
  F --> G[Publicar]
```

### 1. Elegir una dirección

Para Garimpo probé tres ideas. Elegí **Vuelo** y dejé fuera las otras dos.

| Vuelo, la elegida | Maqueta, descartada | Batea, descartada |
|---|---|---|
| ![Vuelo: nubes sobre la selva](docs/direccion-vuelo.webp) | ![Maqueta: la foto como terreno en 3D](docs/direccion-maqueta.webp) | ![Batea: los píxeles se lavan como oro](docs/direccion-batea.webp) |

### 2. Del boceto al sitio

Los objetos de Feelsong se modelaron de nuevo para que se vieran bien definidos.

| Boceto | Ahora |
|---|---|
| ![Feelsong en el boceto](docs/feelsong-boceto.webp) | ![Feelsong en el sitio](docs/feelsong-ahora.webp) |

### 3. Ajustar lo que no se leía

| Garimpo, antes | Garimpo, ahora |
|---|---|
| ![La selva se veía borrosa y el texto se perdía en las nubes](docs/garimpo-antes.webp) | ![Selva nítida y texto blanco sobre fondo oscuro](docs/garimpo-ahora.webp) |

| Problema | Solución |
|---|---|
| La selva se veía pixelada en pantallas grandes | Una foto real de la Amazonía, ampliada a 3840 px |
| El encabezado y la frase se perdían en las nubes | Las nubes se juntan detrás del título y el texto va sobre selva oscura |
| El encabezado de Rockey se perdía sobre el hielo | Pasa a oscuro cuando llega a esa sección |

<details>
<summary>Ver el encabezado de Rockey sobre el hielo</summary>

![Encabezado oscuro sobre el fondo de hockey](docs/rockey-hielo.webp)

</details>

### 4. Aligerar la imagen de la selva

El navegador muestra primero una versión liviana y después descarga la que necesita la pantalla.

| Descarga de la selva | Antes | Ahora | Ahorro |
|---|---:|---:|---:|
| Primera imagen que aparece | 567 KB | 234 KB | 59 % |
| Total en pantalla normal | 2.596 KB | 871 KB | 66 % |
| Total en pantalla retina | 2.596 KB | 1.459 KB | 44 % |

| Tiempo con internet de 20 Mbps | Antes | Ahora |
|---|---:|---:|
| Primera imagen lista | 1,0 s | 0,5 a 0,6 s |
| Imagen nítida lista, pantalla normal | 1,9 s | 1,1 s |
| Imagen nítida lista, pantalla retina | 1,9 s | 1,5 s |

Son mediciones locales en Chrome con la conexión simulada, a 1440 × 860. En línea pueden cambiar.

## Resultado actual

![El sitio en tamaño de celular](docs/celular.webp)

| Parte | Estado |
|---|---|
| Inicio, Sobre mí, Contacto y cuatro proyectos | Listo |
| Revisión en Chrome, en tamaño de computador y de celular | Listo |
| Rockey con la voz | Funciona en Chrome de computador. En los demás se ve el video |
| Foto definitiva de Sobre mí | Pendiente |
| Juego de Orquesta | Se juega en computador con «Pueblo Feliz», una canción propia, y cinco instrumentos. La página también suena |
| Celular real, Safari y Firefox | Falta probar |
| Publicación en dilangarces.com | Listo |

## Cómo trabajar en el sitio

Hecho con [Astro](https://astro.build), [three.js](https://threejs.org) y WebGL. Necesita Node.js.

| Para | Comando |
|---|---|
| Instalar, la primera vez | `npm install` |
| Ver los cambios mientras edito | `npm run dev` |
| Preparar los archivos finales en `dist/` | `npm run build` |

En Mac, después de preparar los archivos, `Ver el sitio.command` abre el resultado en Chrome.

| Quiero cambiar | Archivo |
|---|---|
| Sobre mí | `src/pages/sobre-mi.astro`, al inicio |
| La frase del perfil | `src/textos.js` |
| Contacto | `src/pages/contacto.astro` |
| Un proyecto | `src/proyectos/<nombre>/Pagina.astro` y `datos.js` |

El sitio está en español (`/`) y en inglés (`/en/`), y abre en el idioma del visitante: el que eligió en el pie; si no, español cuando está entre los idiomas del navegador o cuando el navegador solo dice inglés pero está en un país hispanohablante; en los demás casos, inglés. Cada texto lleva sus dos versiones juntas, como `t("Hola", "Hi")` en las páginas o `di("Hola", "Hi")` en las escenas: al cambiar una, cambia la otra. En `datos.js`, el inglés va en `en`.

<details>
<summary>Agregar un proyecto</summary>

Cada proyecto tiene su carpeta en `src/proyectos/`, con su página, su estilo, su escena y sus `medios/`. Para agregar uno, copia una carpeta, inclúyela en `src/proyectos/index.js` y crea su archivo en `src/pages/` y en `src/pages/en/`.

Una web publicada no necesita página. Copia `src/proyectos/catering-pro/`, cambia las capturas y los datos, e inclúyela en `src/proyectos/index.js`. Su pieza abre la dirección que está en `url`.

</details>

<details>
<summary>Cambiar la música de Orquesta</summary>

La página usa ocho compases por instrumento, en `src/proyectos/orquesta/sonido/`. Cada archivo dura lo mismo y lleva 0,1 s de margen al inicio y al final para que el bucle no se corte. El juego trae sus propias pistas dentro de `public/orquesta/juego/Build/`.

</details>

<details>
<summary>Subir el sitio al hosting</summary>

1. Guarda una copia de lo que hay hoy en el hosting. Si existe un archivo oculto `.htaccess`, se combina con el nuevo, no se reemplaza.
2. Sube todo el contenido de `dist/` a la raíz del dominio, con los archivos ocultos.
3. Revisa el inicio, los cuatro proyectos, Rockey con micrófono y `/orquesta/juego/`.

</details>

## Publicar

Se trabaja en una rama aparte. Al pasar los cambios a `main`, GitHub construye el sitio, sube a dilangarces.com solo los archivos que cambiaron y limpia la caché de Cloudflare.

- Las demás ramas solo se construyen, para detectar errores antes de publicar.
- Para volver a una versión anterior, se revierte el cambio en `main`.
- El proceso solo borra archivos que él mismo subió.
- Los accesos son secretos del repositorio: `FTP_SERVIDOR`, `FTP_USUARIO`, `FTP_CLAVE`, `CLOUDFLARE_ZONA` y `CLOUDFLARE_TOKEN`.

Para usarlo en otro sitio: copiar `publicar/` y `.github/workflows/publicar.yml`, instalar `basic-ftp`, cambiar `publicar/config.json` y crear secretos propios de ese sitio.

## Créditos

- **Garimpo:** con Simón Paipa y Braulio Genés. Fotos de minas: Illegal mining dataset (GoldFever), L. C. Gomes Silva, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- **Selva de Garimpo:** [foto de Odjair Nascimento Baena](https://commons.wikimedia.org/wiki/File:Reserva_Biol%C3%B3gica_do_Uatum%C3%A3_de_n%C3%ADvel_Federal_AmazonFACE_Amazon_Forest_Carbon_Emissions_Odjair_Baena_01.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Se quitó una torre, se repitieron partes y se oscureció el color. Las imágenes `selva-*` conservan esa licencia. Es ambientación, no un resultado del modelo.
- **Feelsong:** Edward trabajó el modelo.
- **Rockey:** con Simón Paipa y David Alvarado. [Código del juego](https://github.com/dilangarces/rockey).
- **Orquesta:** con Linda Quintana, Veronica Cerquera y Juan Moreno. Música: «Pueblo Feliz», producida por Dilan Garces con Google Flow Music.
