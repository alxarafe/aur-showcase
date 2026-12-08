# AUR Showcase — aplicación simulada

Aplicación empresarial simulada Angular 22 independiente, local y bajo Apache-2.0. Usa siete paquetes APF instalados desde `.tgz` y exclusivamente APIs públicas de AUR. Combina listados de maestros en memoria con la ficha Clientes existente; no es un ERP de producción ni un nuevo motor de formularios. AUR no se modifica al ejecutar este proyecto.

## Puesta en marcha

Necesitas un entorno Linux/WSL2 con Bash, Git, herramientas GNU y Docker Engine con contenedores Linux. No necesitas Node.js, npm, Angular
CLI ni Chromium en el host. La primera ejecución descarga imágenes y dependencias.

```bash
cd aur-showcase
./bin/fetch-packages
./bin/check
./bin/dev
```

La pantalla inicial es Inicio; usa **Editar CLI-001** (o Clientes → seleccionar CLI-001) para seguir el recorrido del formulario.

Abre **http://localhost:4200** y termina con Ctrl+C. Puedes usar
`AUR_SHOWCASE_PORT=4300 ./bin/dev`. Los cambios de `src/` se recargan mientras se
ejecuta el servidor; reinícialo después de cambiar dependencias o configuración.

Un clon limpio no contiene los `.tgz`. Desde el directorio que contiene el
checkout `aur-showcase`, prepara AUR como proyecto hermano:

```bash
git clone https://github.com/alxarafe/angular-ui-runtime.git angular-ui-runtime
AUR_COMMIT=$(sed -n 's/^ *"commit": "\([0-9a-f]\{40\}\)",$/\1/p' aur-showcase/package-inventory.json)
git -C angular-ui-runtime checkout --detach "$AUR_COMMIT"
(cd angular-ui-runtime && ./bin/pack)
cd aur-showcase
./bin/fetch-packages
./bin/check
./bin/dev
```

La revisión exacta de AUR se indica en `aurSource.commit` de `package-inventory.json`. El árbol de trabajo debe estar limpio:
los cinco paquetes de tema de AUR incorporan el commit, la huella del árbol y su
estado en sus metadatos de conformidad. El showcase verifica esa procedencia y los hashes.
No se necesita Node.js/npm en el host, fuentes de otras aplicaciones ni claves
GitHub para clonar el repositorio público AUR. No uses main sin fijar, un ZIP sin
metadatos Git ni un árbol con cambios pendientes.

El showcase solo lee `../angular-ui-runtime/artifacts/exports/current/`; nunca ejecuta builds ni
modifica ese checkout. `AUR_ARTIFACTS_DIR=/ruta/a/archivos` permite otra ubicación.
Los paquetes presentes y verificados en `vendor/` permiten trabajar sin AUR.

Las versiones y SHA-256 importados están en `package-inventory.json`. El lockfile
registra los archivos realmente instalados. Una discrepancia de hash detiene el
flujo. Para actualizar deliberadamente la distribución, ejecuta
`./bin/import-packages` con `AUR_FACADE_VERSION`, `AUR_RUNTIME_VERSION` y `AUR_THEME_VERSION`, revisa
inventario y lockfile, y repite `./bin/check`. No son paquetes 0.9.0 y esta tarea
no cambia sus versiones ni los publica.

## Recorrido manual

1. En **Clientes**, edita Código, Nombre, Activo, Fecha de alta y Límite de crédito.
   El importe se conserva como texto decimal exacto, sin redondeo numérico.
2. Recorre **Contacto** y **Direcciones**. Modifica correo, teléfono y notas.
   Añade una dirección, completa sus tres campos y elimina otra fila. Cada fila
   mantiene una clave estable, independiente de su posición y sus etiquetas.
3. Deja Nombre vacío o introduce `-1` en Límite de crédito. Comprueba los mensajes
   junto al campo y en **Revisión de datos**. Pulsa el error de Nombre desde otra
   pestaña: AUR debe abrir Datos generales y enfocar el campo. Al pulsar Guardar
   con errores, se abre automáticamente la pestaña del primer error según el
   orden del layout y se enfoca su campo. La edición ordinaria no mueve el foco.
4. Cambia entre **Default, Alternative, Cyberpunk, Vintage, High Contrast y
   Showcase Custom**. Verifica que los borradores, errores, selección de pestaña
   y estado pendiente se mantienen. Los temas parciales usan el fallback público
   a Default; Showcase Custom sustituye el panel y la presentación del formulario
   mediante los puertos públicos y conserva el resto en Default.
5. Corrige los errores y pulsa **Guardar (simulado)**. Durante la espera, AUR
   bloquea la edición. La aceptación deja una base limpia **solo en memoria**.
6. Edita otra vez y pulsa **Descartar cambios**. Cancela primero: el borrador debe
   permanecer. Confirma después: vuelve a la última base de la sesión.
7. Abre **Diagnóstico de revisión** en la navegación AUR. Es un panel técnico
   separado del formulario final: muestra tema, dirty/clean, validación, guardado,
   eventos, documento actual y los siete paquetes con sus hashes. Selecciona la
   respuesta simulada de rechazo, vuelve al formulario y guarda para revisar su
   feedback. No representa una respuesta de un servidor real.
8. Recarga la página: vuelven los ejemplos iniciales. **No se ha persistido nada**.

## Escritorio y móvil

