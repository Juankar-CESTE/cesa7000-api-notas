// Tests generados desde docs/scrum/h2-especificacion-api.md (NOTAS-3).
// Cada bloque sigue el orden de la especificación: reglas generales, /media, /calificacion y rutas.
const server = require('../src/server');

let base;

beforeAll((done) => {
  server.listen(0, () => {
    base = `http://localhost:${server.address().port}`;
    done();
  });
});

afterAll((done) => {
  server.closeAllConnections();
  server.close(done);
});

const MENSAJE_NOTA = 'La nota debe ser un número entre 0 y 10';

async function pedir(ruta, metodo = 'GET') {
  const res = await fetch(base + ruta, { method: metodo });
  return { status: res.status, cuerpo: await res.json() };
}

describe('R1 y R2: métodos y rutas', () => {
  test.each([
    ['POST', '/'],
    ['PUT', '/calificacion?nota=5'],
    ['DELETE', '/media?notas=5'],
    ['POST', '/no-existe'],
  ])('%s %s responde 405', async (metodo, ruta) => {
    const { status, cuerpo } = await pedir(ruta, metodo);
    expect(status).toBe(405);
    expect(cuerpo).toEqual({ error: 'Método no permitido' });
  });

  test.each(['/no-existe', '/media/extra', '/media/'])('GET %s responde 404', async (ruta) => {
    const { status, cuerpo } = await pedir(ruta);
    expect(status).toBe(404);
    expect(cuerpo).toEqual({ error: 'Ruta no encontrada' });
  });
});

describe('R3 y R4: formato de las notas', () => {
  test.each([
    ['notación científica', '/calificacion?nota=1e1'],
    ['coma decimal', '/calificacion?nota=7,5'],
    ['punto inicial', '/calificacion?nota=.5'],
    ['punto final', '/calificacion?nota=5.'],
    ['negativa', '/calificacion?nota=-0.5'],
    ['fuera de rango', '/calificacion?nota=10.01'],
    ['texto', '/calificacion?nota=abc'],
    ['vacía', '/calificacion?nota='],
  ])('nota con formato no válido (%s) responde 400', async (_, ruta) => {
    const { status, cuerpo } = await pedir(ruta);
    expect(status).toBe(400);
    expect(cuerpo).toEqual({ error: MENSAJE_NOTA });
  });
});

describe('GET /media', () => {
  test('lista válida: media y aprobado', async () => {
    expect(await pedir('/media?notas=5,7,9')).toEqual({
      status: 200,
      cuerpo: { media: 7, aprobado: true },
    });
  });

  test.each([
    ['sin parámetro', '/media'],
    ['parámetro vacío', '/media?notas='],
    ['solo espacios', '/media?notas=%20'],
  ])('lista vacía (%s) responde 400', async (_, ruta) => {
    const { status, cuerpo } = await pedir(ruta);
    expect(status).toBe(400);
    expect(cuerpo).toEqual({ error: 'Hace falta al menos una nota' });
  });

  test.each([
    ['texto en lugar de número', '/media?notas=5,abc,7'],
    ['nota negativa', '/media?notas=-1,5'],
    ['nota fuera de rango', '/media?notas=11'],
    ['notación científica', '/media?notas=1e1'],
    ['elemento vacío', '/media?notas=5,,7'],
    ['coma final', '/media?notas=5,7,'],
  ])('nota no válida (%s) responde 400', async (_, ruta) => {
    const { status, cuerpo } = await pedir(ruta);
    expect(status).toBe(400);
    expect(cuerpo).toEqual({ error: MENSAJE_NOTA });
  });

  test('los límites 0 y 10 se aceptan', async () => {
    expect(await pedir('/media?notas=10,0')).toEqual({
      status: 200,
      cuerpo: { media: 5, aprobado: true },
    });
  });

  test('espacios alrededor de cada número se ignoran', async () => {
    expect((await pedir('/media?notas=%205%20,%207')).cuerpo).toEqual({ media: 6, aprobado: true });
  });

  test('decimales: la media se redondea a 2 cifras', async () => {
    expect((await pedir('/media?notas=6.5,7.25')).cuerpo).toEqual({ media: 6.88, aprobado: true });
    expect((await pedir('/media?notas=5.555,5.556')).cuerpo).toEqual({ media: 5.56, aprobado: true });
  });

  test('todo ceros no aprueba', async () => {
    expect((await pedir('/media?notas=0,0,0')).cuerpo).toEqual({ media: 0, aprobado: false });
  });

  // Decisión 1 de la especificación: el aprobado se decide sobre la media sin redondear.
  test('aprobado usa la media exacta, no la redondeada (4,994 y 5,0 dan 4,997)', async () => {
    expect((await pedir('/media?notas=4.994,5.0')).cuerpo.aprobado).toBe(false);
  });

  // Decisión 3 de la especificación: un parámetro repetido se rechaza.
  test('un parámetro notas repetido responde 400', async () => {
    const { status, cuerpo } = await pedir('/media?notas=5&notas=7');
    expect(status).toBe(400);
    expect(cuerpo).toEqual({ error: 'Parámetro repetido: notas' });
  });
});

describe('GET /calificacion', () => {
  test.each([
    [0, 'Suspenso'],
    [4.99, 'Suspenso'],
    [5, 'Aprobado'],
    [6, 'Bien'],
    [7, 'Notable'],
    [8.99, 'Notable'],
    [9, 'Sobresaliente'],
    [10, 'Sobresaliente'],
  ])('nota %p es %s', async (nota, esperada) => {
    const { status, cuerpo } = await pedir(`/calificacion?nota=${nota}`);
    expect(status).toBe(200);
    expect(cuerpo).toEqual({ nota, calificacion: esperada });
  });

  // Decisión 2 de la especificación: si falta el parámetro, el mensaje lo dice.
  test('sin parámetro nota responde 400 con mensaje específico', async () => {
    const { status, cuerpo } = await pedir('/calificacion');
    expect(status).toBe(400);
    expect(cuerpo).toEqual({ error: 'Falta el parámetro nota' });
  });

  test('nota fuera de rango responde 400 con el mensaje de valor no válido', async () => {
    expect((await pedir('/calificacion?nota=11')).cuerpo).toEqual({ error: MENSAJE_NOTA });
  });

  test('parámetro nota repetido responde 400', async () => {
    const { status, cuerpo } = await pedir('/calificacion?nota=5&nota=7');
    expect(status).toBe(400);
    expect(cuerpo).toEqual({ error: 'Parámetro repetido: nota' });
  });
});

describe('GET /', () => {
  test('devuelve el mensaje de bienvenida', async () => {
    expect(await pedir('/')).toEqual({ status: 200, cuerpo: { mensaje: 'API de notas CESA7000' } });
  });
});
