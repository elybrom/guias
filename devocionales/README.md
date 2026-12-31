# Devocionales diarios

App: [`index.html`](./index.html) (GitHub Pages: https://elybrom.github.io/guias/devocionales/).

La app carga este archivo con `fetch('diarios.json?t=' + Date.now())` (`cache: 'no-store'`). Muestra la entrada cuya `date` coincide con **hoy en America/Mexico_City** (`YYYY-MM-DD`). Si aún no hay entrada para hoy, muestra la más reciente con fecha menor o igual a hoy.

## Cómo publicar el devocional del día

1. Redacta **una** entrada nueva (calidad completa, no un resumen corto).
2. Añádela al **final** del arreglo en `diarios.json`. No borres entradas anteriores (son el archivo).
3. No inventes texto bíblico ni datos. Citas breves en **Reina-Valera 1960**, comprobadas (p. ej. en [Bible Gateway RVR1960](https://www.biblegateway.com/)). Distingue observación, interpretación, contexto, doctrina y aplicación. El texto describe; no siempre aprueba.
4. La secuencia lee **libros enteros, un capítulo por día**, en orden canónico, empezando el **2026-11-12** con **Jueces 1**. Sigue Jueces 2, 3, … 21; después **Rut 1**, y así sucesivamente (Rut, 1 Samuel, 2 Samuel, …). Si un día cubre un tramo breve de más de un capítulo, usa el arreglo `chapters`.
5. Confirma que `date` sea el día de publicación en America/Mexico_City, que el enlace `bible_gateway` apunte al pasaje correcto en `version=RVR1960`, y que el JSON siga siendo un arreglo válido (`python3 -m json.tool diarios.json`).
6. Desde el repo `elybrom/guias`:

```bash
git add devocionales/diarios.json
git -c user.name=elybrom -c user.email=elybrom@users.noreply.github.com commit -m "Devocional: Jueces N (YYYY-MM-DD)"
git push
```

Sustituye el mensaje por el libro, capítulo y fecha reales. No toques otras carpetas del repo.

## Formato de cada entrada

El archivo es un **arreglo JSON** de objetos. Campos:

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `date` | string | sí | Fecha `YYYY-MM-DD` (America/Mexico_City). |
| `book` | string | sí | Nombre del libro en español, como en RVR1960 (`Jueces`, `Rut`, `1 Samuel`, `Salmos`, …). |
| `chapters` | número o arreglo de números | sí | Capítulo(s) del día. Un día normal: `[1]`. Un tramo: `[19, 20, 21]`. |
| `title` | string | sí | Título del devocional. |
| `contexto_historico` | string | sí | Marco histórico y cultural (período, lugar, situación). Sin fechas inventadas. |
| `resumen` | string | sí | Resumen fiel del relato; no añadas lo que el texto no dice. |
| `versiculo_clave` | objeto | sí | Cita RVR1960 exacta. Subcampos: `referencia` (p. ej. `"Jueces 1:1-2"`), `texto` (palabra por palabra), `version` (`"RVR1960"`). |
| `pasajes_dificiles` | string | sí | Qué dice y qué **no** dice el texto; precisiones (nombres, lugares, malentendidos frecuentes). |
| `conexiones` | string | sí | Referencias cruzadas y cómo se relacionan. |
| `observacion` | string | sí | Lo que el texto *dice*, antes de interpretar. |
| `interpretacion` | string | sí | Sentido en su contexto, con cautela. |
| `doctrina` | string | sí | Enseñanza teológica fundada en el pasaje, sin forzar. |
| `aplicacion` | string | sí | Cómo vivir la Palabra hoy, distinguida de la doctrina. |
| `preguntas` | arreglo de strings | sí | 3 o 4 preguntas de reflexión. |
| `oracion` | string | sí | Oración breve, concreta, ligada al pasaje. |
| `bible_gateway` | string | sí | URL al texto completo: `https://www.biblegateway.com/passage/?search=Jueces+1&version=RVR1960` (ajusta libro y capítulo). |

### Campos opcionales (mapa, pueblos, notitas, juez)

Todos son **opcionales**: una entrada sin ellos sigue funcionando. Para Jueces, la app ya toma estos datos de [`atlas.json`](./atlas.json) (clave `capitulos["jueces-N"]`) y los **combina** con lo que traiga la entrada; lo de la entrada se añade (no borra lo del atlas). Para libros nuevos (Rut, 1 Samuel…) puedes ponerlos en la entrada o, mejor, añadir `capitulos["rut-1"]`, etc. al atlas.

| Campo | Tipo | Descripción |
|---|---|---|
| `lugares` | arreglo | Pines del mapa. Cada elemento es un **id** de `atlas.lugares` (p. ej. `"gaza"`) o un objeto `{ "nombre", "lat", "lng", "precision": "sitio"\|"aprox"\|"debatido", "nota", "refs": ["Jueces 16:1"], "tipo": "region" (opcional) }`. Al tocar el pin se abre una notita con la nota y las referencias. Marca `aprox` o `debatido` cuando la ubicación no es segura. |
| `pueblos` | arreglo | Ids de `atlas.pueblos` (`"filisteos"`, `"amonitas"`, …) u objetos con la misma forma que en el atlas. |
| `notitas` | arreglo | Preguntas tipo sticky note. Objeto: `{ "pregunta", "observacion", "refs": [], "cita": { "ref", "texto" }, "contexto", "interpretacion", "doctrina", "aplicacion", "color": "rosa"\|"azul"\|"ama" }`. Solo `pregunta` es obligatoria; cada capa se muestra con su etiqueta (Lo que dice el texto / Contexto histórico / Interpretación / Doctrina / Para ti). `cita.texto` debe ser RVR1960 **exacta**. |
| `juez` | string | Id de `atlas.jueces` (p. ej. `"sanson"`) para situar el día en el viaje en el tiempo. |

Ejemplo:

```json
"lugares": ["gaza", "sorec", { "nombre": "Belén", "lat": 31.705, "lng": 35.2, "precision": "sitio", "nota": "Pueblo de Noemí.", "refs": ["Rut 1:1"] }],
"pueblos": ["moabitas"],
"notitas": [{ "pregunta": "¿Por qué fueron a Moab?", "observacion": "Hubo hambre en la tierra (Rut 1:1).", "refs": ["Rut 1:1"], "aplicacion": "…" }],
"juez": "epilogo"

### Campo opcional `palabras` (estudios de palabras con Strong)

Desde el 2026-12-30 cada entrada nueva lleva **`palabras`**: de **3 a 6** estudios de las palabras o frases del capítulo que de verdad cuestan entender a un lector mexicano de hoy (palabras antiguas como «cohecho», «terrado» o «redoma»; términos culturales o técnicos como «pim», «guarnición» o «lugar alto»; palabras hebreas con peso teológico como «Locamente has hecho» o «ungido»). No se estudian palabras obvias.

La app muestra la sección **🔎 Palabras difíciles** justo después del capítulo (en el devocional de hoy, en el archivo, en el capítulo de Jueces y en la lectura libre del capítulo si tiene devocional), subraya con puntos la palabra dentro del capítulo (o pone 🔎 junto al número del versículo si la Reina-Valera 1909 usa otras palabras), abre la ficha de Strong al tocar el número y añade de 1 a 3 diapositivas «Palabra difícil» después del capítulo en modo presentación. Si la entrada no trae `palabras`, nada de esto aparece.

Formato (arreglo de objetos):

```json
"palabras": [
  {
    "palabra": "Locamente has hecho",
    "referencia": "1 Samuel 13:13",
    "original": "נִסְכָּלְתָּ",
    "transliteracion": "niskalta",
    "strong": "H5528",
    "idioma": "hebreo",
    "raiz": "סָכַל (sakal), «ser necio, actuar como tonto»",
    "significado_literal": "«Has actuado como un necio», «has hecho una tontería».",
    "explicacion": "No quiere decir que Saúl estuviera loco, sino que actuó sin sensatez. Y Samuel explica enseguida en qué consistió esa necedad: «no guardaste el mandamiento de Jehová tu Dios».",
    "en_otros_textos": ["2 Samuel 24:10", "1 Samuel 26:21"],
    "buscar": ["Locamente has hecho"]
  }
]
```

| Subcampo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `palabra` | string | sí | La palabra o frase **como aparece en RVR1960**, exacta. Es el título grande de la ficha. |
| `referencia` | string | sí | Libro, capítulo y versículo, p. ej. `"1 Samuel 13:13"`. Con esto la app sabe en qué versículo del capítulo subrayar la palabra. |
| `original` | string | sí | La palabra en hebreo (o griego) **tal como aparece en ese versículo**, con vocales. Sácala del texto etiquetado (OSHB), no la escribas de memoria. |
| `transliteracion` | string | sí | Cómo se lee, en letras latinas sencillas (`niskalta`). |
| `strong` | string | sí | Número de Strong: `H` + número para hebreo/arameo, `G` + número para griego (`"H5528"`). Debe existir en `biblia/strong/`. |
| `idioma` | string | sí | `"hebreo"`, `"arameo"` o `"griego"`. El hebreo y el arameo se muestran de derecha a izquierda. |
| `raiz` | string | sí | La forma de diccionario (lema) con su transliteración y una glosa breve: `"סָכַל (sakal), «ser necio»"`. |
| `significado_literal` | string | sí | Qué dice literalmente, en español sencillo. |
| `explicacion` | string | sí | Explicación clara para entenderla en su contexto: qué significa aquí, qué no significa, y si los estudiosos discuten el sentido, dilo. Todo texto entre «» debe ser RVR1960 exacta y comprobada. |
| `en_otros_textos` | arreglo de strings | no | 1 a 3 referencias donde aparece la misma palabra, comprobadas en el texto etiquetado. Se abren dentro de la app. Usa `[]` si solo aparece ahí. |
| `nota_vine` | string | no | Solo si el *Expository Dictionary* de Vine (original inglés de 1940, dominio público) trata esa palabra, casi siempre en el Nuevo Testamento griego. Parafraséalo en español con tus propias palabras. **No uses la edición en español de Vine** (tiene derechos). Si Vine no la trata, omite el campo. |
| `buscar` | string o arreglo | no | Cómo aparece la palabra en la **Reina-Valera 1909** cuando es distinta de la RVR1960 (p. ej. `"sacrificios pacíficos"` para «ofrendas de paz»). La app busca primero esto y luego `palabra`; si no encuentra nada, pone 🔎 junto al número del versículo. |

Reglas:

1. **Nunca inventes** números de Strong, palabras originales, transliteraciones ni significados. Verifica el número y la forma con el texto hebreo etiquetado y con el diccionario incluido en [`biblia/strong/`](./biblia/strong/) (`hebreo.json`, `griego.json`; cada entrada es `[lema, transliteración, pronunciación, definición, equivalentes KJV, origen]`).
2. Escoge palabras difíciles de verdad, no palabras comunes.
3. Explica en español mexicano sencillo, cálido y breve. Distingue lo que dice el texto de la interpretación.
4. Las citas entre «» son RVR1960 exactas (compruébalas en Bible Gateway). Si mencionas cómo lo dice la RV1909, dilo expresamente.
5. Guarda `diarios.json` con sangría de 2 espacios y acentos sin escapar.

El diccionario de Strong incluido es la edición digital de Open Scriptures de los diccionarios de Strong (texto de Strong en dominio público; edición digital CC BY-SA). Se carga solo cuando se toca un número.

### Ejemplo mínimo de estructura

```json
[
  {
    "date": "2026-11-12",
    "book": "Jueces",
    "chapters": [1],
    "title": "Después de Josué: la conquista incompleta",
    "contexto_historico": "...",
    "resumen": "...",
    "versiculo_clave": {
      "referencia": "Jueces 1:1-2",
      "texto": "Aconteció después de la muerte de Josué...",
      "version": "RVR1960"
    },
    "pasajes_dificiles": "...",
    "conexiones": "...",
    "observacion": "...",
    "interpretacion": "...",
    "doctrina": "...",
    "aplicacion": "...",
    "preguntas": ["¿…?", "¿…?"],
    "oracion": "Señor Jehová, … amén.",
    "bible_gateway": "https://www.biblegateway.com/passage/?search=Jueces+1&version=RVR1960"
  }
]
```

La primera entrada (2026-11-12, Jueces 1) ya está escrita en este archivo como modelo de calidad. Copia su profundidad, no solo sus claves.

## Relación con la app

- Marcar el devocional de hoy como leído alimenta la **racha** (`localStorage`) y, si el pasaje es un capítulo de un libro ya desplegado (p. ej. Jueces), también el progreso de ese capítulo.
- El libro de **Jueces** está desarrollado entero, capítulo por capítulo, dentro de `index.html` (introducción, contexto, mapa interactivo, viaje en el tiempo, pueblos, notitas, quizzes). El JSON diario no sustituye esa guía: es la lectura de cada día, en secuencia.
- Tras un `git push`, GitHub Pages puede tardar un minuto. La app usa cache-busting para no quedar atrapada en un `diarios.json` viejo.

## atlas.json (mapas, pueblos, notitas y viaje en el tiempo)

La app carga [`atlas.json`](./atlas.json) al iniciar (con cache-busting). Si falla, todo lo demás sigue funcionando y el mapa cae al esquema ilustrado. Estructura:

- `periodo`: nota sobre la cronología de los jueces (≈1380 o ≈1200 → ≈1050 a. C.; **aproximada y debatida**).
- `lugares`: `{ id: { nombre, lat, lng, precision, nota, refs, tipo? } }`. Coordenadas aproximadas para orientarse, no para ubicar ruinas.
- `pueblos`: `{ id: { nombre, quienes, donde, se_sabe, refs, en_jueces, debate?, img?, img_cap?, img_credito?, emoji, color, lat?, lng? } }`. Si no hay imagen antigua real, se muestra una **ilustración decorativa rotulada como tal**; nunca se presenta un rostro inventado como retrato.
- `jueces`: nodos del viaje en el tiempo (`id, nombre, tipo: "juez"|"menor"|"mal"|"nota", opresor, opresion, anios, caps, de, resumen, refs, lugar?`). Los números son los que da el texto; el orden es el del libro, no una escala de años.
- `capitulos`: `{ "jueces-16": { lugares: [ids], pueblos: [ids], notitas: [...], juez: "sanson" } }`.

Rutas nuevas: `#/mapa`, `#/mapa/c/N`, `#/linea`, `#/linea/ID`, `#/pueblos`, `#/pueblos/ID`, `#/notitas`, y pestañas en cada capítulo y devocional: `#/libro/jueces/c/N/(mapa|pueblos|notitas|tiempo)`, `#/hoy/completo/(…)`, `#/archivo/FECHA/(…)`. El modo presentación (`…/presentacion`) incluye ahora diapositivas de mapa, viaje en el tiempo, notitas y pueblos.

### Para la rutina diaria

1. Escribe la entrada como siempre. Si el capítulo tiene lugares o pueblos, añade `lugares`, `pueblos`, `juez` y 2 o 3 `notitas` (en la entrada, o en `atlas.json` bajo `capitulos["libro-N"]`).
2. Reutiliza ids existentes; si creas un lugar o pueblo nuevo, agrégalo a `atlas.lugares` / `atlas.pueblos` con `precision` honesta y referencias reales.
3. Cada texto entre «» debe ser RVR1960 palabra por palabra. Lo que no sea cita, ponlo sin comillas o con “”.
4. Añade `palabras` (3 a 6 estudios de palabras difíciles con Strong; ver «Campo opcional `palabras`»).
5. Valida: `python3 -m json.tool diarios.json` y `python3 -m json.tool atlas.json`. No borres entradas.

### Lectura en el teléfono (modo presentación)

El texto largo se divide en varias diapositivas (marcadas 1/3, 2/3…, con «(sigue)»). La letra del recuadro es Fraunces de unos 20 px sobre crema con tinta oscura. Si una diapositiva aún necesita desplazarse, aparece el aviso «Hay más texto · desliza hacia arriba». Las flechas están abajo para no tapar el texto.

## Lectura del capítulo, audio, avance y pasajes dentro de la app

- **Lee el capítulo (paso 1).** Arriba de la lectura de cada devocional (`#/hoy/completo`, `#/archivo/FECHA`) y de cada capítulo de Jueces aparece el capítulo completo, versículo por versículo y con números grandes. En modo presentación, las primeras diapositivas después de la portada son el capítulo. El texto es la **Reina-Valera 1909 (dominio público, ortografía actualizada)**, tomado de eBible.org (`spaRV1909`, formato VPL). Está en `biblia/rv1909/<libro>.json`, un archivo por libro con los 66 libros (1,189 capítulos), y se carga solo cuando hace falta. Formato: `{"libro", "slug", "version", "capitulos": [[versículo 1, versículo 2, …], …]}`. Algunos versículos vienen vacíos en la fuente por diferencias de numeración (por ejemplo Números 12:16); la app lo indica. Las citas breves del devocional siguen siendo RVR1960.
- **Escuchar capítulo.** Usa la voz del teléfono (Web Speech API), de preferencia es-MX, luego es-US o es-ES. Lee versículo por versículo, resalta y desplaza el versículo actual, y tiene pausa, continuar, detener y velocidad 0,8×/1×/1,2×. Empieza solo al tocar el botón (necesario en iPhone). Al terminar, sugiere marcar el capítulo como leído.
- **Ya lo leí (paso 2).** Al final del devocional hay un botón «Ya lo leí ✅» con confeti y stickers; también se sugiere al llegar al final del capítulo o al terminar el audio. Incluye «¿Qué recuerdas?» (las preguntas del devocional; al tocarlas aparece una pista del resumen) y «Lo que me llevo», una línea que se guarda. En presentación, la penúltima diapositiva es «¿Ya lo leíste?».
- **Mi avance (`#/avance`).** Calendario mensual con ✅ leído / ⭕ pendiente (los días sin devocional se ven neutros). Al tocar un día se abre su devocional y se puede marcar o desmarcar como leído. También muestra la racha, los capítulos leídos, el avance por libro, el avance en toda la Biblia (1,189 capítulos), las estampas de libros completados y las notas «Lo que me llevo». En la pantalla de inicio hay un resumen compacto. Se guarda en `localStorage` con la clave `devocionales.avance.v1`, y lo marcado antes con los botones antiguos también cuenta. «Exportar/Importar avance» permite copiar un código o descargar/subir un archivo JSON para cambiar de teléfono.
- **Pasajes dentro de la app.** Las referencias bíblicas del devocional (incluidas las abreviadas como «(12:3)» o «8:5, 20», las listas como «Jueces 4; 6:32; 10:10-16; 11» y las de otros libros) se abren en una hoja inferior con el texto RV1909. Dentro queda un enlace secundario «Ver en Bible Gateway (RVR1960)».
- La rutina diaria no cambia: sigue escribiendo `diarios.json` con los mismos campos (`book` y `chapters` bastan para todas estas funciones).

## Fotos y créditos visuales

Las imágenes viven en [`img/`](./img/), en WebP optimizado para teléfono. Los pies de foto describen lo que realmente se ve: un desierto de mesetas o un cañón no se presentan como Tierra Santa.

### Wikimedia Commons

- Mar de Galilea (vista satelital): Interiot, dominio público. *File:Sea of Galilee.jpg*.
- Cesarea Marítima: Yulia Kuprina, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0). *File:Caesarea Maritima.jpg*.
- Muro Occidental, Jerusalén: Onceinawhile, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). *File:Western Wall Jerusalem.jpg*.
- Masada y el mar Muerto: SuperJew, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0). *File:Masada and Dead Sea.jpg*.
- Jerusalén desde el Monte de los Olivos (grabado, 1881–1883): John Douglas Woodward, grabado de Charles Cousen, dominio público.
- Ciudad Vieja de Jerusalén: Yazan Jwailes, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). *File:Old City of Jerusalem.jpg*.
- Olivar: Birding In Spain, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). *File:Olive grove.jpg*.
- Olivo: Shadrack D Nantomah, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). *File:Olive Trees.jpg*.
- Getsemaní: AlexEleon, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0). *File:Gethsemane.jpg*.
- Flores secas: Ore Liete, dominio público. *File:Dried flowers.jpg*.