Revisa a 1440 × 1000 y a 390 × 844, y después en tu dispositivo habitual.
Comprueba legibilidad, foco visible, teclado y Tab, selector de tema, pestañas,
botones, mensajes largos y acceso al resumen. En el móvil, la tabla puede tener
scroll horizontal interno; la página completa no debe desbordarse. Inspecciona
las capturas de los seis temas en `artifacts/desktop-*.png` y
`artifacts/mobile-*.png` y el informe `artifacts/browser-report/index.html`.
Son evidencias candidatas: no equivalen a aprobación visual o accesibilidad total.

`./bin/check` construye Angular e instala realmente los APF, comprueba los siete
hashes, la resolución de dependencias y la ausencia de imports privados/alias,
y prueba en Chromium ambos tamaños: campos, pestañas, filas estables, validación,
navegación a errores, simulación de guardado, descarte, seis temas y consola.

## Cambiar definiciones

No necesitas modificar la plantilla Angular para añadir un campo o una pestaña:

- `src/clientes/fields.ts`: campos, artefactos, etiquetas/ayuda y columnas.
- `src/clientes/layout.ts`: pestañas, secciones, grupos y rutas.
- `src/clientes/values.ts`: valores y filas iniciales.
- `src/clientes/validation.ts`: plan público de validación AUR.
- `src/clientes/contact-validation.ts`: sintaxis de correo y teléfono del consumidor.
- `src/clientes/adapter.ts`: respuesta del adaptador simulado.

Para un campo nuevo, añade su entrada en campos, valor inicial, regla y ruta de
layout. Para una pestaña, añade una entrada de layout con rutas de campos ya
definidos. El componente sigue enviando las intenciones a `DocumentSession` y
proyectando `FormFieldContexts` mediante `bindDocumentEditor`.

## Tema Showcase Custom

Showcase Custom es una **composición parcial de tema de autoría independiente**
que emplea las APIs públicas de los paquetes AUR instalados. No modifica ni
republica AUR. La definición efectiva de `src/themes/presentations.ts` combina
`SHOWCASE_CUSTOM_THEME` con un shell contextual y el control Activo.

| Catálogo público | AUR | Registros de Custom |
| --- | ---: | ---: |
| Presentaciones de componentes | 20 | 20 |
| Claves de editores de valores | 13 | 13 (una implementación guiada por contexto) |
| Artefactos de tema | 14 | 2 (Shell y Panel) |
| Iconos semánticos oficiales | 53 | 0 (respaldo Default) |
| Tokens CSS semánticos | 48 | Opcionales, no registros obligatorios |

- Los puertos de componentes abarcan formularios, pestañas, grupos, textos
  pasivos, rejillas de listado y detalle, menús, presencia y feedback. El editor
  delega las presentaciones adjuntas mediante el outlet público; registrar un
  editor no sustituye todos los artefactos de campo.
- Los otros 12 artefactos y los iconos oficiales recurren a Default cuando se
  solicitan. Default permanece registrado como respaldo técnico, incluso en
  marca blanca. La composición local Cyberpunk aporta barra de comandos,
  pestañas, menús e interruptor; Custom, navegación contextual y Activo
  segmentado. Ambos shells locales admiten los menús tipados de esta aplicación,
  no el árbol de navegación tradicional general.
- `src/main.ts` registra las seis definiciones con `provideThemeRuntime`.
  `activateAllowedTheme` aplica la política del consumidor antes de llamar a
  `ThemeService.activate`; la disponibilidad no es una frontera de seguridad.
- Los estilos pertenecen a los renderers propios y usan tokens públicos cuando
  corresponde. `showcase-owned-heading` identifica los encabezados propios
  que reciben el estilo Custom. SC-05 sigue siendo una excepción temporal de
  dimensionamiento de rejillas, limitada a los cuerpos de respaldo.
- La aplicación conserva sesiones, reglas de negocio y política de consulta.
  AUR conserva validación, semántica exacta, admisión de intenciones, proyección
  retenida y foco/reveal lógico. Los temas solo son responsables de presentación.

Véanse la [guía de conformidad actual](docs/theme-conformance.md) y la
[auditoría arquitectónica](docs/theme-conformance-architectural-audit.md) para
los siete niveles de personalización, las evidencias y los límites pendientes.

## Límites que conviene observar

El editor público muestra estados de valor/borrador y controles de presencia
traducidos al idioma activo. Custom puede sustituir su presentación sin ocultar
la semántica ni las operaciones admitidas. La edición lossless conserva el
contrato público de AUR; los artefactos escalares y los editores son catálogos
distintos. Las etiquetas de filas pueden declararse con la API pública `rowLabel`
cuando se requiere una descripción independiente de la identidad.

El correo acepta direcciones ASCII habituales, como `pepe@dominio.es`,
`pepe.apellido@dominio.com` y `pepe+ventas@empresa.es`. Exige un dominio con punto
con etiquetas válidas y una terminación alfabética de al menos dos caracteres.
Rechaza `pepe`, `pepe@`, `pepe@dominio`, espacios, sufijos incorrectos y puntos
locales consecutivos o en los extremos. No pretende cubrir toda la gramática RFC,
correos Unicode ni verificar que el buzón exista.

El teléfono es opcional: vacío es válido. Si se completa, admite entre 7 y 15
dígitos ASCII, espacios simples entre grupos y un `+` inicial opcional. Acepta
`910000000`, `910 000 000`, `+34 910 000 000` y `+351 912 345 678`. Rechaza letras,
números demasiado cortos, signos arbitrarios, guiones, paréntesis, extensiones y
espacios en los extremos o repetidos. No impone un plan nacional ni verifica la
existencia del número. No se normalizan los valores introducidos.

