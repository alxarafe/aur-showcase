import { bootstrapApplication } from '@angular/platform-browser';
import { provideThemeRuntime, provideAurI18n } from '@alxarafe/ui-runtime';
import { SHOWCASE_THEMES } from './themes/presentations';
import { ACTIVE_CONTROL } from './themes/active-domain';
import { catalogs } from './i18n/catalogs';
import { App } from './app';
bootstrapApplication(App, { providers: [...provideThemeRuntime(SHOWCASE_THEMES, [ACTIVE_CONTROL]), ...provideAurI18n({ language: 'es', locale: 'es-ES', catalogs })]
}).catch((error) => console.error(error));
