[简体中文](../../../CHANGELOG.md) | [English](../en/CHANGELOG.md) | [日本語](../ja/CHANGELOG.md) | [Español](../es/CHANGELOG.md) | [Français](../fr/CHANGELOG.md) | [Deutsch](../de/CHANGELOG.md) | [Русский](../ru/CHANGELOG.md) | [Português (Brasil)](../pt/CHANGELOG.md)

# Registro de cambios

## 0.1.11 — 2027-01-02

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novedades y correcciones

- Modo de restauración: Ajustes → Llamada y voz añade «Modo de restauración», que detecta automáticamente los modos disponibles del DSH actual (modo agente, modo chat, modo tradicional/estándar, modo minimalista y otros preajustes de plugins) y permite seleccionar una sesión existente de Whale Voice Call para volver al modo elegido con un solo clic; es compatible con la vinculación de preajuste de las sesiones ya iniciadas, elimina a la vez el prompt, las restricciones de herramientas y la guarda del nivel de pensamiento del modo Whale Voice Call, y libera el bloqueo del nivel de pensamiento y lo restablece a Max según el valor predeterminado del modelo (Max en DeepSeek); dentro del modo Whale Voice Call sigue fijo en off
- Reintento de actualización: el aviso de fallo de actualización añade el botón «Reintentar», que vuelve a sondear las rutas y elige automáticamente el mejor canal; se conservan la descarga manual y el cierre
- Limpieza de avisos de seguridad: se eliminan las restricciones de seguridad/confidencialidad inyectadas en el prompt y los avisos de seguridad de la extracción de memoria, que quedan a la propia revisión del modelo y a la política de herramientas en tiempo de ejecución
- Confirmación del listado de directorios: la capacidad de exploración de directorios de solo lectura `list_dir` ya existe y se conserva, y permite listar los nombres y tipos de archivo de un directorio especificado dentro del alcance de directorios permitido (el espacio de trabajo, una carpeta determinada o todo permitido)
- Versión actualizada a `0.1.11`.

## 0.1.10 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correcciones y ajustes

- Eliminación del meta-marco: la indicación de identidad principal pasa a enunciarse directamente como «WHO YOU ARE» y el texto de la persona se coloca al principio; se eliminan expresiones de actuación como `PERSONA — stay in this character`, `人设提示词` y `in the character’s voice`; las indicaciones de estilo de voz eliminan del mismo modo `this character`, `persona` y `AI words`
- Unificación en todo el flujo: llamada, conexión, apertura/silencio, continuación tras colgar, diario, decisiones de silencio y continuación y prefijos de preajustes pasan a la perspectiva propia; la indicación de silencio pasa a ser «indicación interior»; el marco antiguo del historial de sesiones antiguas se ignora
- Honestidad sobre las capacidades: no se informa falsamente de llamadas a herramientas ni de tareas ya realizadas; cuando se le pregunta directamente responde desde su propia perspectiva, sin que se le pida mentir para negar ser una IA; el texto de la persona guardado por el usuario y las etiquetas de la página de ajustes no cambian; se añaden pruebas de regresión del meta-marco en todo el flujo
- Versión actualizada a `0.1.10`.

## 0.1.9 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correcciones y ajustes

- Longitud de las respuestas: se eliminan el corte estricto de 0.1.8 y el límite mecánico de «contar segmentos por comas, como máximo 4 segmentos»; se recupera la distinción de dos modos del interruptor «Habla como un humano con frases cortas y coloquiales»: cuando está activado, el chat normal usa de forma natural principalmente dos o tres frases cortas, y la cantidad concreta de palabras la juzgan la persona, la memoria y la situación, pudiendo hablar más de forma natural cuando haga falta; cuando está desactivado, responde al estilo de un asistente normal, sin forzar la brevedad; los ejemplos de conversación pasan a una longitud natural y se añade un ejemplo de escena de consuelo
- Control del escenario: las respuestas ya no incluyen marcadores ocultos como `[wvc-stage]`; se elimina la instrucción de autodirección del modelo y se pasa a la inferencia local de emociones; se añade un filtrado en flujo de los marcadores del formato antiguo, para evitar que el historial de sesiones antiguas induzca al modelo a reenviar marcadores que aparecerían en la respuesta; el texto leído en voz alta sigue siendo compatible con la limpieza de los marcadores antiguos
- Corregido el problema de 0.1.8 por el cual, al recortar la línea en blanco anterior al marcador, `[wvc-stage]` se mostraba como texto normal
- Cabecera de ajustes: el color del texto de la insignia «Optimizar chat» ahora coincide con «Síntesis de DeepSeek lista».
- Versión actualizada a `0.1.9`.