Estas dos reglas específicas se proyectan en `EditorFeedback`, los mensajes de
campo y el estado combinado de validación. AUR conserva su motor, tipos, reglas
básicas y `DocumentSession`. El diagnóstico permite inspeccionar por separado
el resultado original de AUR y el feedback de contacto. Si falla alguna regla,
no se llama al adaptador ni se acepta el documento.

Guardar registra el intento y marca el envío con `updateFormInteraction`. Tras
el renderizado Angular, usa `FeedbackSummary.focusFirstInvalid()` y
`FormComposition.revealPath()`; si ningún campo admite foco, el resumen queda
como destino accesible mediante `FeedbackSummary.focus()`. No usa temporizadores
ni consultas al DOM, y descarta peticiones de foco obsoletas.

Estas limitaciones se registran como incidencias independientes en `docs/issues/`.
La limitación del patrón de correo se integra ahora mediante dos restricciones
específicas del consumidor, sin duplicar el motor AUR ni crear tipos nuevos. No hay
servidor, persistencia, URP, ARP, ERBAS, diseñador visual ni protocolo de pantallas.

## Licencia y preparación de publicación

El código y la documentación se ofrecen bajo [Apache-2.0](LICENSE), con
[NOTICE](NOTICE) y [atribuciones](THIRD_PARTY_NOTICES.md). `private: true` impide
publicar la aplicación en npm, pero permite compartir el código en GitHub.
No se incluyen archivos APF, dependencias instaladas ni resultados temporales en Git.

La [galería de los seis temas](docs/screenshots/README.md) contiene capturas
representativas de escritorio/móvil con datos ficticios del ejemplo. `./bin/check`
las regenera en `artifacts/gallery/`; deben revisarse antes de actualizar la galería
versionada. No muestran archivos del equipo, consola ni eventos personales.

`./bin/audit` comprueba patrones de credenciales, rutas de usuario, archivos
privados/temporales, metadatos de imágenes, licencia y aislamiento de dependencias.
El [informe de preparación](docs/publication-readiness.md) documenta la procedencia,
las validaciones desde una copia limpia y las limitaciones. Esta tarea prepara
solo un commit local; ningún script crea remotos, hace push ni publica.

## Diversidad real de presentación

Revisa Default, Cyberpunk y Showcase Custom: muestran navegación lateral de
referencia, una barra horizontal y un menú contextual desplegable, respectivamente.
En Activo aparecen checkbox, interruptor y selector segmentado Sí/No. Los tres
cambian el booleano real de la **misma sesión de edición**, no una copia visual.
Se conservan los seis temas, las rutas de valores, el layout, las reglas de
validación, los borradores, las pestañas y el guardado simulado.

Un override de FieldBoolean no modifica por sí solo esta edición documental.
Se ha verificado la ruta FormFieldOutlet → DocumentInput y se ha utilizado el
puerto público alternativo ya existente: una única declaración `kind: 'control'`
para Activo, con dominio `[false, true]`, pasa por DocumentControl. El cambio de
tema solo resuelve su presentación. Para null, absent o raw, AUR muestra su
fallback lossless y conserva el valor y los errores; nunca se convierten en false.
Los controles de borrador y presencia de AUR siguen visibles.

El incremento original no modificó AUR ni sus versiones. El pin actual está en
`package-inventory.json`. El teclado usa
Space en checkbox/interruptor y flechas en el grupo de radios. Se mantienen los
bloqueos, el foco lógico y la navegación a errores. La limitación del reemplazo
directo de FieldBoolean sigue documentada, sin atribuirle capacidades que no tiene.
El [informe técnico](docs/presentation-diversity.md) detalla contratos, pruebas y
límites; la [galería](docs/screenshots/README.md) contiene capturas reales desktop/mobile.

## Internacionalización y presentación regional

La distribución instalada procede del commit limpio de AUR
`78155e8d1461c25ebd92ef0183ebdc07b93489d8`. Se mantienen las versiones; cambian
los archivos, la procedencia, las huellas SHA-256 del inventario y las integridades
SHA-512 del lockfile. Genera los APF con el `bin/pack` oficial y Docker en una
copia limpia independiente. Para una actualización intencionada usa
`AUR_ARTIFACTS_DIR=/ruta/build-limpio/artifacts ./bin/import-packages`; para restaurar
exactamente lo fijado usa `fetch-packages`. Un nombre y una versión iguales no
permiten reutilizar archivos con huellas diferentes.

Showcase configura explícitamente **Español / es-ES** al arrancar. El runtime
conserva sus valores predeterminados English / en-GB. Los selectores accesibles de
la cabecera cambian inmediatamente idioma, locale y tema de forma independiente.
Idiomas: English, Español y Français. Locales: es-ES, en-GB, en-US, fr-FR, de-DE,
hi-IN y ar-EG. Se permite cualquier combinación con los seis temas.

Los catálogos de aplicación tienen 84 claves por idioma en `showcase`; los controles
personalizados tienen cuatro por idioma en `showcase.controls`. `aur-fr.json`
pertenece a Showcase y traduce las 183 claves públicas de AUR, con registro propio
en `aur`. No incorpora francés a los paquetes oficiales. Añade otros idiomas mediante
catálogos en `src/i18n`, registro en `catalogs.ts` y una opción en el selector.
Solo se emplean APIs públicas. Las pruebas comparan claves, parámetros y ramas
plurales con los exports del APF instalado. Una instancia independiente demuestra
el fallback de un catálogo francés parcial; la interfaz francesa principal está
completa.

