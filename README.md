# FIT TRACK — PWA para iPhone

Aplicación web progresiva en español, diseñada primero para iPhone. Incluye Inicio, Entrenamiento, Alimentación semanal, Lista de la compra y Progreso. Los datos se guardan localmente y se sincronizan con Supabase cuando se configura una cuenta.

## 1. Crear el backend en Supabase

1. Crea un proyecto en https://supabase.com/.
2. En **Project Settings → API**, copia el **Project URL** y la **anon/public key**.
3. Abre **SQL Editor**, pega el contenido de `supabase-schema.sql` y ejecútalo.
4. En **Authentication → URL Configuration**, configura la URL de tu futura aplicación en Site URL y Redirect URLs.
5. En **Authentication → Providers → Email**, deja habilitado Email. Para pruebas puedes desactivar temporalmente la confirmación de correo; para producción es mejor mantenerla y configurar SMTP.

## 2. Conectar la aplicación

Abre `app.js` y reemplaza:

```js
const SUPABASE_URL = "PEGA_AQUI_TU_SUPABASE_URL";
const SUPABASE_ANON_KEY = "PEGA_AQUI_TU_SUPABASE_ANON_KEY";
```

por los valores de tu proyecto. La clave `anon`/`publishable` está pensada para el cliente cuando RLS está correctamente configurado. **Nunca pongas una `service_role` key en la app.**

## 3. Publicarla con HTTPS

Puedes desplegar la carpeta en un hosting estático compatible con HTTPS, por ejemplo:

- Netlify: https://www.netlify.com/
- Vercel: https://vercel.com/
- Cloudflare Pages: https://pages.cloudflare.com/

Sube todos los archivos manteniendo la estructura. Los service workers y la instalación PWA requieren HTTPS (localhost sirve para desarrollo).

## 4. Instalar en iPhone

1. Abre la URL publicada en **Safari**.
2. Pulsa **Compartir**.
3. Elige **Añadir a pantalla de inicio**.
4. Activa **Abrir como aplicación web** si aparece.
5. Pulsa **Añadir**.

## 5. Iconos

Se incluyen iconos PNG de 192 y 512 px en `icons/`. Puedes sustituirlos por una identidad visual final conservando los mismos nombres y tamaños.

## Alcance de esta versión

- Inicio con objetivos de calorías/proteínas y resumen.
- Cuatro rutinas, registro de peso y repeticiones por serie e historial.
- Menú semanal con cinco comidas editables y macros por comida.
- Lista de compra con categorías, cantidades y casillas de control.
- Registro de peso/cintura con gráficas.
- Cuenta por correo y contraseña con Supabase Auth.
- Persistencia local y sincronización de un documento JSON por usuario con Row Level Security.
- Caché de la interfaz para abrir la app sin conexión después de la primera carga. Las operaciones de nube requieren conexión.

## Importante antes de usarla como producto final

Esta es una primera versión funcional de base, no una app auditada ni una publicación en App Store. Los valores del menú y objetivos son datos de demostración: personalízalos según tus necesidades. Antes de un lanzamiento público conviene añadir recuperación de contraseña, exportación/borrado de cuenta, política de privacidad, validación de datos, resolución de conflictos de sincronización y pruebas en dispositivos reales.
