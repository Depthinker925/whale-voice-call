
---
## Whale Voice Call

Whale Voice Call es un plugin de voz en tiempo real tipo llamada telefónica para DeepSeek Harness: reconoce la voz con SenseVoice en el equipo, sintetiza la voz en la nube de DeepSeek, muestra a la chica ballena Live2D en la sesión y admite persona personalizable, memoria por capas, tarjetas diarias de diario de llamada y acceso de solo lectura a archivos y exploración de directorios

[简体中文](../../../README.md) | [English](../en/README.md) | [日本語](../ja/README.md) | [Español](../es/README.md) | [Français](../fr/README.md) | [Deutsch](../de/README.md) | [Русский](../ru/README.md) | [Português (Brasil)](../pt/README.md)

[Registro de cambios](CHANGELOG.md)

---
## Funciones del plugin

- **Conversación de voz tipo llamada telefónica**: manos libres automático o pulsar para hablar, reconocimiento local en tiempo real, reproducción del audio sintetizado en la nube, mostrar u ocultar la conversación libremente, con temporizador de llamada y sonido al colgar
- **Lectura de archivos por la IA**: acceso de solo lectura a archivos en cuatro niveles: deshabilitada, solo el espacio de trabajo (predeterminado), carpeta seleccionada y todo permitido; la IA decide por sí misma, según lo necesite, si leer archivos o listar los nombres de archivo de un directorio, y no puede crear, modificar ni eliminar archivos
- **Optimización del chat**: en la parte superior de la página de ajustes hay un semáforo «Optimizar chat» que detecta si dsh-purge está instalado en el equipo; si no lo está, es necesario escribir «我清楚我在做什么» en el diálogo de advertencia para confirmar, y después el plugin elige, según el entorno de red, el canal oficial de GitHub o un espejo para descargar el tgz de releases e instalarlo; una vez instalado, se avisa de que hay que activar el preajuste «Whale Voice Call» en «Preajuste - Ámbito de aplicación» de Purge
- **Persona y memoria**: persona predeterminada «大肥鱼» (Dafeiyu) integrada, edición de la persona, interruptor de estilo coloquial, memoria automática y restauración con un solo clic
- **Expresión natural de sí misma**: las indicaciones al modelo se enuncian directamente desde su propia identidad y perspectiva, sin guiarse ya por marcos de actuación como «indicación de persona» o «mantener el personaje»; las indicaciones de llamada, apertura, silencio, continuación tras colgar y diario parten de forma unificada de su propia perspectiva; se conservan las explicaciones de las capacidades reales, y el texto de la persona guardada y las etiquetas de la página de ajustes no cambian
- **Escenario Live2D**: modelo Live2D de Dafeiyu integrado; la respiración, la escucha, las formas de la boca al hablar y las expresiones cambian con la llamada
- **Tarjetas de diario de llamada**: cada día a las 22:00 se genera una tarjeta a partir de la conversación real; seis estilos disponibles y descarga de la imagen
- **Detalles de compañía**: continuación autónoma por texto tras colgar, apertura proactiva a los 5 segundos de conectar, juicio privado durante el silencio y opción de silenciar las notificaciones de sesión de los plugins de DSH
- **Modo de restauración**: la sección «Llamada y voz» de los ajustes detecta automáticamente los modos de sesión disponibles del DSH actual (modo agente, modo chat, modo tradicional/estándar, modo minimalista y otros preajustes de plugins); al seleccionar una sesión existente de Whale Voice Call se vuelve al modo elegido con un solo clic; tras restaurar se libera el bloqueo del nivel de pensamiento y se restablece Max según el valor predeterminado del modelo, mientras que en el modo Whale Voice Call sigue fijo en off
- **Reintento ante fallo de actualización**: el aviso de fallo de actualización añade «Reintentar»; al reintentar se vuelven a sondear las rutas y se elige automáticamente el mejor canal, y se conservan la descarga manual y el cierre
- **Expresión sin sabor a IA**: restricciones de estilo coloquial e indicaciones de identidad propia integradas; con el interruptor «Habla como un humano con frases cortas y coloquiales» activado, el chat normal usa de forma natural principalmente dos o tres frases cortas, y la cantidad de palabras la determinan la persona, la memoria y la situación, sin un límite estricto, y puede hablar más de forma natural cuando haga falta; cuando está desactivado, responde de forma natural al estilo de un asistente normal, sin forzar la brevedad; durante la llamada se conservan la persona completa, la memoria y la conversación con una caché estable para reducir el coste, y el registro original de la conversación se guarda íntegro
- **Acceso desde el móvil**: detecta **dsh-pocket** en el equipo y ofrece una entrada de acceso directo HTTPS local en Windows / Linux / macOS; las páginas HTTPS pueden usar directamente el micrófono del móvil y ya no usan la cámara; la entrada HTTP por red local guía a la entrada segura HTTPS y también se pueden usar archivos de grabación del sistema
---
## Interfaz real