Las obras CC BY-SA se reutilizan con atribución. El recorte y la conversión a WebP, cuando aplica, se ofrecen bajo la misma licencia que el original.

### Pueblos (Wikimedia Commons)

Imágenes antiguas reales (objetos o relieves de cada pueblo, no retratos), reducidas a WebP ≤720 px:

- Filisteos: dibujo del relieve de Medinet Habu (prisioneros peleset), Oltau, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0). *File:02010 Sea People, Medinet Habu Ramses III. Tempel Nordostwand cropped.jpg*.
- Moabitas: estela de Mesa (Louvre, AO 5066), dominio público. *File:Mesha stele (Louvre, AO 5066).jpg*.
- Amonitas: estatua de un rey amonita (Museo de Jordania), Makeandtoss, CC0. *File:Statue of an Ammonite deified King on display at the Jordan Museum.jpg*.
- Heteos: Yazılıkaya, cámara A, Bernard Gagnon, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0). *File:Chamber A, Yazilikaya 01.jpg*.
- Cananeos: marfil de Meguido (arpa ante un rey cananeo), dominio público. *File:Kinnor played before a Canaanite king.jpg*.
- Amorreos: estela de Hammurabi, detalle (Louvre), Mbzt, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0). *File:P1050763 Louvre code Hammurabi face rwk.JPG*.
- Sidonios: sarcófago de Eshmunazar II, Eric Chan, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0). *File:Eshmunazar II sarcophagus.jpg*.
- Jebuseos: carta de Amarna de Abdi-Heba de Jerusalén (Vorderasiatisches Museum, Berlín), Osama Shukir Muhammed Amin, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0).

