# AUR Showcase — aplicación simulada

Aplicación empresarial simulada Angular 22 independiente, local y bajo Apache-2.0. Usa siete paquetes APF instalados desde `.tgz` y exclusivamente APIs públicas de AUR. Combina listados de maestros en memoria con la ficha Clientes existente; no es un ERP de producción ni un nuevo motor de formularios. AUR no se modifica al ejecutar este proyecto.

## Puesta en marcha

Necesitas un entorno Linux/WSL2 con Bash, Git, herramientas GNU y Docker Engine con contenedores Linux. No necesitas Node.js, npm, Angular
CLI ni Chromium en el host. La primera ejecución descarga imágenes y dependencias.

```bash
cd aur-showcase
./bin/fetch-packages
./bin/dev
```

La pantalla inicial es Inicio; usa **Editar CLI-001** (o Clientes → seleccionar CLI-001) para seguir el recorrido del formulario.

Abre **http://localhost:4200** y termina con Ctrl+C. Puedes usar
`AUR_SHOWCASE_PORT=4300 ./bin/dev`. Los cambios de `src/` se recargan mientras se
ejecuta el servidor; reinícialo después de cambiar dependencias o configuración.

Un clon limpio no contiene los `.tgz`. Desde el directorio que contiene el
checkout `aur-showcase`, prepara AUR como proyecto hermano:

```bash
git clone https://github.com/alxarafe/angular-ui-runtime.git angular-ui-runtime
AUR_COMMIT=$(sed -n 's/^ *"commit": "\([0-9a-f]\{40\}\)",$/\1/p' aur-showcase/package-inventory.json)
git -C angular-ui-runtime checkout --detach "$AUR_COMMIT"
(cd angular-ui-runtime && ./bin/pack)
cd aur-showcase
./bin/fetch-packages
./bin/dev
```

La revisión exacta de AUR se indica en `aurSource.commit` de `package-inventory.json`. El árbol de trabajo debe estar limpio:
los cinco paquetes de tema de AUR incorporan el commit, la huella del árbol y su
estado en sus metadatos de conformidad. El showcase verifica esa procedencia y los hashes.
No se necesita Node.js/npm en el host, fuentes de otras aplicaciones ni claves
GitHub para clonar el repositorio público AUR. No uses main sin fijar, un ZIP sin
metadatos Git ni un árbol con cambios pendientes.

El showcase solo lee `../angular-ui-runtime/artifacts/exports/current/`; nunca ejecuta builds ni
modifica ese checkout. `AUR_ARTIFACTS_DIR=/ruta/a/archivos` permite otra ubicación.
Los paquetes presentes y verificados en `vendor/` permiten trabajar sin AUR.

Las versiones y SHA-256 importados están en `package-inventory.json`. El lockfile
registra los archivos realmente instalados. Una discrepancia de hash detiene el
flujo. Para actualizar deliberadamente la distribución, ejecuta
`./bin/import-packages` con `AUR_ARTIFACTS_DIR` explícito, `AUR_EXPECTED_COMMIT`
(SHA completo obtenido del checkout limpio que se pretende importar),
`AUR_FACADE_VERSION`, `AUR_RUNTIME_VERSION` y `AUR_THEME_VERSION`. Una distribución
de otro commit se rechaza antes de ejecutar npm. Revisa
inventario y lockfile, y repite `./bin/check`. No son paquetes 0.9.0 y esta tarea
no cambia sus versiones ni los publica.
