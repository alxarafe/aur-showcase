import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('application chrome does not branch on the selected official theme', () => {
    const template = read('src/app.html');
    const css = read('src/styles.css');
    // Comparing the selected option is legitimate theme selection, not presentation.
    const composition = template.replace('[selected]="theme.current().id === item.id"', '');
    assert.doesNotMatch(composition, /default-review|theme\.current\(\)\.id\s*(?:===|!==)/);
    assert.doesNotMatch(css, /\.default-review|\.theme-(?:default|alternative|cyberpunk|vintage|high-contrast)\b/);
    assert.match(template, /class="settings-toggle"/);
    assert.match(template, /aria-controls="showcase-settings"/);
    assert.match(css, /\.app-heading\s+\.settings-controls\.settings-open\s*\{/);
});

test('menu placement and menu definitions do not depend on the active theme', () => {
    const app = read('src/app.ts');
    const menus = read('src/navigation/menus.ts');
    assert.match(app, /readonly menuPlacements = computed\(\(\) => showcaseMenuPlacements\(this\.debug\(\), this\.initialOptions\.get\('accountPlacement'\) === 'overflow'\)\);/);
    assert.match(app, /readonly menus = computed\(\(\) => showcaseMenus\(this\.t, this\.screen\(\) === 'catalog' \? this\.catalog\(\) : this\.screen\(\), this\.debug\(\)\)\);/);
    assert.doesNotMatch(menus, /ThemeService|compactAccount|['"](?:default|alternative|cyberpunk|vintage|high-contrast)['"]/);
});
