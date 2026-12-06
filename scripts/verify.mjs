import assert from 'node:assert/strict';
import { readFileSync, realpathSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const inventory = json('package-inventory.json');
const manifest = json('package.json');
const lock = json('package-lock.json');
assert.equal(inventory.packages.length, 7);
assert.equal(new Set(inventory.packages.map((pkg) => pkg.name)).size, 7);
assert.equal(manifest.private, true);
assert.equal(json('tsconfig.json').compilerOptions.paths, undefined, 'No source aliases');
const require = createRequire(import.meta.url);
const evidence = [];
for (const pkg of inventory.packages) {
    const path = realpathSync(`node_modules/${pkg.name}`);
    assert(path.startsWith(resolve('node_modules') + '/'), 'APF must be installed, not source-linked');
    const installed = json(`${path}/package.json`);
    assert.equal(installed.version, pkg.version);
    assert.equal(installed.private, true);
    assert.equal(installed.peerDependencies['@angular/core'], pkg.angularPeer);
    assert.equal(installed.peerDependencies['@alxarafe/ui-runtime'] ?? null, pkg.runtimePeer);
    if (pkg.runtimePeer) assert.equal(pkg.runtimePeer, inventory.packages.find((entry) => entry.name === '@alxarafe/ui-runtime').version);
    assert.equal(manifest.dependencies[pkg.name], `file:vendor/${pkg.archive}`);
    assert.equal(createHash('sha256').update(readFileSync(`vendor/${pkg.archive}`)).digest('hex'), pkg.sha256);
    const integrity = 'sha512-' + createHash('sha512').update(readFileSync(`vendor/${pkg.archive}`)).digest('base64');
    assert.equal(lock.packages[`node_modules/${pkg.name}`].integrity, integrity, 'Lock integrity must match the imported archive bytes');
    const local = createRequire(join(path, 'package.json'));
    assert.equal(local.resolve('@angular/core'), require.resolve('@angular/core'));
    if (pkg.runtimePeer) {
        const conformance = json(`${path}/conformance.json`);
        assert.equal(conformance.sourceCommit, inventory.aurSource.commit);
        assert.equal(conformance.sourceStatus, '');
        assert.equal(conformance.sourceTreeSha256, inventory.aurSource.sourceTreeSha256);
        assert.equal(local.resolve('@alxarafe/ui-runtime'), require.resolve('@alxarafe/ui-runtime'));
        assert(local.resolve(pkg.name + '/theme.css').startsWith(path + '/'));
    }
    if (pkg.name === '@alxarafe/aur') {
        for (const name of ['@alxarafe/ui-runtime', '@alxarafe/ui-theme-default']) {
            assert.equal(installed.dependencies[name], inventory.packages.find((entry) => entry.name === name).version);
            assert.equal(local.resolve(name), require.resolve(name));
        }
        assert(local.resolve(pkg.name + '/theme.css').startsWith(path + '/'));
    }
    for (const condition of ['types', 'default']) assert(installed.exports['.'][condition].startsWith('./'));
    evidence.push({ ...pkg, installedPath: path, publicEntry: installed.exports['.'] });
}
function scan(dir) {
    for (const file of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, file.name);
        if (file.isDirectory()) scan(path);
        else if (/\.(ts|css|html)$/.test(path)) {
            const text = readFileSync(path, 'utf8');
            assert(!/(?:angular-ui-runtime\/|projects\/ui-runtime|packages\/themes)/.test(text), `Private source reference: ${path}`);
            for (const match of text.matchAll(/['"](@alxarafe\/[^'"]+)['"]/g))
                assert(inventory.packages.some((pkg) => match[1] === pkg.name || match[1] === pkg.name + '/theme.css'), `Private package import: ${match[1]}`);
        }
    }
}
scan('src');
const angular = json('node_modules/@angular/core/package.json').version;
assert(angular.startsWith('22.'));
writeFileSync('/artifacts/installed-packages.json', JSON.stringify({ aurSource: inventory.aurSource, angular, packages: evidence, privateSourceImports: false }, null, 2) + '\n');
console.log(`APF INSTALL PASS: seven real archives, SHA-256, public exports, one Angular ${angular}, no source imports or aliases.`);
