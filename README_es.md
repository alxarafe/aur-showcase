# AUR Showcase — revisión visual

Consumidor Angular 22 independiente, privado y local. Usa seis paquetes APF
instalados desde `.tgz`, nunca fuentes de AUR. No es una aplicación empresarial
ni un nuevo motor de formularios. AUR no se modifica al ejecutar este proyecto.

## Puesta en marcha

Necesitas Bash y Docker Engine en ejecución. No necesitas Node.js, npm, Angular
CLI ni Chromium en el host. La primera ejecución descarga imágenes y dependencias.

```bash
cd ~/Desarrollo/Alxarafe/aur-showcase
./bin/fetch-packages
./bin/check
./bin/dev
```

Abre **http://localhost:4200** y termina con Ctrl+C. Puedes usar
`AUR_SHOWCASE_PORT=4300 ./bin/dev`. Los cambios de `src/` se recargan mientras se
ejecuta el servidor; reinícialo después de cambiar dependencias o configuración.

Si faltan paquetes, genéralos desde el checkout de AUR con
`../angular-ui-runtime/bin/pack`. El showcase solo lee los archivos de
`../angular-ui-runtime/artifacts/`; no ejecuta builds ni modifica ese repositorio.
`AUR_ARTIFACTS_DIR=/ruta/absoluta` permite otra ubicación. Los paquetes presentes
en `vendor/` permiten trabajar sin el checkout original.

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
4. Cambia entre **Default, Alternative, Cyberpunk, Vintage y High Contrast**.
   Verifica que los borradores, errores, selección de pestaña y estado pendiente
   se mantienen. Los temas parciales usan el fallback público a Default.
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
las capturas de los cinco temas en `artifacts/desktop-*.png` y
`artifacts/mobile-*.png` y el informe `artifacts/browser-report/index.html`.
Son evidencias candidatas: no equivalen a aprobación visual o accesibilidad total.

`./bin/check` construye Angular e instala realmente los APF, comprueba los seis
hashes, la resolución de dependencias y la ausencia de imports privados/alias,
y prueba en Chromium ambos tamaños: campos, pestañas, filas estables, validación,
navegación a errores, simulación de guardado, descarte, cinco temas y consola.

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
