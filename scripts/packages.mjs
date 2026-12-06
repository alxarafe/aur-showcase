import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
const ids = ['aur', 'runtime', 'theme-default', 'theme-alternative', 'theme-cyberpunk', 'theme-vintage', 'theme-high-contrast'];
const sha = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const metadata = (path) => JSON.parse(execFileSync('tar', ['-xOzf', path, 'package/package.json'], { encoding: 'utf8' }));
const upstreamSource = (packages, directory) => {
    const runtime = packages.find((pkg) => pkg.name === '@alxarafe/ui-runtime');
    let source;
    for (const pkg of packages.filter((pkg) => pkg.name.startsWith('@alxarafe/ui-theme-'))) {
        const evidence = JSON.parse(execFileSync('tar', ['-xOzf', `${directory}/${pkg.archive}`, 'package/conformance.json'], { encoding: 'utf8' }));
        assert.equal(evidence.sourceStatus, '', 'Build AUR from a clean pinned checkout');
        assert.match(evidence.sourceCommit, /^[a-f0-9]{40}$/);
        assert.match(evidence.sourceTreeSha256, /^[a-f0-9]{64}$/);
        assert.equal(evidence.runtime.archiveSha256, runtime.sha256);
        const current = { repository: 'https://github.com/alxarafe/angular-ui-runtime.git',
            commit: evidence.sourceCommit, sourceTreeSha256: evidence.sourceTreeSha256 };
        if (source) assert.deepEqual(current, source, 'All seven APF packages must share their source build');
        source = current;
    }
    return source;
};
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
    assert.deepEqual(upstreamSource(inventory.packages, 'vendor'), inventory.aurSource);
    assert.equal(inventory.distribution.sourceCommit, inventory.aurSource.commit);
    assert.equal(inventory.distribution.sourceStatus, '');
    assert.equal(inventory.distribution.sourceTreeSha256, inventory.aurSource.sourceTreeSha256);
    for (const pkg of inventory.packages) assert.equal(inventory.distribution.packages.find((entry) => entry.name === pkg.name)?.sha256, pkg.sha256);
    console.log('Seven pinned APF files and clean upstream source verified.');
} else if (mode === 'import') {
    // Explicit versions prevent stale archives in artifacts/ from being selected by timestamp.
    const packages = ids.map((id) => {
        const version = id === 'aur' ? process.env.AUR_FACADE_VERSION : id === 'runtime' ? process.env.AUR_RUNTIME_VERSION : process.env.AUR_THEME_VERSION;
        assert.match(version, /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?$/);
        const name = id === 'aur' ? '@alxarafe/aur' : `@alxarafe/ui-${id}`;
        const archive = `${name.slice(1).replace('/', '-')}-${version}.tgz`;
        const source = `/archives/${archive}`;
        if (!existsSync(source)) throw new Error(`Missing ${archive}. Generate the seven archives with ../angular-ui-runtime/bin/pack. No AUR source file is modified by this consumer.`);
        const pkg = metadata(source);
        assert.equal(pkg.name, name); assert.equal(pkg.version, version); assert.equal(pkg.private, true);
        assert(pkg.exports['.'].types && pkg.exports['.'].default, 'APF public entry required');
        if (id.startsWith('theme-')) assert.equal(pkg.peerDependencies['@alxarafe/ui-runtime'], process.env.AUR_RUNTIME_VERSION);
        copyFileSync(source, `vendor/${archive}`);
        return { name, version, archive, sha256: sha(source), angularPeer: pkg.peerDependencies['@angular/core'], runtimePeer: pkg.peerDependencies['@alxarafe/ui-runtime'] ?? null };
    });
    const aurSource = upstreamSource(packages, '/archives');
    const distribution = JSON.parse(readFileSync('/archives/distribution-packages.json'));
    assert.equal(distribution.sourceCommit, aurSource.commit);
    assert.equal(distribution.sourceStatus, '');
    assert.equal(distribution.sourceTreeSha256, aurSource.sourceTreeSha256);
    for (const pkg of packages) {
        const built = distribution.packages.find((entry) => entry.name === pkg.name);
        assert.equal(built?.sha256, pkg.sha256);
    }
    const manifest = JSON.parse(readFileSync('package.json'));
    for (const pkg of packages) manifest.dependencies[pkg.name] = `file:vendor/${pkg.archive}`;
    const backups = ['package.json', 'package-lock.json', 'package-inventory.json'].map((path) =>
        [path, existsSync(path) ? readFileSync(path) : undefined]);
    try {
        writeFileSync('package.json', JSON.stringify(manifest, null, 2) + '\n');
        // npm may reuse integrity for unchanged file: paths and versions. Refresh only
        // the seven APF lock entries so an explicit same-version re-import hashes new bytes.
        if (existsSync('package-lock.json')) {
            const lock = JSON.parse(readFileSync('package-lock.json'));
            for (const pkg of packages) delete lock.packages[`node_modules/${pkg.name}`];
            writeFileSync('package-lock.json', JSON.stringify(lock, null, 2) + '\n');
        }
        execFileSync('npm', ['install', '--package-lock-only', '--strict-peer-deps', '--no-audit', '--no-fund'], { stdio: 'inherit' });
        writeFileSync('package-inventory.json', JSON.stringify({ aurSource, distribution, packages }, null, 2) + '\n');
    } catch (error) {
        for (const [path, bytes] of backups) {
            if (bytes === undefined) rmSync(path, { force: true }); else writeFileSync(path, bytes);
        }
        throw error;
    }
    console.log('Imported seven APF archives; versions and SHA-256 recorded in package-inventory.json.');
} else throw new Error('Expected import or fetch');