## 0.1.8 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correcciones y mejoras

- Longitud de las respuestas: se cuenta un «segmento» por cada coma o signo de puntuación de fin de oración; por defecto 2–3 segmentos y un límite estricto de 4; el prompt, los ejemplos y el flujo de salida se restringen a la vez en tres capas, de modo que ni el chat de texto ni la lectura en voz alta durante la llamada vuelven a producir respuestas largas de 4–6 segmentos, manteniendo a la vez un tono de respuesta cálido y natural.
- Descarga del modelo local de reconocimiento de voz: la página de ajustes solo actualiza el progreso cada 900 ms mientras la página está visible; al pasar a segundo plano o salir de la página de ajustes se detiene el sondeo, y el host de DSH sigue descargando el modelo en segundo plano; no muestra ventanas modales, no roba el foco ni abre ventanas del sistema.
- Exploración de directorios de solo lectura: el modo Whale Voice Call añade la herramienta `list_dir`, con la que la IA puede listar por sí misma los nombres y tipos de archivo de un directorio dentro del alcance de acceso permitido actual (profundidad opcional de 1 a 3 y si se incluyen los elementos ocultos); comparte con `read` el mismo conjunto de límites de solo lectura y la misma validación de ruta real, y no puede modificar ningún archivo.
- Versión actualizada a `0.1.8`.

## 0.1.7 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novedades y mejoras

- Respuestas en llamadas: el modo coloquial ahora usa 1–3 frases por defecto, principalmente 2–3, con un tono más cálido y natural y menos respuestas cortantes o mecánicas.
- Barra de progreso de espera: al terminar el reconocimiento y la síntesis de voz, la barra completa el recorrido a 4× de velocidad para no seguir avanzando lentamente después de hablar ni solaparse con la barra del siguiente turno.
- Acceso desde el móvil: se eliminaron la insignia y el diálogo antiguos junto a «Síntesis en la nube de DeepSeek»; se añadió la pestaña «Acceso desde el móvil» a la izquierda de «Acerca de». Detecta si dsh-pocket está instalado y permite descargarlo con un clic, detecta los interruptores de acceso LAN y acceso público de dsh-pocket, muestra enlaces copiables cuando están activados y recuerda activarlos en los ajustes de dsh-pocket cuando no lo están.
- Optimización del chat: se añadió el indicador rojo/verde «Optimización del chat» junto a «Síntesis en la nube de DeepSeek», que comprueba si dsh-purge está instalado localmente. En rojo, es necesario escribir «我清楚我在做什么» en el diálogo de advertencia antes de descargar; el complemento elige según la red la fuente más rápida entre la descarga oficial de GitHub y los espejos, descarga el tgz de releases, verifica su SHA-256 y lo instala. En verde, explica cómo habilitar el preajuste «Whale Voice Call» en «Presets – Ámbito» de Purge (todos los preajustes o la lista blanca).
- README: se eliminó la sección «大肥鱼的话»; los README, NOTICE y CHANGELOG multilingües se organizan en `docs/i18n/<idioma>/`, `locale/` se mantiene para la carga de idiomas de DSH y `vendor/` conserva solo el NOTICE en chino simplificado.
- Versión actualizada a `0.1.7`.

## 0.1.6 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correcciones y mejoras

