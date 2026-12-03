const { media, aprobado, calificacion } = require('../src/notas');

test('calcula la media de varias notas', () => {
  expect(media([5, 7, 9])).toBe(8);
});

test('un 4,9 no es un aprobado', () => {
  expect(aprobado(4.9)).toBe(false);
});

test('un 7,5 es un notable', () => {
  expect(calificacion(7.5)).toBe('Notable');
});

test('la media rechaza una lista vacía', () => {
  expect(() => media([])).toThrow('Hace falta al menos una nota');
});

test('una nota fuera de 0 a 10 no es válida', () => {
  expect(() => aprobado(11)).toThrow('entre 0 y 10');
});

test('los límites de la escala se califican bien', () => {
  expect(calificacion(0)).toBe('Suspenso');
  expect(calificacion(9)).toBe('Sobresaliente');
});