Se mantienen un catálogo de campos, estructura de layout, plan de validación y
DocumentSession. Los textos se resuelven alrededor del binding ya calculado sin
revalidar. Los errores AUR, los de contacto y el rechazo con descriptor cambian de
idioma después de generarse. El adaptador incluye además el mensaje externo literal
`EXTERNAL DEMO / literal message`, que conserva intencionadamente su texto original.
No se traducen datos, IDs, rutas, claves ni códigos técnicos.

Abre **Ejemplos regionales** para comparar texto documental exacto, edición canónica
y presentación regional: INTEGER superior a Number.MAX_SAFE_INTEGER, DECIMAL con
ceros finales, EUR explícito, porcentajes ratio/porcentaje, DATE, TIME con siete
decimales y DATETIME con offset conservado o conversión explícita a Europe/Madrid.
La tabla contiene ejemplos inmutables; el límite de crédito existente permite
editar realmente el valor exacto y ver su presentación EUR en diagnóstico.
Todo el formateo procede de AurFormatter/AurFormattedValue. No se implementa parsing
regional ni se convierte el importe a Number.

Para reproducir: escribe `1234.` en crédito, cambia idioma/locale y comprueba el
borrador; provoca errores de nombre/correo, guarda y cambia idioma; selecciona
rechazo en diagnóstico, guarda datos ficticios válidos y cambia idioma durante el
guardado; revisa mensajes traducidos y el literal. En ejemplos regionales prueba
hi-IN y ar-EG. El diagnóstico muestra idioma, locale, tema, commit, revisión,
contador de binding, estado dirty y crédito regional. Los cambios de presentación
no añaden eventos funcionales ni peticiones.

Chromium verifica escritorio/móvil, seis temas, DOM, foco/cursor, borradores,
pestañas, filas, errores existentes y guardado pendiente/rechazado. La navegación
contextual conserva su apertura. El formulario no configura selección de listas ni
paginación; no se atribuye esa cobertura a Showcase. Cambiar tema puede sustituir
artefactos; cambiar solo idioma/locale los conserva. Se comprueban nombres
accesibles traducidos y desbordamientos. No se certifican todas las tecnologías de
asistencia ni interfaces RTL: ar-EG solo demuestra numeración regional en una
interfaz LTR. Si Intl no puede conservar exactitud, AUR devuelve el texto canónico.
Consulta [evidencias y límites](docs/i18n-delivery.md) y la
[galería revisada](docs/screenshots/README.md).

La [revisión final de aceptación](docs/i18n-acceptance.md) documenta la corrección
del título reactivo de la pestaña, las leyendas españolas y la ayuda regional,
las pruebas de regresión y los límites de personalización de temas. El título
y el atributo `lang` siguen el idioma seleccionado sin editar el documento.

## Base instalada (AUR-SHOWCASE-BASE-002)

La base actual es AUR `61c02f85b083c1bd4f13641a48d147957ef71639`. La aplicación y las pruebas Node consumen la fachada pública `@alxarafe/aur` (0.1.0-alpha.1); el runtime y los cinco temas oficiales conservan sus versiones. Se mantienen los puntos públicos de Default, Showcase Custom y el cambio de tema en caliente. Los apartados de entregas anteriores documentan bases históricas.

Los siete archivos siguen excluidos de Git por la política de publicación existente. El inventario versiona nombres, SHA-256, procedencia y evidencia de distribución de AUR; el lockfile fija los SRI. AUR exporta ahora en `artifacts/exports/current/`. La importación contrasta la evidencia de los siete paquetes, incluida la fachada, con la procedencia de los temas.

Este repositorio no tiene workflows CI versionados. Los digests Docker de Node y Playwright y la versión de las pruebas de navegador coinciden con la herramienta fijada de AUR. No se añaden funciones empresariales ni se cambian contratos públicos. La verificación cubre la herramienta Angular 22 existente y Chromium en escritorio/móvil.

Adaptaciones de compatibilidad: el catálogo francés incorpora las dos nuevas etiquetas públicas de formulario (185 claves AUR). El control BOOLEAN segmentado local dirige la entrada inicial al radio seleccionado y conserva la navegación nativa posterior con flechas; conserva así el foco al cambiar de tema con la composición instalada, sin cambiar valores del documento.

Verificación (2026-12-06, solo Docker): generación limpia con `bin/pack` de AUR fijado, importación de siete paquetes con peers estrictos, restauración con vendor vacío, instalación APF y comprobaciones de procedencia/exports/resolución única, 11 pruebas Node, compilación de producción y las 34 pruebas Chromium de escritorio/móvil superadas. También pasan `bin/audit` y `git diff --check`. La primera aceptación detectó las etiquetas francesas pendientes y la regresión de foco del radio seleccionado; se corrigieron y pasaron la prueba afectada y toda la batería de navegador sobre la compilación final. Evidencias en `artifacts/`, excluido de Git. Persiste el aviso de Node sobre módulos TypeScript sin tipo declarado, sin fallo. No se certifican otros navegadores, otras versiones Angular, accesibilidad completa ni aprobación del diseño visual.

## Menús tipados y disponibilidad de temas (AUR-SHOWCASE-MENU-001)

Este apartado sustituye las descripciones anteriores de navegación legacy y sus disposiciones en la galería. La referencia AUR sigue siendo `61c02f85b083c1bd4f13641a48d147957ef71639`; no cambian versiones, dependencias ni lockfile.

