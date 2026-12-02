const STORAGE_PREFIX = 'gestao-autonomos:mock:';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    throw new Error(`Não foi possível ler o armazenamento local: ${error.message}`);
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new Error(`Não foi possível gravar no armazenamento local: ${error.message}`);
  }
}

function ensureCollection(collection, initialData, migrateExisting) {
  const key = `${STORAGE_PREFIX}${collection}`;
  const existing = readStorage(key);

  if (existing !== null) {
    try {
      const parsed = JSON.parse(existing);
      if (!Array.isArray(parsed)) throw new Error('O conteúdo persistido não é uma lista.');
      if (!migrateExisting) return parsed;

      const migrated = migrateExisting(parsed);
      if (!Array.isArray(migrated)) throw new Error('A migraÃ§Ã£o deve retornar uma lista.');
      if (JSON.stringify(migrated) !== JSON.stringify(parsed)) writeStorage(key, migrated);
      return migrated;
    } catch (error) {
      throw new Error(`Dados inválidos na coleção "${collection}": ${error.message}`);
    }
  }

  const seededData = typeof initialData === 'function' ? initialData() : initialData;
  writeStorage(key, seededData);
  return clone(seededData);
}

export function createMockRepository(collection, initialData, { idPrefix = collection, migrateExisting } = {}) {
  const key = `${STORAGE_PREFIX}${collection}`;

  function readAll() {
    return ensureCollection(collection, initialData, migrateExisting);
  }

  function writeAll(records) {
    writeStorage(key, records);
    return records;
  }

  function nextId(records) {
    const usedIds = new Set(records.map(record => String(record.id)));
    let id;
    do {
      id = `${idPrefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
    } while (usedIds.has(id));
    return id;
  }

  return {
    async listar() {
      return clone(readAll());
    },
    async buscarPorId(id) {
      const record = readAll().find(item => String(item.id) === String(id));
      return record ? clone(record) : null;
    },
    async criar(data) {
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw new TypeError('Os dados para criação devem ser um objeto.');
      }
      const records = readAll();
      const record = { ...data, id: data.id ?? nextId(records) };
      if (records.some(item => String(item.id) === String(record.id))) {
        throw new Error(`Já existe um registro com o ID "${record.id}".`);
      }
      writeAll([...records, record]);
      return clone(record);
    },
    async atualizar(id, changes) {
      if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
        throw new TypeError('As alterações devem ser um objeto.');
      }
      const records = readAll();
      const index = records.findIndex(item => String(item.id) === String(id));
      if (index === -1) throw new Error(`Registro com ID "${id}" não encontrado.`);
      const updated = { ...records[index], ...changes, id: records[index].id };
      records[index] = updated;
      writeAll(records);
      return clone(updated);
    },
    async excluir(id) {
      const records = readAll();
      const index = records.findIndex(item => String(item.id) === String(id));
      if (index === -1) throw new Error(`Registro com ID "${id}" não encontrado.`);
      const [removed] = records.splice(index, 1);
      writeAll(records);
      return clone(removed);
    },
  };
}
