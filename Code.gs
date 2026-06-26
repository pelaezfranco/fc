// ============================================================
// SUBCOMISIÓN DE DEPORTES DE CONTACTO
// Backend — Google Apps Script
//
// Instrucciones de setup en README.md
// ============================================================

// ID del Google Spreadsheet donde se guardan los datos
// Reemplazá este valor por el ID de tu hoja (lo encontrás en la URL)
const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI';

// ============================================================
// GET — Lectura de datos (desde la web al cargar)
// ============================================================
function doGet(e) {
  const hoja = e.parameter.hoja;
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  try {
    const sheet = ss.getSheetByName(hoja);
    if (!sheet) {
      return jsonResponse({ data: [] });
    }
    
    const rows = sheet.getDataRange().getValues();
    if (rows.length <= 1) {
      return jsonResponse({ data: [] });
    }
    
    const headers = rows[0];
    const data = rows.slice(1).map((row, idx) => {
      const obj = { rowId: idx + 2 }; // +2 porque fila 1 es header
      headers.forEach((h, i) => obj[h] = row[i]);
      return obj;
    }).reverse(); // Más recientes primero
    
    return jsonResponse({ data });
    
  } catch (err) {
    return jsonResponse({ data: [], error: err.message });
  }
}

// ============================================================
// POST — Escritura de datos (formularios y actualizaciones)
// ============================================================
function doPost(e) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let data;
  
  try {
    data = JSON.parse(e.postData.contents);
  } catch {
    return jsonResponse({ ok: false, error: 'JSON inválido' });
  }
  
  const tipo = data.tipo;
  
  try {
    
    // ---- Actualizar estado de un reporte ----
    if (tipo === 'actualizar_estado') {
      const sheet = ss.getSheetByName(data.hoja);
      if (!sheet) return jsonResponse({ ok: false, error: 'Hoja no encontrada' });
      
      const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
      const colEstado = headers.indexOf('estado') + 1;
      if (colEstado === 0) return jsonResponse({ ok: false, error: 'Columna estado no encontrada' });
      
      sheet.getRange(data.rowId, colEstado).setValue(data.estado);
      return jsonResponse({ ok: true });
    }
    
    // ---- Reporte de pedido ----
    if (tipo === 'pedido') {
      const sheet = getOrCreateSheet(ss, 'pedidos', [
        'fecha','nombre','disciplina','descripcion','urgencia','estado','imagenUrl'
      ]);
      const imagenUrl = data.imagen ? guardarImagen(ss, data.imagen, 'pedido') : '';
      sheet.appendRow([
        data.fecha, data.nombre, data.disciplina,
        data.descripcion, data.urgencia || 'Sin urgencia — puede esperar',
        'pendiente', imagenUrl
      ]);
      return jsonResponse({ ok: true });
    }
    
    // ---- Reporte de queja ----
    if (tipo === 'queja') {
      const sheet = getOrCreateSheet(ss, 'quejas', [
        'fecha','nombre','disciplina','categoria','descripcion','impacto','estado','imagenUrl'
      ]);
      const imagenUrl = data.imagen ? guardarImagen(ss, data.imagen, 'queja') : '';
      sheet.appendRow([
        data.fecha, data.nombre, data.disciplina,
        data.categoria, data.descripcion,
        data.impacto || 'No directamente',
        'pendiente', imagenUrl
      ]);
      return jsonResponse({ ok: true });
    }
    
    // ---- Logro ----
    if (tipo === 'logro') {
      const sheet = getOrCreateSheet(ss, 'logros', [
        'fecha','nombre','disciplina','descripcion','imagenUrl'
      ]);
      const imagenUrl = data.imagen ? guardarImagen(ss, data.imagen, 'logro') : '';
      sheet.appendRow([
        data.fecha, data.nombre, data.disciplina,
        data.descripcion, imagenUrl
      ]);
      return jsonResponse({ ok: true });
    }
    
    // ---- Novedad general (admin) ----
    if (tipo === 'novedad') {
      const sheet = getOrCreateSheet(ss, 'novedades', [
        'fecha','titulo','contenido'
      ]);
      sheet.appendRow([data.fecha, data.titulo, data.contenido]);
      return jsonResponse({ ok: true });
    }
    
    // ---- Avance de gestión (admin) ----
    if (tipo === 'gestion') {
      const sheet = getOrCreateSheet(ss, 'gestion', [
        'fecha','titulo','detalle','disciplina'
      ]);
      sheet.appendRow([
        data.fecha, data.titulo,
        data.detalle || '', data.disciplina || ''
      ]);
      return jsonResponse({ ok: true });
    }
    
    return jsonResponse({ ok: false, error: 'Tipo de dato desconocido: ' + tipo });
    
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

// ============================================================
// HELPERS
// ============================================================

// Devuelve la hoja por nombre; la crea con headers si no existe
function getOrCreateSheet(ss, nombre, headers) {
  let sheet = ss.getSheetByName(nombre);
  if (!sheet) {
    sheet = ss.insertSheet(nombre);
    sheet.appendRow(headers);
    // Dar formato a la primera fila
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#E8E6DE');
  }
  return sheet;
}

// Guarda una imagen en base64 como Drive file y devuelve su URL pública
// Las imágenes se guardan en una subcarpeta "Fotos" dentro de Drive
function guardarImagen(ss, base64data, prefijo) {
  try {
    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64data),
      'image/jpeg',
      `${prefijo}_${Date.now()}.jpg`
    );
    
    // Carpeta "Subcomision Fotos" — la crea si no existe
    const folders = DriveApp.getFoldersByName('Subcomision Fotos');
    let folder;
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder('Subcomision Fotos');
    }
    
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return 'https://drive.google.com/uc?id=' + file.getId();
    
  } catch (err) {
    console.error('Error guardando imagen:', err);
    return '';
  }
}

// Respuesta JSON con headers CORS para que la web pueda hacer fetch
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