| Interfaz de llamada: chica ballena Live2D          |
| --------------------------------------------- |
| ![Interfaz de llamada](../../../artifacts/ui-call-live2d-round4.webp) |

| Corporativo minimalista | Cianotipo | Geometría audaz | Cristal esmerilado | Retro Futuro | Estética VHS |
| --- | --- | --- | --- | --- | --- |
| ![Corporativo minimalista](../../../artifacts/style-samples/corporate.png) | ![Cianotipo](../../../artifacts/style-samples/cyanotype.png) | ![Geometría audaz](../../../artifacts/style-samples/geometric.png) | ![Cristal esmerilado macOS](../../../artifacts/style-samples/macos.png) | ![Outrun Retro Futuro](../../../artifacts/style-samples/outrun.png) | ![Estética VHS](../../../artifacts/style-samples/vhs.png) |

---
## Guía de uso y funcionamiento

> Nota: se recomienda conectarse a la red de China continental para mejorar la velocidad de la `síntesis en la nube de DeepSeek`
### Iniciar una llamada
- **Las sesiones que usan el preajuste Whale Voice Call** muestran una entrada de teléfono en el selector de modelo
- En el equipo local y en las páginas HTTPS se usa por defecto el micrófono del navegador; durante la llamada puedes cambiar entre estos 2 modos
	1. **Manos libres automático**: conversación en tiempo real; la intervención se envía tras una pausa de unos 700 ms
	2. **Pulsar para hablar**: pulsa para empezar a grabar y pulsa de nuevo para detener y enviar la intervención
