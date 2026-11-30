const http = require('http');
const { mediaExacta, media, aprobado, calificacion } = require('./notas');

const PORT = process.env.PORT || 3000;

function responder(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(datos));
}

// Devuelve el valor de un parámetro, o null si no viene. Si viene repetido, es un error (NOTAS-3, decisión 3).
function leerUnico(url, nombre) {
  const valores = url.searchParams.getAll(nombre);
  if (valores.length > 1) throw new Error(`Parámetro repetido: ${nombre}`);
  return valores.length === 1 ? valores[0] : null;
}

// Convierte un texto en número. Solo acepta enteros o decimales con punto (7, 6.5).
// Cualquier otra cosa (vacío, letras, negativos...) devuelve NaN y la validación la rechaza.
function leerNumero(texto) {
  const limpio = (texto || '').trim();
  return /^\d+(\.\d+)?$/.test(limpio) ? Number(limpio) : NaN;
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET') {
    return responder(res, 405, { error: 'Método no permitido' });
  }

  const url = new URL(req.url, 'http://localhost');

  try {
    if (url.pathname === '/media') {
      const texto = (leerUnico(url, 'notas') || '').trim();
      const notas = texto === '' ? [] : texto.split(',').map(leerNumero);
      const exacta = mediaExacta(notas);
      return responder(res, 200, { media: media(notas), aprobado: aprobado(exacta) });
    }

    if (url.pathname === '/calificacion') {
      const valor = leerUnico(url, 'nota');
      if (valor === null) throw new Error('Falta el parámetro nota');
      const nota = leerNumero(valor);
      return responder(res, 200, { nota, calificacion: calificacion(nota) });
    }

    if (url.pathname === '/') {
      return responder(res, 200, { mensaje: 'API de notas CESA7000' });
    }

    return responder(res, 404, { error: 'Ruta no encontrada' });
  } catch (error) {
    return responder(res, 400, { error: error.message });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`Escuchando en el puerto ${PORT}`));
}

module.exports = server;