Ferezeos, heveos, gergeseos, gesureos, madianitas y amalecitas no tienen imagen antigua identificada: la app muestra una ilustración decorativa con la leyenda «Ilustración decorativa · no hay retrato antiguo».

### Mapas

Mapa interactivo con [Leaflet](https://leafletjs.com) 1.9.4 (BSD-2, vía jsDelivr). Fondo de relieve: Esri World Terrain Base (© Esri; fuente: USGS, Esri, TANA, DeLorme, NPS), sin nombres ni fronteras modernas. Sin conexión, la app usa el mapa SVG ilustrado.

### Unsplash y Pexels

Fotos bajo la [licencia Unsplash](https://unsplash.com/license) (atribución agradecida). Identificadores: `photo-1504052434569-70ad5836ab65` (biblia abierta), `photo-1507692049790-de58290a4334` (letras JESUS), `photo-1495474472287-4d71bcdd2085` (café), `photo-1447933601403-0c6688de566e` (granos), `photo-1509316785289-025f5b846b35` y `photo-1547234935-80c7145ec969` (desierto y roca; no son Israel), `photo-1487530811176-3780de880c2d` (ramo), `photo-1462275646964-a0e3386b89fa` (flores), `photo-1516414447565-b14be0adf13e` (libreta), `photo-1455390582262-044cdead277a` (pluma), `photo-1474044159687-1ee9f3a51722` (cañón; paisaje, no Tierra Santa), `photo-1474979266404-7eaacbcd87c5` (aceite de oliva).

Cruz al atardecer: Pexels, foto 415571, licencia Pexels.

Las texturas de lino, papel y mancha de café se generaron de forma procedimental para esta guía.

Tipografías: Fraunces, Cormorant Garamond, Caveat y Outfit (Google Fonts). Movimiento: GSAP 3 (GreenSock) vía jsDelivr. Citas bíblicas: Reina-Valera 1960, verificadas; el texto completo se lee en Bible Gateway.

## Biblia completa, progreso automático y app instalable

- Los 66 libros y sus 1,189 capítulos se pueden leer y escuchar en Reina-Valera 1909. Los libros y capítulos con devocional aparecen resaltados.
- La primera vez, los devocionales publicados antes del día actual se registran como leídos, respetando las correcciones manuales. Las correcciones posteriores se conservan.
- Cada capítulo se marca automáticamente al terminar el audio, al llegar al último versículo después de un tiempo razonable de lectura o al completar sus láminas de presentación. El aviso permite deshacerlo.
- «Continuar donde te quedaste» recupera el versículo o la posición del audio.
- La app se puede instalar desde el navegador. Guarda los libros ya visitados para leerlos sin conexión; `diarios.json` se carga siempre primero desde la red.

## Subrayados y audio de pasajes

- Toca un versículo para subrayarlo con colores, añadir una línea o una nota, copiarlo o escucharlo. Toca otro versículo para seleccionar un rango. Las palabras de Strong siguen abriendo su estudio.
- **Mis subrayados** (#/subrayados) guarda las marcas por libro, capítulo y versículo en devocionales.subrayados.v1. Se incluyen al exportar e importar el avance.
- El texto completo se obtiene con getChapter(libro, capítulo), que devuelve los versículos y la etiqueta de versión; loadChapter lo carga si hace falta. setBibleSource permite conectar otra fuente. La Reina-Valera 1909 original se conserva en biblia/rv1909-original/.
- Para regenerar y verificar la ortografía, desde la raíz del repositorio: python3 tools/normalizar_rv1909.py. Para solo verificar: python3 tools/normalizar_rv1909.py --check.

## Biblia Reina-Valera 1960 cifrada (copia privada)

- El texto completo de la **Reina-Valera 1960** se guarda **cifrado** en `biblia/rvr1960/<libro>.enc.json` (más `biblia/rvr1960/index.json` con la sal, las iteraciones y un bloque de verificación). Nunca debe subirse en texto plano al repositorio público.
- Cifrado: **PBKDF2-SHA256** (sal aleatoria de 16 bytes, 310,000 iteraciones) → **AES-256-GCM** (IV aleatorio de 12 bytes por archivo).
- Al escribir su contraseña una vez en la tarjeta «🔒 Tu Biblia 1960», la app deriva la llave con WebCrypto, valida el bloque de verificación y guarda solo la llave derivada en el dispositivo (IndexedDB como `CryptoKey` no extraíble, con respaldo en `localStorage` si IndexedDB no está disponible; nunca guarda la contraseña). Los libros se descifran bajo demanda y se mantienen solo en memoria. Mientras esté bloqueada, la app usa la Reina-Valera 1909.
- El Service Worker puede cachear los archivos cifrados (`biblia/rvr1960/`), nunca texto plano.
- **Rutina diaria:** no debe modificar `biblia/rvr1960/` ni guardar texto completo de la RVR1960 en texto plano dentro del repositorio.
- **Cómo regenerar** (fuera del repositorio, usando la variable de entorno `DEVO_RVR1960_PASS`):
  - Recolectar: `python3 /workspace/rvr1960-private/fetch_rvr1960.py`
  - Validar y cifrar: `python3 /workspace/rvr1960-private/validate_and_encrypt.py --encrypt`
