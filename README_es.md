# AUR Showcase

[English](README.md)

Explora [Angular UI Runtime (AUR)](https://github.com/alxarafe/angular-ui-runtime) mediante una aplicación empresarial de ejemplo. Consulta clientes y artículos, edita pedidos y documentos relacionados, y cambia el tema, el idioma y los formatos regionales con la aplicación en marcha.

La aplicación utiliza datos ficticios y no necesita base de datos ni backend. Demuestra cómo una misma interfaz empresarial puede utilizar diferentes temas sin reescribir su lógica de negocio.

## Pruébala con Docker

Requisitos: Linux o WSL2, Git, Bash, herramientas GNU, Docker Engine e Internet en la primera ejecución. No necesitas instalar Node.js, npm ni Angular CLI en tu equipo.

**Versión preliminar actual:** los paquetes de AUR aún no están publicados. Un clon nuevo requiere generar una vez la revisión fijada de AUR. El arranque autónomo es un objetivo de la versión 0.9, no una capacidad actual.

Ejecuta estos comandos desde un directorio donde no existan los dos repositorios:

```bash
git clone https://github.com/alxarafe/aur-showcase.git &&
git clone https://github.com/alxarafe/angular-ui-runtime.git &&
AUR_COMMIT=$(sed -n 's/^ *"commit": "\([0-9a-f]\{40\}\)",$/\1/p' aur-showcase/package-inventory.json) &&
git -C angular-ui-runtime checkout --detach "$AUR_COMMIT" &&
(cd angular-ui-runtime && ./bin/pack) &&
cd aur-showcase &&
AUR_ARTIFACTS_DIR="$(realpath ../angular-ui-runtime/artifacts/exports/current)" ./bin/dev
```

Abre <http://localhost:4200>. Detén el proceso con Ctrl+C. En las siguientes ejecuciones, utiliza `./bin/dev` desde el directorio de Showcase.

Empieza por **Editar CLI-001** en Inicio y prueba a cambiar de tema mientras editas un cliente.

## Más información

- [Guía del consumidor](docs/consumer-guide_es.md) · [Capturas y temas](docs/screenshots/README.md)
- [Instalación y desarrollo](docs/getting-started_es.md) · [Documentación](docs/README.md)
- `./bin/check`: pruebas de aplicación y navegador. `./bin/audit`: comprobaciones de publicación.

## Licencia

[Apache-2.0](LICENSE) · [Avisos](NOTICE) · [Atribuciones de terceros](THIRD_PARTY_NOTICES.md)
