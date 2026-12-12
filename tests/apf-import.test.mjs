import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { importPackages, fetchPackages } from '../scripts/packages.mjs';

const version = '0.1.0';
const versions = { facade: version, runtime: version, theme: version };
const names = ['@alxarafe/ui-runtime', '@alxarafe/ui-theme-default', '@alxarafe/ui-theme-alternative', '@alxarafe/ui-theme-cyberpunk', '@alxarafe/ui-theme-vintage', '@alxarafe/ui-theme-high-contrast', '@alxarafe/aur'];
const archive = name => `${name.slice(1).replace('/', '-')}-${version}.tgz`;
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const put = (path, value) => writeFileSync(path, JSON.stringify(value));
const digest = (path, algorithm, encoding) => createHash(algorithm).update(readFileSync(path)).digest(encoding);
function build(base, label, dirty = false) {
    const archives = join(base, label);
    mkdirSync(archives);
    const sourceCommit = label[0].repeat(40);
    const sourceTreeSha256 = label[0].repeat(64);
    let runtimeSha;
    const packages = names.map(name => {
        const work = mkdtempSync(join(base, 'fixture-'));
        mkdirSync(join(work, 'package'));
        const theme = name.includes('ui-theme-');
        put(join(work, 'package/package.json'), { name, version, private: true, exports: { '.': { types: './index.d.ts', default: './index.js' } }, peerDependencies: theme ? { '@alxarafe/ui-runtime': version } : {} });
        writeFileSync(join(work, 'package/index.js'), `// ${label}\n`);
        writeFileSync(join(work, 'package/index.d.ts'), 'export {};\n');
        if (theme) put(join(work, 'package/conformance.json'), { sourceCommit, sourceTreeSha256, sourceStatus: dirty ? ' M source' : '', runtime: { archiveSha256: runtimeSha } });
        const path = join(archives, archive(name));
        execFileSync('tar', ['-czf', path, '-C', work, 'package']);
        const sha256 = digest(path, 'sha256', 'hex');
        if (name === names[0]) runtimeSha = sha256;
        return { name, version, archive: archive(name), sha256, integrity: 'sha512-' + digest(path, 'sha512', 'base64') };
    });
    put(join(archives, 'distribution-packages.json'), { sourceCommit, sourceTreeSha256, sourceStatus: dirty ? ' M source' : '', packages });
    return archives;
}
function fixture(t) {
    const base = mkdtempSync(join(tmpdir(), 'showcase-apf-test-'));
    t.after(() => rmSync(base, { recursive: true, force: true }));
    const root = join(base, 'consumer');
    mkdirSync(root);
    put(join(root, 'package.json'), { name: 'apf-test', version, private: true, dependencies: {} });
    return { base, root, archives: build(base, 'a-old'), versions, expectedCommit: 'a'.repeat(40) };
}
function snapshot(root) {
    const paths = ['package.json', 'package-lock.json', 'package-inventory.json'];
    if (existsSync(join(root, 'vendor'))) paths.push(...readdirSync(join(root, 'vendor')).sort().map(name => `vendor/${name}`));
    return Object.fromEntries(paths.map(path => [path, existsSync(join(root, path)) ? readFileSync(join(root, path)).toString('base64') : null]));
}
const clean = root => assert(!readdirSync(root).some(name => name.startsWith('.apf-')));
const fakeLock = stage => {
    const dependencies = json(join(stage, 'package.json')).dependencies;
    const packages = { '': { dependencies } };
    for (const [name, spec] of Object.entries(dependencies)) {
        packages[`node_modules/${name}`] = { version, resolved: spec, integrity: 'sha512-' + digest(join(stage, spec.slice(5)), 'sha512', 'base64') };
    }
    put(join(stage, 'package-lock.json'), { lockfileVersion: 3, packages });
};

