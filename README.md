# whistletime.com.mx

Landing de Whistle Time: sitio estático (HTML, CSS y JS sin compilar) servido con GitHub Pages.

- `index.html`: la página completa. Hasta el 6 de enero es la edición navideña «La carta y la piñata».
- `navidad/`: estilos, dibujos, animaciones, fuentes y vista previa de esa edición. Para volver a la página anterior, revierte el PR que la agregó.
- `medicion/`: medición de visitas con PostHog, sin cookies. Se enciende al poner el *Project token* en `medicion/medicion.js`; vacío, no se carga ni se envía nada. Antes, el aviso de privacidad de `index.html` tiene que decirlo.
- `img/`: capturas de la app (salen de los goldens de `WhistleTime/Whistle-time`, `apps/field/test/goldens`), logo y vista previa para redes (`og.jpg`).
- `CNAME`: dominio propio. `robots.txt` y `sitemap.xml` para buscadores. `404.html` para rutas que no existen.

Para cambiar algo, edita `index.html` y fusiona a `main`; GitHub Pages publica solo.
