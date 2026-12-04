const invalid = (message) => Object.assign(new Error(message), { status: 400 });

const serviceFields = ['name', 'description', 'category', 'durationMinutes', 'price'];

function normalizedText(value, field, maxLength, { allowEmpty = false } = {}) {
  if (typeof value !== 'string') throw invalid(`${field} deve ser um texto.`);
  const text = value.trim();
  if ((!allowEmpty && !text) || text.length > maxLength) {
    throw invalid(`${field} é obrigatório e deve ter no máximo ${maxLength} caracteres.`);
  }
  return text;
}

function normalizedPrice(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw invalid('Preço inválido.');
    value = String(value);
  }
  if (typeof value !== 'string' || !/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(value.trim())) {
    throw invalid('Preço deve ser um valor não negativo com até duas casas decimais.');
  }
  return value.trim();
}

export function normalizeServiceInput(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw invalid('Envie os dados do serviço como um objeto.');
  }

  const data = {};
  const validators = {
    name: (value) => normalizedText(value, 'Nome', 120),
    description: (value) => normalizedText(value, 'Descrição', 5000, { allowEmpty: true }),
    category: (value) => normalizedText(value, 'Categoria', 80, { allowEmpty: true }),
    durationMinutes: (value) => {
      if (!Number.isInteger(value) || value <= 0 || value > 720) {
        throw invalid('Duração deve ser um número inteiro entre 1 e 720 minutos.');
      }
      return value;
    },
    price: normalizedPrice,
  };

  for (const field of serviceFields) {
    if (Object.hasOwn(input, field)) data[field] = validators[field](input[field]);
    else if (!partial) throw invalid(`${field} é obrigatório.`);
  }
  return data;
}

export function newAppointmentSnapshot(service) {
  return { durationMinutes: service.durationMinutes, contractedPrice: service.price };
}

export function updatedAppointmentSnapshot(current, selectedService, serviceChanged) {
  if (serviceChanged) return newAppointmentSnapshot(selectedService);
  return { durationMinutes: current.durationMinutes, contractedPrice: current.contractedPrice };
}
