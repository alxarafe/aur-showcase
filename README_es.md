# AUR Showcase — revisión visual

Aplicación de ejemplo Angular 22 independiente, local y bajo Apache-2.0. Usa seis paquetes APF
instalados desde `.tgz`, nunca fuentes de AUR. No es una aplicación empresarial
ni un nuevo motor de formularios. AUR no se modifica al ejecutar este proyecto.

## Puesta en marcha

Necesitas un entorno Linux/WSL2 con Bash, Git, herramientas GNU y Docker Engine con contenedores Linux. No necesitas Node.js, npm, Angular
CLI ni Chromium en el host. La primera ejecución descarga imágenes y dependencias.

```bash
cd aur-showcase
./bin/fetch-packages
./bin/check
./bin/dev
```

Abre **http://localhost:4200** y termina con Ctrl+C. Puedes usar
`AUR_SHOWCASE_PORT=4300 ./bin/dev`. Los cambios de `src/` se recargan mientras se
ejecuta el servidor; reinícialo después de cambiar dependencias o configuración.

Un clon limpio no contiene los `.tgz`. Desde el directorio que contiene el
checkout `aur-showcase`, prepara AUR como proyecto hermano:

```bash
git clone https://github.com/alxarafe/angular-ui-runtime.git angular-ui-runtime
git -C angular-ui-runtime checkout --detach 60bfb69d109c6a75b7cb26c57ece3f6312235b3d
(cd angular-ui-runtime && ./bin/pack)
cd aur-showcase
./bin/fetch-packages
./bin/check
./bin/dev
```

El commit exacto de AUR es `60bfb69d109c6a75b7cb26c57ece3f6312235b3d`. Debe estar limpio:
los cinco paquetes de tema de AUR incorporan el commit, la huella del árbol y su
estado en sus metadatos de conformidad. El showcase verifica esa procedencia y los hashes.
No se necesita Node.js/npm en el host, fuentes de otras aplicaciones ni claves
GitHub para clonar el repositorio público AUR. No uses main sin fijar, un ZIP sin
metadatos Git ni un árbol con cambios pendientes.

El showcase solo lee `../angular-ui-runtime/artifacts/`; nunca ejecuta builds ni
modifica ese checkout. `AUR_ARTIFACTS_DIR=/ruta/a/archivos` permite otra ubicación.
Los paquetes presentes y verificados en `vendor/` permiten trabajar sin AUR.

Las versiones y SHA-256 importados están en `package-inventory.json`. El lockfile
registra los archivos realmente instalados. Una discrepancia de hash detiene el
flujo. Para actualizar deliberadamente la distribución, ejecuta
`./bin/import-packages` con `AUR_RUNTIME_VERSION` y `AUR_THEME_VERSION`, revisa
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
   eventos, documento actual y los seis paquetes con sus hashes. Selecciona la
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

`./bin/check` construye Angular e instala realmente los APF, comprueba los seis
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

El sexto tema se implementa íntegramente en este repositorio. No añade, modifica
ni republica ningún paquete de AUR.

- **Definición.** `src/themes/showcase-custom.ts` exporta
  `SHOWCASE_CUSTOM_THEME`, una `ThemeDefinition` pública con
  `id: 'showcase-custom'`, `cssClass: 'theme-showcase-custom'` y las
  sustituciones que se describen abajo. El panel y la presentación de formulario
  locales son componentes Angular standalone, tal como exigen los contratos
  públicos.
- **Registro.** `src/themes/presentations.ts` compone los seis temas públicos;
  `src/main.ts` los registra junto con la definición del control opcional de Activo
  mediante `provideThemeRuntime`. Las
  entradas de `src/app.ts` solo aportan etiquetas al selector; la activación se
  delega en `ThemeService.activate(id)`.
- **Sustitución de componentes.** `overrides` usa el puerto público
  `ThemeArtifact.Panel` para el contenedor. `components.form` aporta
  `ShowcaseCustomFormPresentation` mediante el puerto público
  `FormPresentation`. `ThemePanelOutlet` y el marco de formulario resuelven estos
  componentes con `ThemeResolver`; los campos, la validación y la sesión siguen
  en `src/app.ts` y `src/clientes/`.
- **Composición y fallback.** La definición base aporta el panel y el marco de
  formulario. La composición local añade un shell contextual, su navegación y
  Activo segmentado. Los demás artefactos conservan el respaldo Default.
  Cyberpunk utiliza una barra de navegación horizontal y un interruptor; Default
  conserva su shell de referencia y un checkbox. No se importa fuente AUR.
- **Estilos.** `src/themes/showcase-custom.css` se importa desde
  `src/styles.css`. AUR aplica la `cssClass` declarada a los hosts del shell y del
  formulario; el CSS local limita su paleta, panel, marco, pestañas, campos, foco
  visible y reglas adaptables a esa clase, sin estilizar `body` ni controles
  ajenos. El panel y el formulario conservan el contenido proyectado, las
  etiquetas, el feedback y el comportamiento de teclado del tema de respaldo.
- **Estado.** Cambiar de tema solo cambia la presentación resuelta. La
  `DocumentSession`, el `FormViewState`, los borradores, los errores y el flujo de
  foco siguen siendo de la aplicación, de modo que se conservan al cambiar de
  tema.

## Límites que conviene observar

El editor público muestra estados `Value`/`Draft`, controles `Unset`/`Set null` y
textos ingleses. No se ocultan ni se sustituyen. La edición lossless utiliza el
puente nativo de AUR; no todas las diferencias de renderizadores escalares entre
temas aparecen en ese puente. Las etiquetas de las filas derivan de sus claves
en el binding actual.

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

No ha sido necesario modificar AUR, sus versiones ni paquetes. El teclado usa
Space en checkbox/interruptor y flechas en el grupo de radios. Se mantienen los
bloqueos, el foco lógico y la navegación a errores. La limitación del reemplazo
directo de FieldBoolean sigue documentada, sin atribuirle capacidades que no tiene.
El [informe técnico](docs/presentation-diversity.md) detalla contratos, pruebas y
límites; la [galería](docs/screenshots/README.md) contiene capturas reales desktop/mobile.