`src/navigation/menus.ts` proporciona árboles públicos `MenuDefinition`/`MenuItem`, ubicaciones `MenuPlacement` y un resolvedor de acciones consumidor para `MenuSelection`. AUR gestiona admisión, renderizado, jerarquía, ubicaciones y overflow. No se proporciona una segunda navegación legacy.

| Menú | Destinos | Región pública |
| --- | --- | --- |
| Principal (`primary`) | Clientes; jerarquía de Pedidos/Productos simulados | `navigation-before` |
| Herramientas (`secondary`) | Diagnóstico; Formato regional | `topbar-actions` |
| Cuenta (`account`) | Jerarquía de Perfil simulado; Salir simulado deshabilitado | Sin asignación: overflow de AUR |

Los resúmenes nativos permiten desplegar los futuros destinos. Se identifican expresamente como simulaciones y no implementan operaciones empresariales, inicio de sesión ni gestión de cuentas. La selección usa identidades de menú y elemento, independientes del texto traducido. El consumidor rechaza elementos y antecesores deshabilitados, además de las comprobaciones de los controles AUR.

Los shells derivados de Default muestran el menú principal junto al contenido. El shell local Cyberpunk proyecta la región en su barra horizontal; Showcase Custom la proyecta dentro de su región contextual plegable. Ambos conservan las herramientas en la cabecera. `ThemeShellOutlet` mantiene el contenido: cambiar de tema o destino no recrea `DocumentSession` ni el formulario Clientes. Se conservan el destino seleccionado y los despliegues jerárquicos. Cuenta permanece accesible mediante «Más menús» de AUR; Escape cierra el overflow y devuelve el foco al botón de apertura.

Limitaciones reales de esta revisión: los menús tipados usan `MenuView`, propiedad del host, y no los overrides legacy `ThemeArtifact.Navigation`. El shell todavía debe declarar los bindings públicos de presentación legacy (AUR suministra un árbol vacío en modo tipado), sin renderizar navegación legacy. El shell decide las regiones de proyección; ese puerto legacy no permite elegir otro renderizador tipado. La jerarquía utiliza listas y details/summary nativos, no una barra ARIA de aplicación con navegación mediante flechas. Las ubicaciones inexistentes o no disponibles van al overflow obligatorio del host. Ese overflow está fuera del shell reemplazable y no es un popup distinto para cada tema. Las capturas versionadas muestran la navegación anterior y no constituyen aprobación visual de este cambio.

El registro continúa en `src/themes/presentations.ts`. `src/themes/selection-policy.ts` separa disponibilidad contextual, tema inicial, visibilidad del selector y admisión de una preferencia en memoria:

| Configuración | Temas disponibles | Tema inicial | Selector / preferencia |
| --- | --- | --- | --- |
| Desarrollo | Los seis | Default | Visible / en memoria |
| Marca blanca | Showcase Custom (ejemplo corporativo) | Showcase Custom | Oculto / ignorada |
| Selección restringida | Alternative, Cyberpunk, Showcase Custom | Cyberpunk | Visible / en memoria |

«Configuración de temas» en la cabecera permite cambiar de contexto sin recargar. Ejemplos iniciales: `/?themeContext=white-label`, `/?themeContext=restricted`, `/?themeContext=restricted&theme=alternative`. `theme` es una preferencia inicial opcional: solo se acepta si está registrada, permitida y el contexto admite preferencias. Un contexto desconocido usa Desarrollo. Al cambiar de contexto se recupera la última preferencia aceptada si está permitida; en caso contrario se usa el tema inicial configurado. Recargar borra las elecciones en memoria; los parámetros URL siguen siendo entradas explícitas de arranque, no preferencias almacenadas.

Toda activación del consumidor pasa por `activateAllowedTheme` antes de llamar a `ThemeService.activate`. Las solicitudes desconocidas o no permitidas se rechazan y registran sin llamar a AUR, evitando que su fallback por ID desconocido active Default accidentalmente. Default permanece registrado como raíz técnica aunque no figure en el selector. Esta política frontend es de presentación: no es autorización, aislamiento de recursos entre tenants, multi-tenancy ni una frontera de seguridad. Todos los temas siguen cargados; no hay carga dinámica de paquetes, preferencias persistentes, autenticación ni modelo de resellers.

Verificación (2026-12-06, solo Docker): el `./bin/check` final supera restauración/instalación APF y exports públicos, las 16 pruebas Node, compilación de producción y las 40 pruebas Chromium de escritorio/móvil. Se conservan los 34 casos de navegador anteriores; sus selectores legacy y aserciones geométricas responsive se adaptan a los menús tipados manteniendo comprobaciones funcionales, foco, borradores, valores exactos y validación. Los seis casos nuevos cubren jerarquía/destino actual, overflow/Escape/acciones deshabilitadas, los seis shells, políticas sin recrear el formulario, activaciones rechazadas, preferencias iniciales y ausencia de almacenamiento persistente. Pasan la auditoría de publicación existente y `git diff --check`. Las evidencias siguen excluidas en `artifacts/`; no se sustituyen las capturas curadas. Persiste el aviso no fatal de Node sobre módulos sin tipo declarado. No se certifican otros navegadores/versiones Angular, accesibilidad completa ni aprobación del diseño visual.

## Aplicación empresarial simulada (AUR-SHOWCASE-APP-001A)

