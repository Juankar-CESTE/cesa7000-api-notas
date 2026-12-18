// Tests de integración: llaman al servidor HTTP como lo haría el navegador.
const server = require('../src/server');

let base;

beforeAll((done) => {
  // Puerto 0: el sistema elige uno libre
  server.listen(0, () => {
    base = `http://localhost:${server.address().port}`;
    done();
  });
});

afterAll((done) => {
  server.closeAllConnections();
  server.close(done);
});

describe('rutas de la API', () => {
  test('GET / devuelve el mensaje', async () => {
    const res = await fetch(base);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ mensaje: 'API de notas CESA7000' });
  });

  test('GET /media calcula la media y si aprueba', async () => {
    const res = await fetch(`${base}/media?notas=5,7,9`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ media: 7, aprobado: true });
  });

  test.each(['0.2,8.2,6.6', '0.2,6.6,8.2'])('la media no depende del orden: %s', async (notas) => {
    const res = await fetch(`${base}/media?notas=${notas}`);
    expect(await res.json()).toEqual({ media: 5, aprobado: true });
  });

  test('una media inferior a cinco no aprueba aunque se muestre redondeada', async () => {
    const res = await fetch(`${base}/media?notas=4.994,5`);
    expect(await res.json()).toEqual({ media: 5, aprobado: false });
  });

  test('una media infinitesimalmente inferior a cinco tampoco aprueba', async () => {
    const res = await fetch(`${base}/media?notas=4.999999999999999,5,5,5`);
    expect(await res.json()).toEqual({ media: 5, aprobado: false });
  });

  test('GET /calificacion devuelve la calificación', async () => {
    const res = await fetch(`${base}/calificacion?nota=7.5`);
    expect(await res.json()).toEqual({ nota: 7.5, calificacion: 'Notable' });
  });
});

describe('errores', () => {
  test('una nota fuera de 0 a 10 responde 400', async () => {
    const res = await fetch(`${base}/calificacion?nota=11`);
    expect(res.status).toBe(400);
  });

  test('una lista vacía responde 400', async () => {
    const res = await fetch(`${base}/media`);
    expect(res.status).toBe(400);
  });

  test('una ruta que no existe responde 404', async () => {
    const res = await fetch(`${base}/no-existe`);
    expect(res.status).toBe(404);
  });

  test('un método que no es GET responde 405', async () => {
    const res = await fetch(base, { method: 'POST' });
    expect(res.status).toBe(405);
  });
});