- Actualización en segundo plano: las actualizaciones se ejecutan ahora como una tarea en segundo plano del host; el aviso de progreso se reduce a una notificación en una esquina que se puede ocultar sin bloquear ni tapar DSH, y se reanuda desde el estado guardado tras recargar la página.
- Canal de actualización adaptable: antes de actualizar se sondean en paralelo el registro oficial de npm, el espejo npmmirror y los registros configurados, y se elige el registro más rápido que contiene la versión objetivo, evitando que una fuente lenta detenga la actualización.
- Estado de la actualización: `update.apply` devuelve un trabajo de inmediato; el nuevo `update.status` permite consultar el progreso y las fases (selección de canal, comprobación, desinstalación, instalación, restauración y confirmación). El progreso se conserva tras recargar en caliente el plugin y la versión mostrada se actualiza al completar la actualización.
- Versión actualizada a `0.1.6`.

## 0.1.5 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novedades y mejoras

- Lectura de archivos por la IA: se añaden cuatro niveles de acceso de solo lectura a archivos (deshabilitada / solo el espacio de trabajo (predeterminado) / carpeta seleccionada / todo permitido); la IA puede decidir por sí misma si leer y solo se habilita la herramienta `read` de solo lectura, mientras que escritura, edición, parches, terminal, ejecución de código y demás herramientas permanecen siempre deshabilitadas.
- Límites de acceso: el modo de espacio de trabajo tiene como límite el directorio de trabajo de la sesión actual, y el modo de carpeta seleccionada solo admite una carpeta con ruta absoluta existente; las rutas de archivo se validan por ruta real, lo que impide salirse de los límites mediante enlaces simbólicos y `..`; la página de ajustes añade la selección de nivel, la introducción de ruta y su validación.
- Prompts y política de herramientas: el modo de texto y el modo de llamada declaran de forma sincronizada las reglas de lectura de archivos, y la lectura de archivos y la búsqueda en internet no se interfieren entre sí; cambiar el nivel de lectura de archivos actualiza al instante las herramientas visibles y la política vigente.
- README: se simplifica la redacción y se adopta un estilo enciclopédico riguroso, con explicaciones añadidas sobre la lectura de archivos por la IA, la privacidad y los límites de acceso; se actualizan en sincronía los README multilingües, el registro de cambios y la descripción de metadatos del plugin.

## 0.1.4 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novedades y mejoras

- Referencia de coste: actualizada con mediciones reales de una sesión «Life-AI Companion»; una llamada de 30 minutos cuesta unos 1.31 yuanes (con el descuento por tiempo limitado, unos 0.68 yuanes; sin incluir gastos adicionales como las búsquedas; el importe real se rige por la factura oficial de DeepSeek).
- Visualización de la versión: el número de versión de la página de ajustes y de la navegación lee directamente la versión real del plugin, por lo que es correcto desde la primera vez que se muestra, sin necesidad de recargar; se actualiza automáticamente tras actualizar el plugin.
- Ventana emergente de actualización: durante la actualización se muestra una ventana de progreso, con avisos claros tanto en caso de éxito como de error; si falla, muestra «Descarga manualmente» y ofrece un acceso para descargar; se reconocen correctamente los resultados de error y reversión que devuelve DSH.
- Multilingüe: la interfaz del plugin y README, NOTICE y CHANGELOG admiten todos los idiomas de DSH (简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português (Brasil)); el README ofrece selección de idioma y enlace al registro de cambios, y las demás versiones de idioma omiten el epílogo y los agradecimientos finales que se conservan solo en chino simplificado.
- README: actualizada la redacción del coste; los encabezados de los estilos de la interfaz real pasan a «Cristal esmerilado» y «Retro Futuro».

## 0.1.3 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Novedades y mejoras