Este apartado sustituye las descripciones anteriores del arranque y de los destinos empresariales simulados. Ahora se inicia en **Inicio**. Sus indicadores se derivan de los totales y registros activos de los catálogos en memoria; los accesos rápidos abren cada listado o el editor CLI-001 existente. El menú principal tipado incluye Inicio, Clientes y la jerarquía de maestros Proveedores, Familias y Artículos. Se conservan Diagnóstico, Formato regional, overflow de cuenta, los seis temas, ES/EN/FR y las tres políticas de disponibilidad. No se implementan pedidos.

| Catálogo | Semillas deterministas | Interacción |
| --- | --- | --- |
| Clientes | 6, incluido CLI-001 / Taller del Norte | Listado y consulta; CLI-001 abre el editor existente |
| Proveedores | 4 | Listado y consulta |
| Familias | 4 identidades independientes | Listado y consulta; FAM-001 y FAM-002 se describen ambas como «Herramientas» |
| Artículos | 12 | Listado y consulta; enlaces a los maestros de familia y proveedor relacionados |

`src/business/catalogs.ts` contiene registros normalizados y deterministas y consultas locales de datos. Cada artículo almacena `familia_id` y `proveedor_id`, nunca copias de sus descripciones. Estas se resuelven para mostrar, buscar y ordenar. Los filtros de familia/proveedor usan identidad; sus opciones muestran descripción e ID para distinguir familias con igual descripción. La búsqueda compara identidad/descripción propias y descripciones relacionadas, sin distinguir mayúsculas y con normalización Unicode NFC. La ordenación descriptiva es léxica determinista, con desempate ascendente por ID inmutable incluso en orden descendente; no depende del formato regional. Todos los catálogos permiten búsqueda, filtro activo/inactivo/todos, orden por descripción/identidad y páginas de cinco registros. Artículos añade orden ascendente/descendente por descripción de familia y ascendente por descripción de proveedor. Se contemplan resultados vacíos y límites de página.

`CatalogWorkspace` consume `ListGrid`, `ListGridContext`, `ListQuery` y los puertos públicos de selección/rango y paginación instalados. AUR renderiza controles de consulta, tabla, selección múltiple, rangos de teclado y paginación; el showcase solo suministra datos locales y acepta intenciones. No se introduce otro grid, renderizador de consultas ni motor de selección. Los cambios de consulta se aplican inmediatamente y se conserva la acción pública Aplicar. Cambiar búsqueda/filtros vuelve a la primera página. Cada catálogo conserva por separado consulta, página, identidades seleccionadas y registro consultado; la selección se acumula entre páginas y no se comparte entre catálogos. Navegar a un maestro relacionado abre la identidad exacta sin alterar su consulta de listado previa. «Cerrar consulta» vuelve a mostrar solo el listado.

La única `DocumentSession` sigue siendo la sesión existente de CLI-001. Navegar oculta el formulario sin recrearlo, conservando borradores, pestañas, feedback y comportamiento de guardado pendiente y descarte. Se vuelve mediante Clientes → seleccionar CLI-001 o Inicio → Editar CLI-001. Solo un **guardado aceptado y aplicado** proyecta código/nombre/estado/crédito sobre la identidad estable `CLI-001` del listado; los resultados rechazados, bloqueados u obsoletos no lo actualizan. Editar el código no cambia esa identidad inmutable. El resto de clientes y los demás catálogos son de consulta. No se crean espacios multidocumento ni sesiones editables adicionales.

Precios, crédito y existencias se conservan como cadenas canónicas. `GridColumn.valueFormat`, `AurFormattedValue` y el formato público de contadores presentan los valores regionalmente, sin convertirlos a `Number` de JavaScript. ART-001 incluye deliberadamente precio `9007199254740993.1250` y existencias `18446744073709551615` para demostrar precisión y escala; su consulta también muestra esas cadenas exactas. Los indicadores se derivan de las pequeñas colecciones semilla y se actualizan tras aceptar un cambio de estado. Todos los cambios y preferencias permanecen en memoria; recargar restaura las semillas. No hay backend, persistencia real, carga dinámica, mensajería, gráficos, autenticación ni edición multidocumento. La disponibilidad de temas sigue siendo una política de presentación, no seguridad ni aislamiento entre tenants.

No cambian el commit AUR instalado, manifiestos, versiones, lockfiles ni pins Docker/CI. La galería curada existente refleja entregas anteriores; las capturas nuevas de inspección de Inicio/artículos y los informes de navegador se generan únicamente en `artifacts/`, excluido de Git.

La verificación del 2026-12-06 se ejecutó exclusivamente en Docker. Las comprobaciones focalizadas cubrieron normalización, descripciones duplicadas, valores exactos, selección por rango, páginas de cinco, aislamiento de selecciones, navegación a maestros, borradores y guardados aceptados/rechazados. El `./bin/check` final superó restauración/instalación APF y exports públicos, 20 pruebas Node y compilación; pasaron directamente 46 de los 48 casos de navegador. Los otros dos correspondían a la misma aserción legacy de recarga en escritorio/móvil: ahora se abre Inicio, por lo que la prueba debe reabrir CLI-001 antes de comprobar la semilla restaurada. Solo cambió ese paso de navegación de la prueba; su reejecución focalizada pasó 2/2 sobre la compilación de aplicación sin cambios. Quedan cubiertos los 48 casos sin repetir toda la batería. Se conserva el informe completo original en `artifacts/browser-results.json` y el de los casos corregidos en `artifacts/app-001a-reload-results.json`. Se inspeccionaron capturas de Inicio/artículos, incluido el desplazamiento horizontal de la tabla móvil. Persiste el aviso no fatal de Node sobre módulos sin tipo declarado. No se evaluaron otros navegadores/versiones Angular ni certificación completa de accesibilidad.

