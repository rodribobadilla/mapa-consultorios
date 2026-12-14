// Configuración de la app.
// Si SUPABASE_URL y SUPABASE_ANON_KEY están vacíos, la app funciona en "modo local":
// los datos quedan solo en este navegador (sirve para probar).
// Para compartir datos entre ustedes dos, completá con los datos de tu proyecto de Supabase
// (Supabase > Project Settings > API). La "anon key" es pública, no es un secreto.
window.APP_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  // Opcional: clave de Google Maps (Maps JavaScript API + Places API New) para importar
  // consultorios desde Google, que tiene mejor cobertura que OpenStreetMap en el Alto Valle.
  // Restringila a tu dominio en Google Cloud Console.
  GOOGLE_MAPS_KEY: "",

  // Centro inicial del mapa: Allen, Río Negro
  CENTRO: [-38.977, -67.827],
  ZOOM: 14
};
