# AUR Showcase

[Español](README_es.md)

Explore [Angular UI Runtime (AUR)](https://github.com/alxarafe/angular-ui-runtime) through a sample business application. Browse customers and products, edit orders and related records, and change the theme, language and regional formats while the application is running.

The application uses fictional data and requires no database or backend. It demonstrates how the same business interface can use different themes without rewriting its business logic.

## Try it with Docker

Requirements: Linux or WSL2, Git, Bash, GNU utilities, Docker Engine and internet access on the first run. No host Node.js, npm or Angular CLI is required.

**Current prerelease:** the AUR packages are not published yet. A fresh clone requires building the pinned AUR revision once. Standalone startup is a goal for the 0.9 release, not a current capability.

Run the following from a directory where neither repository exists:

```bash
git clone https://github.com/alxarafe/aur-showcase.git &&
git clone https://github.com/alxarafe/angular-ui-runtime.git &&
AUR_COMMIT=$(sed -n 's/^ *"commit": "\([0-9a-f]\{40\}\)",$/\1/p' aur-showcase/package-inventory.json) &&
git -C angular-ui-runtime checkout --detach "$AUR_COMMIT" &&
(cd angular-ui-runtime && ./bin/pack) &&
cd aur-showcase &&
AUR_ARTIFACTS_DIR="$(realpath ../angular-ui-runtime/artifacts/exports/current)" ./bin/dev
```

Open <http://localhost:4200>. Stop with Ctrl+C. On later runs, use `./bin/dev` from the Showcase directory.

Start with **Edit CLI-001** on the home screen and try changing the theme while editing a customer.

## Learn more

- [Consumer guide](docs/consumer-guide.md) · [Screenshots and themes](docs/screenshots/README.md)
- [Installation and development](docs/getting-started.md) · [Documentation](docs/README.md)
- `./bin/check`: application and browser tests. `./bin/audit`: publication hygiene checks.

## License

[Apache-2.0](LICENSE) · [Notices](NOTICE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