La auditoría existente `./bin/audit` pasó sobre los 94 archivos versionados; también pasó `git diff --check`. Todas las fuentes, pruebas y documentación necesarias están versionadas; las evidencias generadas y los archivos APF privados siguen excluidos de Git.

## Pedidos y documentos relacionados (AUR-SHOWCASE-APP-001B)

Esta entrega sustituye las afirmaciones de APP-001A «sin pedidos» y «solo CLI-001 editable». Ventas → Pedidos incorpora `ListGrid` público con búsqueda por número/identidad/descripción del cliente, filtro de estado, ordenación estable por número/fecha, páginas de cinco y selección múltiple/por rango controlada. Hay seis pedidos deterministas en memoria. PED-001 abre el editor; los demás son exclusivamente de consulta. Se conservan los cuatro maestros, CLI-001, seis temas, políticas, ES/EN/FR y formatos regionales.

Existen exactamente dos sesiones editables fijas: la `DocumentSession` original de CLI-001 y la de PED-001 en `OrderWorkspace`. Reabrir PED-001 reutiliza esa sesión y el mismo `FormComposition` retenido. La cabecera contiene número, identidad del cliente, fecha, estado y observaciones. La colección pública del formulario renderiza `DetailGrid` con identidad del artículo, cantidad, precio unitario, descuento porcentual e importe calculado de solo lectura. Los selectores proceden de `BusinessStore` y muestran identidad y descripción; el documento almacena las identidades. Cambiar de artículo no sobrescribe un precio negociado. Las filas nuevas reciben claves locales monótonas; las intenciones públicas de alta/baja/movimiento de AUR conservan las identidades supervivientes. No se introduce un gestor documental general.

`src/orders/decimal.ts` emplea coeficientes `BigInt` con signo y contadores enteros acotados de escala. Las magnitudes empresariales nunca pasan por `Number`. La cantidad debe ser positiva (mínimo 0.0001), el precio no negativo y el descuento estar entre 0 y 100; el contrato público `validateField` admite entradas decimales con escala matemática normalizada máxima de cuatro y precisión máxima de 38 (sin notación exponencial). Cálculo y validación comparten `ORDER_DECIMAL_RULES`; los ceros fraccionarios finales no consumen escala matemática y se conserva la grafía documental original. Cada línea calcula `cantidad × precio × (100 − descuento) / 100` y redondea una vez, por mitades hacia arriba, a dos decimales monetarios. El total suma exactamente esos importes redondeados. Por ejemplo, `2 × 10.1250 × 90% = 18.23`; dos líneas independientes de 0.0050 redondeadas suman 0.02. Se conservan magnitudes superiores al rango seguro de Number. Se pueden previsualizar borradores decimales sintácticamente válidos sin sustituir sus entradas documentales sin pérdida; una operación incompleta/inválida o una colección vacía muestra total no disponible, nunca un cero supuesto. Importe y total son proyecciones derivadas, no campos editables/almacenados. El formato público de AUR presenta monedas/fechas regionalmente y se muestra también el total canónico exacto.

El plan declarativo de AUR valida cabecera y líneas, incluida la pertenencia de identidades de cliente/artículo. Una comprobación del showcase exige al menos una línea. `FeedbackSummary` ordena los errores según cabecera/fila/columna del layout y utiliza las APIs públicas de revelado para expandir pestañas y enfocar errores. La edición ordinaria no solicita navegación al error. Las acciones de edición/estructura/guardado se protegen mientras la sesión está bloqueada; el modo de respuesta se captura al enviar. El rechazo simulado añade feedback semántico al número y conserva el borrador. Solo una aceptación aplicada actualiza PED-001 en `BusinessStore.orders`; cambiar el número puede mover el registro a otra página ordenada. El descarte explícito usa `requestDiscard` y confirmación; solo si se permite vuelve a la última base aceptada. Recargar restaura todas las semillas.

| Catálogo semilla independiente | Registros | Relaciones por identidad |
| --- | --- | --- |
| Pedidos | 6 | Clientes y artículos de líneas |
| Albaranes | 3 | `order_ids[]`, `invoice_ids[]` |
| Facturas | 3 | `order_ids[]`, `delivery_ids[]`, total semilla independiente |

PED-001 tiene dos albaranes y dos facturas. ALB-001 referencia PED-001/PED-002 y FAC-001/FAC-002; FAC-002 referencia ALB-001/ALB-002. Los listados relacionados se montan en las pestañas Albaranes y Facturas mediante plantillas `FormSlot` públicas. Seleccionar una fila abre consulta de solo lectura con enlaces explícitos por identidad en ambos sentidos. Volver a PED-001 conserva borrador, claves de líneas reordenadas, pestaña activa y nodo del formulario. Otros pedidos semilla pueden consultarse sin crear sesiones. Fechas e importes de los documentos relacionados son datos independientes: editar/guardar el pedido no genera, modifica, reconcilia ni reparte albaranes/facturas. No hay backend, persistencia, informes ni procesamiento fiscal.