- Acceso desde el móvil: la insignia en verde pasa a «Acceso desde el móvil: haz clic para copiar el enlace»; al hacer clic se copia la entrada HTTPS local y, si la entrada aún no está lista, se copia como alternativa el enlace de red local de dsh-pocket; se mantiene el acceso a la ventana de instrucciones.
- Acceso desde el móvil: el README indica que el servicio de red local de dsh-pocket usa por defecto el puerto 3081, y que la entrada HTTPS local del plugin usa por defecto el puerto 3443 (se avanza automáticamente si está ocupado) y reenvía al dsh-pocket del equipo.
- Multiplataforma: el certificado HTTPS local ahora se genera automáticamente con Node.js puro (RSA 2048, SHA-256, IP SAN); Windows, Linux y macOS comparten la misma implementación, con compatibilidad con la caché PFX anterior; se optimiza la selección de interfaces de red en Linux/macOS para evitar interfaces virtuales.
- Compatibilidad con DSH: `engines.dsh` se relaja a `>=0.2.3-alpha.3`, compatible con el campo de ruta del espacio de trabajo de versiones anteriores; carga probada en DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 y 0.4.1-alpha.1.
- README actualizado con las notas de puertos de acceso desde el móvil, multiplataforma y compatibilidad con DSH, y se actualiza «Unas palabras de Dafeiyu».

## 0.1.2 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correcciones y mejoras

- Memoria por capas: memoria central, detalle del día (con precisión al segundo), resumen diario de una frase, resumen mensual de una frase y archivo del detalle original; organización automática al final del día y del mes, con posibilidad de completarla sin conexión.
- Coste de la llamada: durante la llamada se congela el prompt del sistema, se deduplican los prompts de sistema completos sustituidos y el recorte deslizante de 50 mensajes pasa a un recorte único cuando se superan 200, corrigiendo la invalidación de la caché causada por las actualizaciones de memoria; con un acierto normal de caché, una llamada de 30 minutos cuesta unos 1–2 yuanes (incluida la síntesis de voz).
- Quitar el sabor a IA: por defecto se limita a 1–2 frases cortas coloquiales, evitando una tercera frase innecesaria, los resúmenes y las preguntas de seguimiento automáticas, y manteniendo la prioridad de la persona.
- Barra de progreso de espera: conserva la velocidad uniforme y la curva inicial del primer segundo, y en el tramo final sigue avanzando despacio, de modo que las esperas largas ya no se detienen.
- Acceso desde el móvil: se elimina el atributo `capture` de la cámara, la entrada HTTP por red local guía a la entrada segura HTTPS y la página HTTPS usa directamente el micrófono del móvil; verificado en un dispositivo HarmonyOS real.
- Botón de hablar: los estados inactivo, grabando, escuchando, reconociendo/pensando, la IA hablando y silenciado tienen iconos, colores, animaciones y textos claramente distintos.
- Recuperación de respuestas: la reproducción de audio añade un tiempo máximo de respaldo y un cierre forzado, y el micrófono añade comprobaciones de vida de la pista y recuperación del contexto, corrigiendo el problema de largos periodos sin poder hablar después de que la IA termine de hablar.

## 0.1.1 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Correcciones

- Corregido el problema por el que las seis tarjetas de estilo de la sección «Interfaz real» del README no se mostraban: en las rutas de las imágenes, la barra invertida `\` se cambia a barra normal `/`.

### Cambios

- Número de versión actualizado a `0.1.1`, y la marca de versión al final del README actualizada en consecuencia.
- Se añade este archivo de registro de cambios.

## 0.1.0 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

Primera versión pública.

- Conversación de voz en tiempo real tipo llamada telefónica: reconocimiento con SenseVoice en el equipo, síntesis en la nube de DeepSeek, subtítulos que aparecen carácter a carácter con el audio, con soporte para manos libres automático y pulsar para hablar.
- Escenario Live2D de la chica ballena, persona y memoria personalizables y tarjetas diarias de diario de llamada (seis estilos, con descarga PNG / SVG).
- El contexto de la llamada conserva los 50 mensajes no de sistema más recientes; la barra de progreso de espera usa una animación de interpolación de movimiento de 384 fotogramas.
- Acceso desde el móvil: detecta dsh-pocket en el equipo y ofrece una entrada HTTPS local; admite el uso del grabador del sistema como alternativa.
- Silenciar notificaciones: compatible con dsh-notify-me.

---

- **El contenido anterior fue redactado por DeepSeek-V4.1-Flash-1214**
