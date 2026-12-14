# Contexto del proyecto: Mapa de consultorios

## Para qué es
Somos dos (Rodri y un amigo) y vendemos una app de gestión odontológica (OdontoVoz) recorriendo consultorios y centros odontológicos en la calle. Arrancamos por el Alto Valle de Río Negro (base en Allen) y la idea es seguir por todo el país.

Esta app es la herramienta para ese recorrido. Muestra en un mapa todos los consultorios, y para cada uno se puede:
- marcar en qué estado está;
- cargar una ficha con los datos;
- registrar visitas.

Lo que carga uno lo tiene que ver el otro al instante.

## Estado actual (14/12/2026)
- Repositorio: https://github.com/rodribobadilla/mapa-consultorios (rama `main`, público).
- Publicada con GitHub Pages: https://rodribobadilla.github.io/mapa-consultorios/. Abre bien y muestra el mapa de Allen.
- **Funciona en "modo local"**: cada navegador guarda sus datos en localStorage y **no se comparten**.
- **Falta**:
  1. Conectar **Supabase** para tener datos compartidos y usuarios. Hay que crear el proyecto, correr `schema.sql`, desactivar "Confirm email" y poner `SUPABASE_URL` y `SUPABASE_ANON_KEY` en `config.js`.
  2. Opcional: poner `GOOGLE_MAPS_KEY` en `config.js` para importar consultorios desde Google. OpenStreetMap tiene muy pocos en el Alto Valle.
- Probado: el modo local, de punta a punta, con Playwright en tamaño celular:
  - importar consultorios;
  - agregar uno a mano;
  - editar la ficha;
  - registrar visitas;
  - que los datos sigan después de recargar.
- **No probado todavía**:
  - el modo Supabase en vivo (login, guardado y tiempo real);
  - la importación desde Google;
  - la instalación en un celular real.

## Tecnología
Es una página estática, sin paso de compilación: se abre `index.html` directo, sin servidor propio.

| Archivo | Qué hace |
|---|---|
| `index.html` | Toda la app: HTML, CSS y JS en un solo archivo |
| `config.js` | `window.APP_CONFIG`: claves de Supabase, clave de Google y centro inicial del mapa (Allen: -38.977, -67.827) |
| `schema.sql` | Tablas, RLS y realtime para pegar en el SQL Editor de Supabase |
| `sw.js` | Service worker: guarda la app y los mosaicos del mapa para que abra con poca señal. Al cambiar la app, subir la versión de `CACHE` |
| `manifest.json` e íconos PNG/SVG | Instalación como app (PWA) en Android y iPhone |
| `.vscode/tasks.json` | Ctrl+Shift+B en VS Code levanta `python -m http.server 8000` y abre el navegador (el usuario dijo que no le funcionó, sin revisar) |
| `LEEME.md` | Instrucciones de instalación para el usuario |

Librerías, desde CDN:
- Leaflet 1.9.4 (unpkg)
- @supabase/supabase-js 2.45.4 (jsdelivr)
- Fuente Inter (Google Fonts)

Mapa:
- Mosaicos de OpenStreetMap (calles) y Esri World Imagery (satélite).
- Búsqueda de lugares y dirección automática con Nominatim.

## Cómo funciona por dentro (`index.html`)
- **Modo**: si `SUPABASE_URL` y `SUPABASE_ANON_KEY` están vacíos, usa `MODO_LOCAL` con `localStore()` (localStorage, clave `mc_data`). Si no, usa `supaStore(sb)`. Los dos exponen la misma interfaz: `list`, `insert`, `insertMany`, `update`, `remove`, `visits`, `addVisit`, `allVisits`, `subscribe`.
- **Usuarios**:
  - En Supabase: email y contraseña. El nombre de cada uno se guarda en `user_metadata.name` al crear la cuenta.
  - En modo local: se pide el nombre una vez y se guarda en localStorage.
  - Cada cambio queda firmado con `me.name` en `creado_por`, `actualizado_por`, `ultima_visita_por` y `visitas.usuario`.
