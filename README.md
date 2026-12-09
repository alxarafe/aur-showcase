# AUR Showcase

[Español](README_es.md)

A simulated business application for exploring [Angular UI Runtime (AUR)](https://github.com/alxarafe/angular-ui-runtime). Try forms, master-data lists, sales orders, related documents, themes and regional formatting through AUR's public APIs. All data is fictional; there is no backend or production ERP.

## Requirements

Linux/WSL2, Git, Bash, GNU core utilities, Docker Engine and internet access on the first run. No host Node.js, npm or Angular CLI is needed.

## Installation

```bash
git clone https://github.com/alxarafe/aur-showcase.git
cd aur-showcase
```

A clean clone does not include the seven private AUR archives. Follow the [installation guide](docs/getting-started.md#apf-installation-and-provenance) to build the exact pinned AUR revision in a sibling checkout, then run:

```bash
./bin/fetch-packages
```

## Run with Docker

```bash
./bin/dev
```

Open <http://localhost:4200>. Stop with Ctrl+C.

## Tests

```bash
./bin/check
./bin/audit
```

The first command verifies installation, build and browser behavior; the second checks publication hygiene.

## Documentation

- [Documentation index](docs/README.md)
- [Installation and package provenance](docs/getting-started.md)
- [Screenshots and themes](docs/screenshots/README.md)
- [Consumer guide](docs/consumer-guide.md)

## License

[Apache-2.0](LICENSE) · [Notices](NOTICE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
