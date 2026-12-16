const OK = { ok: true, mensaje: "" };

export function validarRequeridos(member) {
  if (!member.name || !member.document || !member.birthDate || !member.plan) {
    return { ok: false, mensaje: "Todos los campos son obligatorios." };
  }
  return OK;
}

export function validarDocumento(document) {
  const soloNumeros = /^[0-9]{6,10}$/;

  if (!soloNumeros.test(document)) {
    return { ok: false, mensaje: "El documento debe tener solo números, entre 6 y 10 dígitos." };
  }
  return OK;
}

function calcularEdad(birthDate) {
  const [anio, mes, dia] = birthDate.split("-").map(Number);
  const hoy = new Date();

  let edad = hoy.getFullYear() - anio;
  const mesActual = hoy.getMonth() + 1;
  const diaActual = hoy.getDate();

  if (mesActual < mes || (mesActual === mes && diaActual < dia)) {
    edad--;
  }
  return edad;
}

export function validarFechaNacimiento(birthDate) {
  const [anio, mes, dia] = birthDate.split("-").map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  if (fecha > hoy) {
    return { ok: false, mensaje: "La fecha de nacimiento no puede ser futura." };
  }
  if (calcularEdad(birthDate) < 18) {
    return { ok: false, mensaje: "Debe inscribirse con un acudiente en la recepción." };
  }
  return OK;
}

export function validarSocio(member) {
  const validaciones = [
    () => validarRequeridos(member),
    () => validarDocumento(member.document),
    () => validarFechaNacimiento(member.birthDate),
  ];

  for (const validar of validaciones) {
    const resultado = validar();
    if (!resultado.ok) {
      return resultado;
    }
  }
  return OK;
}