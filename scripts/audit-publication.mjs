import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const files = readFileSync('/artifacts/audit-files', 'utf8').split('\0').filter(Boolean);
const secrets = /(?:sk-proj-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|https?:\/\/[^/\s:]+:[^@\s]+@)/;
const personalPath = /\/(?:home|Users)\/[A-Za-z0-9._-]+|~\/Desarrollo\//;
const forbidden = /(?:^|\/)(?:\.env(?:\..*)?|id_(?:rsa|ed25519)|.*\.(?:pem|key|p12|pfx|tgz|log))$/;
const temporary = /(?:^|\/)(?:artifacts|node_modules|dist|\.angular|tmp|coverage|\.idea|\.vscode)\//;
let images = 0;
for (const name of files) {
    assert(!forbidden.test(name) || name.endsWith('.env.example'), `Private/local file tracked: ${name}`);
    assert(!temporary.test(name), `Generated/temporary file tracked: ${name}`);
    const bytes = readFileSync('/source/' + name);
    if (name.endsWith('.png')) {
        assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
        // Playwright exports pixels; exclude free-text/exif chunks from the public gallery.
        for (let offset = 8; offset < bytes.length;) {
            const length = bytes.readUInt32BE(offset);
            const type = bytes.toString('ascii', offset + 4, offset + 8);
            assert(!['tEXt', 'zTXt', 'iTXt', 'eXIf'].includes(type), `Image metadata: ${name}`);
            offset += 12 + length;
        }
        images++; continue;
    }
    const text = bytes.toString('utf8');
    assert(!secrets.test(text), `Credential-like content: ${name}`);
    assert(!personalPath.test(text), `Personal workstation path: ${name}`);
}
assert(!secrets.test(readFileSync('/artifacts/audit-history', 'utf8')), 'Credential-like content in Git patches');
for (const manifest of ['package.json', 'tests/package.json']) {
    const pkg = JSON.parse(readFileSync('/source/' + manifest));
    assert.equal(pkg.private, true);
    assert.equal(pkg.license, 'Apache-2.0');
    assert(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some((name) => /(?:^|[-/@])(arp|urp|erbas)(?:$|[-/])/.test(name)), 'Unexpected application/protocol dependency');
}
assert.equal(images, 16, 'Expected six themes plus translated feedback and regional examples on desktop/mobile');
const result = { trackedFiles: files.length, galleryImages: images, credentialPatterns: 'none',
    personalWorkstationPaths: 'none', trackedTemporaryOrPrivateFiles: 'none', historyCredentialPatterns: 'none',
    dependencyIsolation: 'passed', licenseMetadata: 'Apache-2.0',
    limits: 'Pattern scan plus manual source/image review; Git author metadata is retained. Fictional fixtures are not real customer data.' };
writeFileSync('/artifacts/publication-audit.json', JSON.stringify(result, null, 2) + '\n');
console.log('PUBLICATION AUDIT PASS: ' + JSON.stringify(result));