test('real npm imports and reimports different bytes under the same seven filenames', t => {
    const options = fixture(t);
    importPackages(options);
    const first = snapshot(options.root);
    importPackages({ ...options, archives: build(options.base, 'b-new'), expectedCommit: 'b'.repeat(40) });
    assert.notDeepEqual(snapshot(options.root), first);
    assert.equal(json(join(options.root, 'package-inventory.json')).aurSource.commit, 'b'.repeat(40));
    fetchPackages(options); // all local files match new pin, old archives are not used
    clean(options.root);
});
test('missing archive, dirty provenance and bad distribution integrity leave every live byte unchanged', t => {
    const options = fixture(t);
    importPackages({ ...options, updateLock: fakeLock });
    const before = snapshot(options.root);
    const missing = build(options.base, 'b-missing');
    rmSync(join(missing, archive(names[5])));
    const dirty = build(options.base, 'c-dirty', true);
    const bad = build(options.base, 'd-bad');
    const path = join(bad, 'distribution-packages.json');
    const distribution = json(path);
    distribution.packages[0].integrity = 'sha512-invalid';
    put(path, distribution);
    for (const [archives, expectedCommit, expected] of [[missing, 'b'.repeat(40), /Missing/], [dirty, 'c'.repeat(40), /clean pinned/], [bad, 'd'.repeat(40), /Distribution SRI mismatch/]]) {
        assert.throws(() => importPackages({ ...options, archives, expectedCommit, updateLock: () => assert.fail('npm must not run') }), expected);
        assert.deepEqual(snapshot(options.root), before);
        clean(options.root);
    }
});
test('npm failure and stale same-version lock integrity leave every live byte unchanged', t => {
    const options = fixture(t);
    importPackages({ ...options, updateLock: fakeLock });
    const before = snapshot(options.root);
    const archives = build(options.base, 'b-new');
    for (const [updateLock, expected] of [[stage => { fakeLock(stage); throw new Error('npm failed'); }, /npm failed/], [stage => writeFileSync(join(stage, 'package-lock.json'), readFileSync(join(options.root, 'package-lock.json'))), /Lock SRI mismatch/]]) {
        assert.throws(() => importPackages({ ...options, archives, expectedCommit: 'b'.repeat(40), updateLock }), expected);
        assert.deepEqual(snapshot(options.root), before);
        clean(options.root);
    }
});
test('fetch does not partially restore missing archives when a later archive fails verification', t => {
    const options = fixture(t);
    importPackages({ ...options, updateLock: fakeLock });
    const missing = join(options.root, 'vendor', archive('@alxarafe/aur'));
    rmSync(missing);
    const corrupt = join(options.root, 'vendor', archive('@alxarafe/ui-theme-vintage'));
    const original = readFileSync(corrupt);
    writeFileSync(corrupt, 'corrupt');
    const before = snapshot(options.root);
    assert.throws(() => fetchPackages(options), /SHA-256 mismatch/);
    assert.deepEqual(snapshot(options.root), before);
    assert(!existsSync(missing));
    writeFileSync(corrupt, original);
    fetchPackages(options);
    assert(existsSync(missing));
    clean(options.root);
});
test('concurrent writer guard rejects import and fetch without touching existing files', t => {
    const options = fixture(t);
    const before = snapshot(options.root);
    const guard = join(options.root, '.apf-package-lock');
    mkdirSync(guard);
    assert.throws(() => importPackages(options), { code: 'EEXIST' });
    assert.throws(() => fetchPackages(options), { code: 'EEXIST' });
    assert.deepEqual(snapshot(options.root), before);
    assert(existsSync(guard));
});

test('publication failure after replacing two archives rolls back existing and new files', t => {
    const options = fixture(t);
    const archives = build(options.base, 'b-new');
    for (const existing of [false, true]) {
        if (existing) importPackages({ ...options, updateLock: fakeLock });
        const before = snapshot(options.root);
        const rename = fs.renameSync;
        let count = 0;
        const mock = t.mock.method(fs, 'renameSync', (source, target) => {
            if (++count === 3) throw new Error('injected publication failure');
            return rename(source, target);
        });
        syncBuiltinESMExports();
        try {
            assert.throws(() => importPackages({ ...options, archives, expectedCommit: 'b'.repeat(40), updateLock: fakeLock }), /injected publication failure/);
        } finally {
            mock.mock.restore();
            syncBuiltinESMExports();
        }
        assert.deepEqual(snapshot(options.root), before);
        assert.equal(existsSync(join(options.root, 'vendor')), existing);
        clean(options.root);
    }
});


test('import requires the intended full commit and refuses a stale or mislabelled distribution before npm', t => {
    const options = fixture(t);
    importPackages({ ...options, updateLock: fakeLock });
    const before = snapshot(options.root);
    const newer = build(options.base, 'b-new');
    for (const expectedCommit of [undefined, 'a123', 'b'.repeat(40)]) {
        assert.throws(() => importPackages({ ...options, expectedCommit, updateLock: () => assert.fail('npm must not run') }),
            expectedCommit?.length === 40 ? /Unexpected AUR distribution commit/ : /full Git commit SHA/);
        assert.deepEqual(snapshot(options.root), before);
        clean(options.root);
    }
    const distributionPath = join(newer, 'distribution-packages.json');
    const distribution = json(distributionPath);
    distribution.sourceCommit = options.expectedCommit;
    put(distributionPath, distribution);
    assert.throws(() => importPackages({ ...options, archives: newer, updateLock: () => assert.fail('npm must not run') }), /Expected values to be strictly equal/);
    assert.deepEqual(snapshot(options.root), before);
    clean(options.root);
    distribution.sourceCommit = 'b'.repeat(40);
    put(distributionPath, distribution);
    const result = importPackages({ ...options, archives: newer, expectedCommit: distribution.sourceCommit, updateLock: fakeLock });
    assert.deepEqual(result, { previousCommit: options.expectedCommit, installedCommit: distribution.sourceCommit });
    fetchPackages(options); // local verified pin, independent of import expectation
    clean(options.root);
});
