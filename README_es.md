# AUR Showcase

[English](README.md)

Aplicación empresarial simulada para explorar [Angular UI Runtime (AUR)](https://github.com/alxarafe/angular-ui-runtime). Prueba formularios, listados de maestros, pedidos, documentos relacionados, temas y formatos regionales mediante las APIs públicas de AUR. Todos los datos son ficticios; no hay backend ni ERP de producción.

## Requisitos

Linux/WSL2, Git, Bash, herramientas GNU, Docker Engine y conexión a Internet en la primera ejecución. No necesitas Node.js, npm ni Angular CLI en el equipo.

## Instalación

```bash
git clone https://github.com/alxarafe/aur-showcase.git
cd aur-showcase
```

Un clon limpio no contiene los siete paquetes privados de AUR. Sigue la [guía de instalación](docs/getting-started_es.md) para generar la revisión exacta de AUR en un repositorio hermano y ejecuta:

```bash
./bin/fetch-packages
```

## Arranque con Docker

```bash
./bin/dev
```

Abre <http://localhost:4200>. Detén el proceso con Ctrl+C.

## Pruebas

```bash
./bin/check
./bin/audit
```

El primer comando verifica instalación, compilación y navegador; el segundo revisa los requisitos de publicación.

## Documentación

- [Índice de documentación](docs/README.md)
- [Instalación y procedencia de paquetes](docs/getting-started_es.md)
- [Capturas y temas](docs/screenshots/README.md)
- [Guía del consumidor](docs/consumer-guide_es.md)

## Licencia

[Apache-2.0](LICENSE) · [Avisos](NOTICE) · [Atribuciones de terceros](THIRD_PARTY_NOTICES.md)
