# Sitio de dilangarces.com

## Cambiar textos
- Sobre mí: `src/pages/sobre-mi.astro`, al inicio del archivo.
- Frase del perfil: `src/textos.js`.
- Contacto: `src/pages/contacto.astro`.
- Cada proyecto: `src/proyectos/<nombre>/Pagina.astro` y `datos.js`.

## Proyectos
Cada proyecto tiene su carpeta en `src/proyectos/` con su página, su estilo, su escena y sus `medios/`.
Para agregar uno: copia una carpeta, inclúyela en `src/proyectos/index.js` y crea su archivo en `src/pages/`.

El sonido de Orquesta está en `src/proyectos/orquesta/sonido-pendiente/`. Cuando esté el permiso de la canción, cambia el nombre de esa carpeta a `sonido` y el botón aparece solo.

## Ver y compilar
`npm install` la primera vez. `npm run dev` para verlo mientras se edita. `npm run build` deja el sitio listo en `dist/`.

## Subir
1. Guarda una copia de lo que hay hoy en el hosting, incluido el archivo oculto `.htaccess` si existe. Si existe, se combina con el nuevo, no se reemplaza.
2. Sube todo el contenido de `dist/` a la raíz del dominio (normalmente `public_html`), con los archivos ocultos.
3. No borres `in/` ni `portfolio/`: ahí siguen la página de motos y el juego de la Orquesta.
4. Revisa inicio, los cuatro proyectos, Rockey con micrófono, `/portfolio/orquesta/` e `/in/`.