Implementación: `src/orders/model.ts` (documentos/relaciones), `definition.ts` (formulario/esquema públicos), `decimal.ts` (aritmética exacta), `workspace.ts/html` (editor fijo, listado y consulta). Las pruebas anteriores ahora delimitan explícitamente el formulario CLI-001 y sus grids, porque también existe el formulario/listado retenido del pedido. Las ramas de menú Maestros y Ventas se identifican por separado. Estas adaptaciones conservan las aserciones funcionales anteriores. No se modifican fuentes AUR/ARP, contratos públicos, dependencias, versiones, lockfiles, distribución ni pins Docker/CI.

Verificación inicial de APP-001B (2026-12-06, solo Docker, anterior a las correcciones arquitectónicas): tras las pruebas focalizadas se ejecutó un `./bin/check` completo. Pasaron restauración/instalación APF y exports públicos, las 24 pruebas Node y la compilación. En esa ejecución pasaron 56/58 casos de navegador; los dos fallos correspondían a capturar la referencia de la prueba de relaciones antes de que el DOM reflejara la reordenación ya realizada. Después solo cambió la sincronización de esa prueba: espera las claves reordenadas antes de capturar la referencia. Su reejecución escritorio/móvil pasó 2/2 sobre la compilación de aplicación sin cambios, cubriendo los 58 casos sin repetir el comando completo. En aquella fase se generaron los informes completo y focalizado en `artifacts/browser-results.json` y `artifacts/app-001b-relations-results.json`. Ese resultado inicial no constituye una sola ejecución completa verde de 58 pruebas; las ejecuciones posteriores pueden sustituir los informes generados. Persiste el aviso no fatal de Node sobre módulos sin tipo declarado. Se inspeccionaron capturas del editor de líneas, incluido el desplazamiento horizontal móvil. Otros navegadores/versiones Angular, certificación completa de accesibilidad y corrección contable/fiscal de producción quedan fuera de esta entrega simulada.

En la entrega inicial, `./bin/audit` pasó sobre los 101 archivos versionados; pasó `git diff --check`. Todas las fuentes, pruebas y documentación necesarias están versionadas; las evidencias generadas y los archivos APF privados siguen excluidos de Git.

## Aceptación arquitectónica de APP-001B (AUR-AUDIT-ARCH-001)

Aceptación histórica; la distribución y los límites actuales de presentación
se recogen en [CONFORMANCE-001](docs/theme-conformance.md).

Los ocho commits correctivos locales de `8aa86f6` a `aff1161` completan la
revisión del consumidor. La evidencia de entrega anterior es histórica. La fuente
AUR instalada sigue siendo `61c02f85b083c1bd4f13641a48d147957ef71639`; no cambian
versiones, inventario, lockfiles, pins Docker ni contratos públicos del runtime.

- Cálculo decimal y validación pública comparten la regla de admisión. Las
  consultas de solo lectura usan `FormComposition`; las relaciones emplean
  proyecciones públicas de listados y guardar/descartar usa acciones declarativas
  sin sustituir las protecciones de sesión.
- Se delimita el CSS del consumidor y se sustituyen selectores privados por tokens
  públicos donde existe soporte. Las excepciones de rejillas, menús, formularios
  y estados inválidos son temporales explícitas; el runtime necesita puertos de
  presentación interna sustituibles.
- Las consultas inmediatas solo reinician la página ante cambios efectivos.
  Reaplicar la consulta actual conserva página y selección. Véase la
  [política de consultas](docs/list-query-policy.md).
- Se separan plantillas y estilos de componentes; encabezado principal y título
  del navegador siguen la pantalla y el idioma activos. Las pruebas funcionales
  de navegador usan controles accesibles e identidades estables cuando es posible.
  Véanse los [límites de pruebas](docs/browser-test-boundaries.md).

Evidencia de aceptación (2026-12-06, commit de aplicación revisado `aff1161`):
la ejecución completa Docker comunicada supera **58/58** casos de navegador
(Chromium escritorio/móvil, 2,3 minutos). El comando secuencial `bin/check` llega
a Playwright solo después de comprobar paquetes, superar las pruebas Node y
compilar producción. La batería unitaria contiene 29 casos previstos (20 de
APP-001A, cinco de pedidos y cuatro de estado de listados); no se ha aportado por
separado el recuento TAP final exacto. Pasan `git diff --check` y la auditoría de
publicación: 111 archivos versionados, 16 imágenes curadas de galería, aislamiento
de dependencias, metadatos Apache-2.0 y ausencia de patrones detectados de
credenciales/rutas privadas. La revisión del diff acumulado de `b08ede7` a
`aff1161` no identifica cambios bloqueantes del consumidor.

La revisión manual de las 34 capturas PNG generadas aportadas, de escritorio y
móvil, abarca los seis temas, Inicio, catálogos, líneas de pedido, ejemplos
regionales y feedback. No se identifica un bloqueo visual para el demostrador
simulado. Quedan como trabajo de presentación las acciones de apariencia nativa,
la división de etiquetas de selección, el scroll horizontal de rejillas, la altura
de navegación móvil, los bordes anidados, los encabezados repetidos y los
diagnósticos de valores exactos visibles. No se sustituye la galería curada. Las
capturas no constituyen una referencia de comparación píxel a píxel, certificación
WCAG ni prueba de preparación para un ERP comercial. Las evidencias generadas
siguen fuera de Git.

La siguiente evolución arquitectónica corresponde a AUR (puertos de presencia,
menús, formularios, rejillas, feedback y acciones). Los 265 iconos SVG propuestos
por separado no forman parte de esta entrega. No se añaden backend, persistencia
ni semántica contable. Esta documentación registra la aceptación del código
revisado, no afirma que ya se haya publicado, fusionado o liberado.
