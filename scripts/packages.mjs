import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync, mkdtempSync, renameSync, lstatSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ids = ['aur', 'runtime', 'theme-default', 'theme-alternative', 'theme-cyberpunk', 'theme-vintage', 'theme-high-contrast'];
const names = ids.map(id => id === 'aur' ? '@alxarafe/aur' : `@alxarafe/ui-${id}`);
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const writeJson = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const sri = path => 'sha512-' + createHash('sha512').update(readFileSync(path)).digest('base64');
const metadata = path => JSON.parse(execFileSync('tar', ['-xOzf', path, 'package/package.json'], { encoding: 'utf8' }));
const upstreamSource = (packages, directory) => {
    const runtime = packages.find(pkg => pkg.name === '@alxarafe/ui-runtime');
    let source;
    for (const pkg of packages.filter(pkg => pkg.name.startsWith('@alxarafe/ui-theme-'))) {
        const evidence = JSON.parse(execFileSync('tar', ['-xOzf', join(directory, pkg.archive), 'package/conformance.json'], { encoding: 'utf8' }));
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
const validateInventory = (inventory, directory) => {
    const { packages, aurSource, distribution } = inventory;
    assert.deepEqual(packages.map(pkg => pkg.name).sort(), [...names].sort());
    assert.deepEqual(distribution.packages.map(pkg => pkg.name).sort(), [...names].sort());
    for (const pkg of packages) {
        assert.match(pkg.version, /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?$/);
        assert.equal(pkg.archive, `${pkg.name.slice(1).replace('/', '-')}-${pkg.version}.tgz`);
        const local = join(directory, pkg.archive);
        const built = distribution.packages.find(entry => entry.name === pkg.name);
        assert.equal(sha(local), pkg.sha256, `SHA-256 mismatch: ${pkg.archive}`);
        assert.equal(built.sha256, pkg.sha256);
        assert.equal(built.integrity, sri(local), `Distribution SRI mismatch: ${pkg.archive}`);
        assert.equal(built.archive, pkg.archive);
        assert.equal(built.version, pkg.version);
    }
    assert.deepEqual(upstreamSource(packages, directory), aurSource);
    assert.equal(distribution.sourceCommit, aurSource.commit);
    assert.equal(distribution.sourceStatus, '');
    assert.equal(distribution.sourceTreeSha256, aurSource.sourceTreeSha256);
};
const validateLock = (inventory, manifest, lock, directory) => {
    for (const pkg of inventory.packages) {
        const spec = `file:vendor/${pkg.archive}`;
        assert.equal(manifest.dependencies[pkg.name], spec);
        assert.equal(lock.packages[''].dependencies[pkg.name], spec);
        const entry = lock.packages[`node_modules/${pkg.name}`];
        assert.equal(entry.version, pkg.version);
        assert.equal(entry.resolved, spec);
        assert.equal(entry.integrity, sri(join(directory, pkg.archive)), `Lock SRI mismatch: ${pkg.archive}`);
    }
};

// Stage on the project filesystem. Roll back synchronous publication failures;
// preserve recovery files if rollback itself fails. This is not a crash journal.
function transaction(root, action) {
    const guard = join(root, '.apf-package-lock');
    mkdirSync(guard); // exclusive: import and fetch cannot overlap
    let stage;
    let preserve = false;
    try {
        stage = mkdtempSync(join(root, '.apf-stage-'));
        mkdirSync(join(stage, 'vendor'));
        const publish = paths => {
            const backup = join(stage, 'backup');
            mkdirSync(backup);
            const previous = paths.map(path => {
                const target = join(root, path);
                const present = existsSync(target);
                if (present) {
                    assert(lstatSync(target).isFile(), `Not a regular file: ${path}`);
                    mkdirSync(dirname(join(backup, path)), { recursive: true });
                    copyFileSync(target, join(backup, path));
                }
                return { path, target, present };
            });
            const applied = [];
            const hadVendor = existsSync(join(root, 'vendor'));
            try {
                mkdirSync(join(root, 'vendor'), { recursive: true });
                for (const entry of previous) {
                    renameSync(join(stage, entry.path), entry.target);
                    applied.push(entry);
                }
            } catch (error) {
                try {
                    for (const entry of applied.reverse()) {
                        if (entry.present) renameSync(join(backup, entry.path), entry.target);
                        else rmSync(entry.target);
                    }
                    if (!hadVendor) rmSync(join(root, 'vendor'), { recursive: true });
                } catch (rollbackError) {
                    preserve = true;
                    throw new AggregateError([error, rollbackError], `APF rollback failed; preserve ${stage} and ${guard} for recovery`);
                }
                throw error;
            }
        };
        return action(stage, publish);
    } finally {
        if (!preserve) {
            if (stage) rmSync(stage, { recursive: true, force: true });
            rmSync(guard, { recursive: true });
        }
    }
}

export function importPackages({ root, archives, versions, expectedCommit, updateLock = stage =>
    execFileSync('npm', ['install', '--package-lock-only', '--strict-peer-deps', '--no-audit', '--no-fund'], { cwd: stage, stdio: 'inherit' }) }) {
    assert.match(expectedCommit ?? '', /^[a-f0-9]{40}$/, 'AUR_EXPECTED_COMMIT must be a full Git commit SHA');
    return transaction(root, (stage, publish) => {
        const distribution = json(join(archives, 'distribution-packages.json'));
        assert.equal(distribution.sourceCommit, expectedCommit, 'Unexpected AUR distribution commit');
        assert.equal(distribution.sourceStatus, '', 'Build AUR from a clean pinned checkout');
        const previousCommit = existsSync(join(root, 'package-inventory.json'))
            ? json(join(root, 'package-inventory.json')).aurSource.commit : null;
        const directory = join(stage, 'vendor');
        const packages = ids.map((id, index) => {
            const version = id === 'aur' ? versions.facade : id === 'runtime' ? versions.runtime : versions.theme;
            assert.match(version, /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?$/);
            const name = names[index];
            const archive = `${name.slice(1).replace('/', '-')}-${version}.tgz`;
            const source = join(archives, archive);
            if (!existsSync(source)) throw new Error(`Missing ${archive}. Generate the seven archives with ../angular-ui-runtime/bin/pack.`);
            const local = join(directory, archive);
            copyFileSync(source, local);
            const pkg = metadata(local);
            assert.equal(pkg.name, name); assert.equal(pkg.version, version); assert.equal(pkg.private, true);
            assert(pkg.exports['.'].types && pkg.exports['.'].default, 'APF public entry required');
            if (id.startsWith('theme-')) assert.equal(pkg.peerDependencies['@alxarafe/ui-runtime'], versions.runtime);
            return { name, version, archive, sha256: sha(local), angularPeer: pkg.peerDependencies['@angular/core'], runtimePeer: pkg.peerDependencies['@alxarafe/ui-runtime'] ?? null };
        });
        const inventory = { aurSource: upstreamSource(packages, directory), distribution, packages };
        validateInventory(inventory, directory);
        assert.equal(inventory.aurSource.commit, expectedCommit, 'Unexpected AUR archive commit');
        const manifest = json(join(root, 'package.json'));
        for (const pkg of packages) manifest.dependencies[pkg.name] = `file:vendor/${pkg.archive}`;
        writeJson(join(stage, 'package.json'), manifest);
        // Refresh the seven APF entries even for unchanged filenames/versions.
        if (existsSync(join(root, 'package-lock.json'))) {
            const lock = json(join(root, 'package-lock.json'));
            for (const pkg of packages) delete lock.packages[`node_modules/${pkg.name}`];
            writeJson(join(stage, 'package-lock.json'), lock);
        }
        updateLock(stage);
        assert.deepEqual(json(join(stage, 'package.json')), manifest, 'npm must preserve the prepared manifest');
        validateInventory(inventory, directory);
        validateLock(inventory, manifest, json(join(stage, 'package-lock.json')), directory);
        writeJson(join(stage, 'package-inventory.json'), inventory);
        publish([...packages.map(pkg => `vendor/${pkg.archive}`), 'package.json', 'package-lock.json', 'package-inventory.json']);
        return { previousCommit, installedCommit: inventory.aurSource.commit };
    });
}

export function fetchPackages({ root, archives }) {
    return transaction(root, (stage, publish) => {
        if (!existsSync(join(root, 'package-inventory.json'))) throw new Error('Run ./bin/import-packages first.');
        const inventory = json(join(root, 'package-inventory.json'));
        const missing = [];
        const directory = join(stage, 'vendor');
        assert.deepEqual(inventory.packages.map(pkg => pkg.name).sort(), [...names].sort());
        for (const pkg of inventory.packages) {
            assert.match(pkg.version, /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?$/);
            assert.equal(pkg.archive, `${pkg.name.slice(1).replace('/', '-')}-${pkg.version}.tgz`);
            const path = `vendor/${pkg.archive}`;
            const local = join(root, path);
            const present = existsSync(local);
            const source = present ? local : join(archives, pkg.archive);
            if (!existsSync(source)) throw new Error(`Missing ${source}. Restore the exact pinned archive or set AUR_ARTIFACTS_DIR.`);
            copyFileSync(source, join(directory, pkg.archive));
            if (!present) missing.push(path);
        }
        validateInventory(inventory, directory);
        validateLock(inventory, json(join(root, 'package.json')), json(join(root, 'package-lock.json')), directory);
        if (missing.length) publish(missing);
    });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    const options = { root: process.cwd(), archives: '/archives' };
    if (process.argv[2] === 'fetch') {
        fetchPackages(options);
        console.log('Seven pinned APF files, lock integrity and clean upstream source verified.');
    } else if (process.argv[2] === 'import') {
        const expectedCommit = process.env.AUR_EXPECTED_COMMIT;
        console.log(`Expected AUR commit: ${expectedCommit ?? '(not set)'}`);
        const result = importPackages({ ...options, expectedCommit, versions: { facade: process.env.AUR_FACADE_VERSION, runtime: process.env.AUR_RUNTIME_VERSION, theme: process.env.AUR_THEME_VERSION } });
        console.log(`Previous AUR commit: ${result.previousCommit ?? '(none)'}`);
        console.log(`Installed AUR commit: ${result.installedCommit}`);
        console.log('Imported seven APF archives; versions and SHA-256 recorded in package-inventory.json.');
    } else throw new Error('Expected import or fetch');
}
