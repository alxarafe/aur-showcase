import { bootstrapApplication } from '@angular/platform-browser';
import { provideThemeRuntime, provideAurI18n } from '@alxarafe/aur';
import { SHOWCASE_THEMES } from './themes/presentations';
import { catalogs } from './i18n/catalogs';
import { Entry } from './entry';
bootstrapApplication(Entry, { providers: [...provideThemeRuntime(SHOWCASE_THEMES), ...provideAurI18n({ language: 'es', locale: 'es-ES', catalogs })]
}).catch((error) => console.error(error));