- **Tiempo real**: canal `postgres_changes` sobre `consultorios` (todos los eventos) y `visitas` (INSERT).
- **Estados**:

  | Valor | Se muestra como |
  |---|---|
  | `pendiente` | Sin visitar |
  | `visitado` | Visitado |
  | `volver` | Volver |
  | `interesado` | Interesado |
  | `demo` | Demo agendada |
  | `cliente` | Cliente |
  | `no` | No interesado |
  | `cerrado` | Cerrado / no existe |

- **Ficha**: se guarda campo por campo al salir de cada campo (evento `change`), con un `update` parcial para no pisar lo que cambie el otro.
- **Importar (botón ⬇)**: trae los consultorios del área visible del mapa.
  - Desde OpenStreetMap (Overpass): busca `amenity=dentist`, `healthcare=dentist` y especialidad dental. Prueba 4 servidores Overpass en orden, porque el principal suele dar 502.
  - Desde Google Places (New), con `Place.searchByText`: 3 búsquedas distintas y la zona dividida en hasta 3x3 celdas, porque Google devuelve como máximo 20 resultados por búsqueda.
  - No duplica: descarta lo que esté a menos de 30 m de uno existente, y además usa `ext_id` único (`osm:...` o `g:...`).
- **Otras funciones**:
  - agregar a mano (botón ＋, tocando el mapa o con "Usar mi ubicación");
  - mover el pin;
  - eliminar;
  - lista ordenada por cercanía, nombre, actividad o próxima acción;
  - filtros por estado y "asignados a mí";
  - resumen: cuántos en cada estado, visitas por persona y seguimientos vencidos;
  - descargar planilla CSV;
  - GPS con `watchPosition`, que necesita https.

## Base de datos (`schema.sql`)
- **`consultorios`**:
  - Identificación y ubicación: `id`, `ext_id` (único), `nombre`, `direccion`, `localidad`, `lat`, `lng`.
  - Contacto: `telefono`, `email`, `web`.
  - Estado y equipo: `estado`, `odontologos`, `secretarias`, `sillones`, `especialidades`.
  - Cómo gestionan hoy: `gestion` (papel, excel, app o no sabe) y `app_actual`.
  - Contactos: `conocido`, `decisor`, `horario`.
  - Seguimiento: `proxima_accion`, `proxima_fecha`, `asignado_a`, `notas`.
  - Registro de cambios: `ultima_visita`, `ultima_visita_por`, `creado_por`, `actualizado_por`, `created_at`, `updated_at` (este último lo actualiza un trigger).
- **`visitas`**: `id`, `consultorio_id` (borrado en cascada), `usuario`, `resultado`, `nota`, `fecha`.
- **Seguridad (RLS)**: cualquier usuario `authenticated` puede leer y escribir todo; los anónimos no.
- **Tiempo real**: las dos tablas están agregadas a la publicación `supabase_realtime`.

## Próximos pasos sugeridos
1. Crear el proyecto Supabase (región São Paulo), correr `schema.sql`, desactivar "Confirm email", completar `config.js` y subirlo.
2. Probar con dos cuentas al mismo tiempo que el tiempo real funcione.
3. Una vez creadas las dos cuentas, desactivar "Allow new users to sign up" en Supabase.
4. Opcional: clave de Google Maps (Maps JavaScript API + Places API New), restringida a `https://rodribobadilla.github.io/*`.
5. Decidir si conviene integrarlo con el proyecto Supabase que ya usa OdontoVoz o dejarlo separado.
6. Pendiente de revisar: el atajo Ctrl+Shift+B de VS Code no le funcionó al usuario.
7. Pendiente de decidir: qué hacer con los datos cargados en modo local, que no pasan solos a Supabase. Se podría agregar un botón "Subir datos locales".
