# Mapa de consultorios

App web para recorrer consultorios odontológicos: mapa, estado de cada uno, ficha con datos y notas, e historial de visitas compartido entre los dos.

## Qué hace

- **Mapa** (calles o satélite) con cada consultorio como un punto de color según su estado: Sin visitar, Visitado, Volver, Interesado, Demo agendada, Cliente, No interesado, Cerrado.
- **Botón ⬇**: trae los consultorios del área visible del mapa desde OpenStreetMap, o desde Google si configurás una clave. No duplica los que ya están.
- **Botón ＋**: agrega un consultorio a mano, tocando el mapa o con "Usar mi ubicación". La dirección se completa sola.
- **Ficha de cada consultorio**: nombre, dirección y entre calles, teléfono, email e Instagram, cantidad de odontólogos, secretarias y sillones, especialidades, si usan papel o una app y cuál, quién decide, conocidos que trabajan ahí, horario, próxima acción con fecha, a quién está asignado y notas libres. Todo se guarda al salir de cada campo.
- **Registrar visita**: queda en el historial con fecha, quién fue, qué pasó y una nota.
- **Botones de "Cómo llegar"** (abre Google Maps) y **"Llamar"**.
- **Lista** ordenada por cercanía a tu ubicación (GPS), por nombre, por última actividad o por próxima acción.
- **Filtros** por estado y "Asignados a mí".
- **Resumen**: cuántos hay en cada estado, visitas por persona y seguimientos vencidos.
- **Descargar planilla CSV**, que se abre con Excel o Google Sheets.
- **Tiempo real**: lo que carga uno le aparece al otro al instante.
- Se puede **instalar en el celular** como app, con "Agregar a pantalla de inicio".

## Probarla ya, en modo local

Si dejás `config.js` sin completar, la app funciona en **modo local**: los datos quedan solo en ese navegador. Sirve para probarla, pero no para compartir datos.

Para abrirla en la compu:

```bash
cd mapa-consultorios
```

```bash
python3 -m http.server 8000
```

Después abrí http://localhost:8000

## Ponerla en marcha para los dos (gratis, unos 15 minutos)

### 1. Base de datos compartida (Supabase)

1. Creá una cuenta en https://supabase.com y después un proyecto nuevo (región São Paulo).
2. Andá a **SQL Editor → New query**, pegá todo el contenido de `schema.sql` y tocá **Run**.
3. Andá a **Project Settings → API** y copiá en `config.js`:
   - `Project URL` en `SUPABASE_URL`
   - `anon public` key en `SUPABASE_ANON_KEY` (es pública, no es secreta: los datos están protegidos porque hay que iniciar sesión)
4. En **Authentication → Sign In / Providers → Email**, podés desactivar "Confirm email" para no tener que confirmar por mail.
5. Cada uno entra a la app y toca **Crear cuenta** con su nombre. Así cada visita y cada cambio quedan firmados por quien los hizo.
6. Cuando ya estén creadas las dos cuentas, desactivá **"Allow new users to sign up"** en Authentication, así nadie más puede registrarse.

### 2. Publicarla (GitHub Pages)

1. Creá un repositorio en GitHub y subí todos los archivos de esta carpeta.
2. Entrá a **Settings → Pages → Deploy from branch → main / root**.
3. En un minuto queda en `https://TU-USUARIO.github.io/NOMBRE-REPO/`.
4. Abrila en el celular y elegí **Agregar a pantalla de inicio**.

La página tiene que estar en https para que funcione el GPS (GitHub Pages ya lo es).

### 3. Opcional: importar desde Google Maps

OpenStreetMap es gratis, pero en el Alto Valle seguramente le falten consultorios. Google tiene casi todos, que son los mismos que ves hoy cuando buscás en Google Maps.

1. En https://console.cloud.google.com creá un proyecto y activá la facturación. Google da un cupo mensual gratis, y para este uso alcanza.
2. Activá **Maps JavaScript API** y **Places API (New)**.
3. Creá una API key y **restringila** a tu dominio de GitHub Pages (`https://TU-USUARIO.github.io/*`) y a esas dos APIs.
4. Pegala en `GOOGLE_MAPS_KEY` dentro de `config.js`.

Con la clave cargada, el botón ⬇ te ofrece Google, OpenStreetMap o ambas. Conviene usarlo a nivel barrio o ciudad: Google devuelve hasta 20 resultados por búsqueda, y la app divide la zona en partes para traer más.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | Toda la app |
| `config.js` | Claves de Supabase y Google, y el centro inicial del mapa (Allen) |
| `schema.sql` | Las tablas para pegar en Supabase |
| `manifest.json`, `sw.js`, íconos | Para instalarla como app en el celular y que abra con poca señal |
