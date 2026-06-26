# Subcomisión de Deportes de Contacto — Sistema web

Sistema de comunicación y gestión. Una página web estática + backend en Google Apps Script.

---

## Archivos

| Archivo    | Qué es |
|------------|--------|
| `index.html` | La página web completa (frontend) |
| `Code.gs`    | El backend (va en Google Apps Script) |

---

## Setup en 5 pasos

### Paso 1 — Crear el Google Spreadsheet

1. Ir a [sheets.google.com](https://sheets.google.com) y crear una hoja en blanco.
2. Darle un nombre descriptivo, ej: **"Subcomisión Deportes — Datos"**.
3. Copiar el **ID** de la URL. El ID está entre `/d/` y `/edit`:  
   `https://docs.google.com/spreadsheets/d/`**`ESTE_ES_EL_ID`**`/edit`

### Paso 2 — Crear el Apps Script

1. Ir a [script.google.com](https://script.google.com) → **Nuevo proyecto**.
2. Borrar todo el contenido del editor.
3. Pegar el contenido completo de `Code.gs`.
4. En la línea `const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI';`, reemplazar con el ID copiado en el paso 1.
5. Guardar el proyecto (Ctrl+S). Darle un nombre, ej: **"Subcomision Backend"**.

### Paso 3 — Deployar como Web App

1. Clic en **Implementar → Nueva implementación**.
2. Tipo: **Aplicación web**.
3. Configurar:
   - **Ejecutar como**: Tu cuenta de Google
   - **Quién tiene acceso**: **Cualquier persona** (sin esto los formularios no funcionan)
4. Clic en **Implementar**.
5. Autorizar los permisos que pide (necesita acceso a Sheets y Drive para guardar fotos).
6. Copiar la **URL de la aplicación web** que aparece al final. Se ve así:  
   `https://script.google.com/macros/s/XXXXXXXXXX/exec`

> **Importante:** cada vez que edites `Code.gs`, tenés que hacer una **nueva implementación** (no "Gestionar implementaciones"). El URL no cambia.

### Paso 4 — Conectar el frontend

1. Abrir `index.html` en un editor de texto.
2. Buscar esta línea (cerca de la línea 400):
   ```javascript
   const APPS_SCRIPT_URL = 'TU_APPS_SCRIPT_URL_AQUI';
   ```
3. Reemplazar con la URL del paso 3.
4. Opcionalmente, cambiar la contraseña de admin:
   ```javascript
   const ADMIN_PASSWORD = 'subcomision2025';
   ```

### Paso 5 — Publicar en GitHub Pages (gratuito)

1. Crear una cuenta en [github.com](https://github.com) si no tienen.
2. Crear un repositorio nuevo, ej: `subcomision-deportes`.
3. Subir `index.html` al repositorio.
4. Ir a **Settings → Pages → Source → main / root**.
5. GitHub genera una URL pública, ej:  
   `https://tuusuario.github.io/subcomision-deportes/`

   Esa URL es la que le pasás a los profes.

---

## Alternativa de hosting más simple

Si GitHub Pages les parece complicado, también pueden subir `index.html` a:
- **Netlify Drop**: arrastrar el archivo a [app.netlify.com/drop](https://app.netlify.com/drop) → URL instantánea.
- **Vercel**: similar, gratis y rápido.

---

## Estructura del Spreadsheet (se crea automática)

El backend crea estas hojas automáticamente la primera vez que alguien envía un formulario:

| Hoja        | Contenido |
|-------------|-----------|
| `pedidos`   | Necesidades y pedidos de materiales |
| `quejas`    | Reclamos de infraestructura, convivencia, etc. |
| `logros`    | Avances y logros publicados por profes |
| `novedades` | Comunicados de la subcomisión (visibles en inicio) |
| `gestion`   | Avances de gestión (pedidos resueltos, mejoras) |

---

## Fotos y adjuntos

Las fotos que suben los profes se guardan automáticamente en una carpeta de Drive llamada **"Subcomision Fotos"** y se vinculan en el Spreadsheet. No ocupan espacio en el repositorio.

---

## Cambiar la contraseña de admin

Editá esta línea en `index.html`:
```javascript
const ADMIN_PASSWORD = 'subcomision2025';
```
Podés poner cualquier contraseña. No es un sistema de seguridad bancaria — es suficiente para que los profes no entren al panel por accidente.

---

## Agregar o quitar disciplinas

Buscá en `index.html` cualquier bloque `<select>` con opciones de disciplinas y editá la lista. Hay tres (en los tres formularios de profes).

---

## Soporte

Si algo no funciona, los puntos más comunes son:
1. **APPS_SCRIPT_URL no configurada** → el formulario no envía nada.
2. **Acceso de la Web App no es "Cualquier persona"** → error de permisos al cargar datos.
3. **No se hizo nueva implementación después de editar Code.gs** → los cambios no tienen efecto.