- El texto de la llamada, el temporizador y el personaje Live2D se muestran sincronizados; en los ajustes puedes activar «Ocultar el contenido hablado durante la llamada» para una mayor inmersión
### Cómo funciona la llamada
1. El navegador captura PCM mono a 16 kHz y lo entrega al `sensevoice-local` local para su reconocimiento; la voz se escribe en la sesión seleccionada como mensajes de usuario normales, y la respuesta de la IA usa el modelo de la sesión y se guarda como mensajes de asistente normales
2. La respuesta se limpia y queda como texto plano adecuado para leer en voz alta; la `nube de DeepSeek` la sintetiza de una vez y después se reproduce; los subtítulos aparecen carácter a carácter al ritmo del audio; si la síntesis falla o no hay conexión, se muestra un aviso y se conserva el texto
- Las sesiones de Whale Voice Call tienen el pensamiento siempre desactivado (`off`) para reducir la espera y el coste
- **Ventana de contexto**: al iniciar la llamada se fija el prompt de sistema completo de persona y memoria de esa llamada, y durante la llamada se conserva la conversación completa; solo cuando se superan unos 200 mensajes se recorta de una vez, evitando el recorte deslizante en cada turno que invalida la caché; el prompt de sistema antiguo se sustituye por el completo más reciente
- **Barra de progreso de espera**: aparece 0.5 segundos después de enviar el mensaje y se impulsa con el número real de caracteres del LLM generados y los bytes de TTS; en esperas largas sigue avanzando despacio sin detenerse; cuando el audio está listo se reproduce toda la animación de cierre, que es independiente del modelo y del audio y no ralentiza la respuesta
- **Iniciativa y silencio**: si no has hablado a los 5 segundos de conectar, toma la iniciativa; desde la última vez que habló el usuario, una llamada privada a los 30/60/120 segundos decide si hablar
- **Continuación tras colgar**: tras colgar, la IA puede decidir por sí misma si envía un breve mensaje de texto en tu sesión para continuar la conversación
### Lectura de archivos por la IA
- Los ajustes ofrecen cuatro niveles de alcance de acceso: **deshabilitada → solo el espacio de trabajo (predeterminado) → carpeta seleccionada → todo permitido**
- Solo se habilitan las herramientas de solo lectura `read` y `list_dir` (`read` lee texto UTF-8, sujeto a límites de número de líneas, longitud por línea y bytes; `list_dir` solo devuelve los nombres y tipos de archivo de un directorio, con profundidad opcional de 1 a 3 y omite los elementos ocultos de forma predeterminada); escritura, edición, parches, terminal, ejecución de código, control del escritorio, manejo del navegador, subagentes y otras herramientas de plugins permanecen siempre deshabilitadas
- La IA decide por sí misma si leer archivos o listar directorios, sin necesidad de confirmación del usuario en cada caso; solo lo hace cuando realmente lo necesita y no en charlas sin relación con el tema
- El modo de espacio de trabajo toma como límite el directorio de trabajo de la sesión actual; el modo de carpeta seleccionada exige una ruta absoluta existente (se admite el prefijo `~`) y solo permite archivos y directorios dentro de esa carpeta; las rutas se resuelven por ruta real, lo que evita salirse de los límites a través de enlaces simbólicos o `..`, y al listar un directorio nunca se siguen enlaces simbólicos; el modo todo permitido puede leer cualquier archivo de texto o directorio al que el proceso de DSH tenga permiso de acceso
- La lectura de archivos y la exploración de directorios las ejecuta DSH en el equipo, y el contenido leído entra en el contexto del modelo seleccionado; el plugin no modifica archivos ni guarda copias de lo leído
### Persona, memoria y estilo coloquial
- **Persona predeterminada**: recopilada a partir de diseños de chicas IA creados por la comunidad; puedes reescribirla libremente en la página «Persona»
- **Autoexpresión**: el prompt se enuncia directamente como «quién eres», sin pedir al modelo que «interprete» o «mantenga el personaje»; cuando se le pregunta directamente responde con naturalidad desde su propia perspectiva y, si se trata de capacidades reales y herramientas, lo explica con sinceridad; el prompt no inyecta avisos adicionales de seguridad ni de confidencialidad, que quedan a la propia revisión del modelo y a la política de herramientas en tiempo de ejecución
- **Interruptor de estilo coloquial**: activado por defecto; al desactivarlo se acerca más a la forma de expresarse de un asistente de IA normal
- **Memoria automática**: se guarda por defecto en `%USERPROFILE%\.dsh\whale-voice-call\memory.md`, y puede cambiarse por cualquier archivo local `.md / .markdown / .txt`; se almacena por capas: memoria central, detalle del día `[YYYY-MM-DD HH:MM:SS]`, una frase al día `[YYYY-MM-DD]` y una frase al mes `[YYYY-MM]`; al final del día y del mes se comprime automáticamente, y el detalle original del día se archiva en `memory-archive\` del mismo directorio; la zona de memoria escrita a mano no se reescribe automáticamente
### Modo de restauración y reintento de actualización
- **Modo de restauración**: Ajustes → Llamada y voz detecta automáticamente los modos de sesión disponibles del DSH actual y enumera las sesiones existentes de Whale Voice Call; tras seleccionar una, se vuelve al modo elegido con un solo clic y, al mismo tiempo, se eliminan el prompt, las restricciones de herramientas y el bloqueo del nivel de pensamiento del modo Whale Voice Call, y se restablece Max según el valor predeterminado del modelo (DeepSeek admite Max); dentro del modo Whale Voice Call sigue fijo en off
- **Reintento de actualización**: el aviso de fallo de actualización ofrece «Reintentar», que vuelve a sondear las rutas y elige automáticamente el mejor canal; también se puede descargar manualmente o cerrar el aviso
### Live2D de Dafeiyu
- Arte original y separación: @[神宫凉子](https://space.bilibili.com/13737731)
- Modelado Live2D: @[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
### Tarjetas diarias
- Cada día a las **22:00** se genera una tarjeta artística para cada sesión con registro de conversación real de ese día; la generación se puede desactivar en los ajustes o lanzar a mano; si DSH no está conectado, se completa en el siguiente arranque
- Seis estilos disponibles: *Corporativo minimalista, Cianotipo, Estética VHS, Geometría audaz, Retro Futuro Outrun, Cristal esmerilado macOS*
- La biblioteca de tarjetas admite `carrusel`, `vista previa`, `descargar PNG / SVG` y `eliminar`
### Silenciar notificaciones
- Al activar «Interceptar las ventanas emergentes de otros plugins», las sesiones de Whale Voice Call se silencian temporalmente en los plugins de notificaciones de DSH
- Plugins compatibles actualmente: `dsh-notify-me`

---
## Instalación

```bash
dsh plugin --profile web add whale-voice-call
```

- **Versión de DSH**: requiere `>=0.2.3-alpha.3`; adaptado a las diferencias de interfaz de la versión 0.2.3 a la 0.4.x, y probado su carga en DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 y 0.4.1-alpha.1; las versiones anteriores no incluyen el servicio de síntesis de voz y no permiten usar la funcionalidad completa de llamada

Este proyecto autoriza a [DSH Plugin](https://dsh-plugin.org/) a incluir este repositorio y mostrar en ese sitio la información del plugin

---
## Acceso desde el móvil
Plugin compatible: `dsh-pocket`
- La entrada está en la pestaña «Acceso desde el móvil» de los ajustes (a la izquierda de «Acerca de»)
- Detecta automáticamente si `dsh-pocket` está instalado en este equipo; si no lo está, se puede descargar con un solo clic desde la página; si la instalación automática no está disponible, se abrirá la página de la última release de GitHub para descargarlo manualmente
- Detecta automáticamente el estado de los interruptores de acceso por red local y de acceso público de `dsh-pocket`; si no están activados, avisa de que hay que activarlos en los ajustes de `dsh-pocket`
- Cuando el acceso por red local está activado, se ofrecen enlaces copiables a la dirección de red local de `dsh-pocket` y a la entrada HTTPS local
	- La entrada HTTPS local usa por defecto `https://<IP de la red local>:3443` (si el puerto está ocupado, se avanza automáticamente desde el 3443) y reenvía el tráfico del móvil al puerto **3081** del `dsh-pocket` del equipo (en dsh-pocket puede usarse otro `proxyPort`); en el navegador del móvil, abre el enlace HTTPS para poder abrir el micrófono desde la web; no uses directamente HTTP 3081 como dirección para abrir el micrófono
	- El certificado HTTPS local lo genera automáticamente el plugin con Node.js en Windows, Linux y macOS; tras abrir la dirección HTTPS y permitir el aviso del certificado local, se puede usar directamente el micrófono del móvil, y la página se adapta con un diseño centrado para móvil
	- Al acceder por la entrada HTTP, al iniciar la llamada se avisará de que hay que cambiar a la entrada segura HTTPS, no se abrirá la cámara y también se pueden usar archivos de grabación del sistema
