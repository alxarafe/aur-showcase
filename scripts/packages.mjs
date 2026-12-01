import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
const ids = ['runtime', 'theme-default', 'theme-alternative', 'theme-cyberpunk', 'theme-vintage', 'theme-high-contrast'];
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const metadata = (path) => JSON.parse(execFileSync('tar', ['-xOzf', path, 'package/package.json'], { encoding: 'utf8' }));
const mode = process.argv[2];
mkdirSync('vendor', { recursive: true });
if (mode === 'fetch') {
    if (!existsSync('package-inventory.json')) throw new Error('Run ./bin/import-packages first. Missing APF files? Generate them with ../angular-ui-runtime/bin/pack.');
    const inventory = JSON.parse(readFileSync('package-inventory.json'));
    for (const pkg of inventory.packages) {
        const local = `vendor/${pkg.archive}`;
        if (!existsSync(local)) {
            const source = `/archives/${pkg.archive}`;
            if (!existsSync(source)) throw new Error(`Missing ${source}. Generate archives with ../angular-ui-runtime/bin/pack, or restore the exact pinned file. AUR_ARTIFACTS_DIR can override the archive directory.`);
            assert.equal(sha(source), pkg.sha256, 'Archive changed under the same version; do not silently replace the pinned distribution');
            copyFileSync(source, local);
        }
        assert.equal(sha(local), pkg.sha256, `SHA-256 mismatch: ${local}`);
    }
    console.log('Six pinned APF files verified.');
} else if (mode === 'import') {
    // Explicit versions prevent stale archives in artifacts/ from being selected by timestamp.
    const packages = ids.map((id) => {
        const version = id === 'runtime' ? process.env.AUR_RUNTIME_VERSION : process.env.AUR_THEME_VERSION;
        assert.match(version, /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?$/);
        const name = `@alxarafe/ui-${id}`;
        const archive = `alxarafe-ui-${id}-${version}.tgz`;
        const source = `/archives/${archive}`;
        if (!existsSync(source)) throw new Error(`Missing ${archive}. Generate the six archives with ../angular-ui-runtime/bin/pack. No AUR source file is modified by this consumer.`);
        const pkg = metadata(source);
        assert.equal(pkg.name, name); assert.equal(pkg.version, version); assert.equal(pkg.private, true);
        assert(pkg.exports['.'].types && pkg.exports['.'].default, 'APF public entry required');
        if (id !== 'runtime') assert.equal(pkg.peerDependencies['@alxarafe/ui-runtime'], process.env.AUR_RUNTIME_VERSION);
        copyFileSync(source, `vendor/${archive}`);
        return { name, version, archive, sha256: sha(source), angularPeer: pkg.peerDependencies['@angular/core'], runtimePeer: pkg.peerDependencies['@alxarafe/ui-runtime'] ?? null };
    });
    const manifest = JSON.parse(readFileSync('package.json'));
    for (const pkg of packages) manifest.dependencies[pkg.name] = `file:vendor/${pkg.archive}`;
    const backups = ['package.json', 'package-lock.json', 'package-inventory.json'].map((path) =>
        [path, existsSync(path) ? readFileSync(path) : undefined]);
    try {
        writeFileSync('package.json', JSON.stringify(manifest, null, 2) + '\n');
        execFileSync('npm', ['install', '--package-lock-only', '--strict-peer-deps', '--no-audit', '--no-fund'], { stdio: 'inherit' });
        writeFileSync('package-inventory.json', JSON.stringify({ packages }, null, 2) + '\n');
    } catch (error) {
        for (const [path, bytes] of backups) {
            if (bytes === undefined) rmSync(path, { force: true }); else writeFileSync(path, bytes);
        }
        throw error;
    }
    console.log('Imported six APF archives; versions and SHA-256 recorded in package-inventory.json.');
} else throw new Error('Expected import or fetch');
