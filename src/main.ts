import { bootstrapApplication } from '@angular/platform-browser';
import { provideThemeRuntime } from '@alxarafe/ui-runtime';
import { SHOWCASE_THEMES } from './themes/presentations';
import { ACTIVE_CONTROL } from './themes/active-domain';
import { App } from './app';
bootstrapApplication(App, { providers: provideThemeRuntime(SHOWCASE_THEMES, [ACTIVE_CONTROL])
}).catch((error) => console.error(error));