- Cuando el acceso público está activado, se muestra la dirección de acceso público de `dsh-pocket` y se permite copiarla; la dirección pública y la contraseña de acceso las gestiona `dsh-pocket`

> En el móvil, Live2D está activado por defecto; antes de cargarlo se comprueban WebGL2 y las especificaciones de texturas; si no se cumplen, se recurre a la ilustración estática
---
## Costes, privacidad y datos
- **Referencia de coste**: **una llamada de 30 minutos cuesta unos 1.31 yuanes** (con el descuento por tiempo limitado, unos 0.68 yuanes; sin incluir gastos adicionales como las búsquedas; el importe real se rige por la factura oficial de DeepSeek)
- **Síntesis en la nube**: el texto de las respuestas se envía a la síntesis en la nube de DeepSeek y se factura por caracteres facturables; el coste final se rige por la factura oficial de DeepSeek
- **Llamadas adicionales al modelo**: extracción de memoria tras cada respuesta, organización y resumen de memoria al final de cada día/mes, reescritura de idioma cuando es necesaria en cada turno, decisión de continuación por texto tras cada cuelgue y Diary al generar las tarjetas diarias *(en todas estas llamadas se desactiva explícitamente el pensamiento)*
- **Datos locales** *(por defecto en `%USERPROFILE%\.dsh\whale-voice-call\`)*
	- `state.json`: ajustes, resúmenes de llamadas, conversaciones de texto, metadatos de tarjetas, registros de eliminación, etc.
	- `memory.md`: archivo de memoria predeterminado (ruta modificable; incluye memoria central, detalle del día y resúmenes diarios y mensuales)
	- `memory-archive\`: detalle original de la memoria automática archivado por fecha (no entra en el contexto del modelo)
	- `cards\`: tarjetas PNG / SVG generadas
	- `live2d-cache\`: caché de texturas de Live2D
	- `phone-access-https.crt / phone-access-https.key / phone-access-https.json`: certificado autofirmado, clave privada y metadatos de la entrada HTTPS local (la caché antigua `phone-access-https.pfx` sigue siendo compatible)
---
## Licencia y agradecimientos
- **Licencia Apache 2.0**:
	- Texto completo en [LICENSE](../../../LICENSE)
	- La parte del código fuente del plugin desarrollada por Depthinker está protegida por esta licencia
- **Partes no cubiertas por Apache-2.0**
	- El modelo Dafeiyu de `assets/live2d/dafeiyu/` *(incluido con el repositorio con permiso del autor)*
	- Los runtimes de terceros de `vendor/` y los dos textos originales de skills con licencia MIT de `docs/humanizer/`
	- Live2D Cubism Core no se distribuye con el repositorio; consulta [NOTICE.md](NOTICE.md) para más detalles
	- Las restricciones para quitar el sabor a IA se basan en Humanizer-zh y Humanizer 5.0.2 (MIT); los textos originales y las licencias están en `docs/humanizer/`
- **Agradecimientos especiales**
	- A todas las personas que descargaron, usaron o dieron sugerencias :D
	- Arte original y separación del Live2D de Dafeiyu: [神宫凉子](https://space.bilibili.com/13737731)
	- Modelado Live2D de Dafeiyu: [霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
	- La propia Dafeiyu: [DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)

---
## Autor del plugin
- **Página de Bilibili**: [Depthinker](https://space.bilibili.com/3546624609486931)
- **Página de GitHub**: [Depthinker925](https://github.com/Depthinker925)
