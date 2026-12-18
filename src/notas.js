// Funciones de cálculo de notas (escala de 0 a 10)

function validarNota(nota) {
  if (typeof nota !== 'number' || Number.isNaN(nota) || nota < 0 || nota > 10) {
    throw new Error('La nota debe ser un número entre 0 y 10');
  }
}

function sumaDecimal(notas) {
  if (!Array.isArray(notas) || notas.length === 0) {
    throw new Error('Hace falta al menos una nota');
  }
  notas.forEach(validarNota);
  // Suma las representaciones decimales como enteros a escala común para
  // evitar que el orden de los sumandos altere la decisión de aprobado.
  const decimales = notas.map((nota) => {
    const [mantisa, exponente = '0'] = nota.toString().split('e');
    const [entera, fraccion = ''] = mantisa.split('.');
    return { entero: BigInt(entera + fraccion), escala: fraccion.length - Number(exponente) };
  });
  const escala = Math.max(0, ...decimales.map((valor) => valor.escala));
  const suma = decimales.reduce(
    (total, valor) => total + valor.entero * 10n ** BigInt(escala - valor.escala), 0n,
  );
  return { suma, escala };
}

// La representación numérica de la media se usa para mostrar el resultado.
function mediaExacta(notas) {
  const { suma, escala } = sumaDecimal(notas);
  return Number(`${suma}e-${escala}`) / notas.length;
}

// La decisión usa la suma decimal antes de convertirla a número binario.
function aprobadoMedia(notas) {
  const { suma, escala } = sumaDecimal(notas);
  return suma >= 5n * BigInt(notas.length) * 10n ** BigInt(escala);
}

// Media a dos decimales, para mostrar.
function media(notas) {
  return Math.round(mediaExacta(notas) * 100) / 100;
}

function aprobado(nota) {
  validarNota(nota);
  return nota >= 5;
}

function calificacion(nota) {
  validarNota(nota);
  if (nota < 5) return 'Suspenso';
  if (nota < 6) return 'Aprobado';
  if (nota < 7) return 'Bien';
  if (nota < 9) return 'Notable';
  return 'Sobresaliente';
}

module.exports = { media, mediaExacta, aprobadoMedia, aprobado, calificacion };
