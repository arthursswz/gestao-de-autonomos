function normalizarTexto(value) {
  return String(value ?? '').trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function dataLocalIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseData(value) {
  if (typeof value !== 'string') return null;
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const [, year, month, day] = iso.map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
    return { iso: value, complete: true };
  }

  const br = value.match(/^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/);
  if (!br) return null;
  const day = Number(br[1]);
  const month = Number(br[2]);
  const year = br[3] ? Number(br[3]) : null;
  const validationYear = year ?? 2000;
  const date = new Date(validationYear, month - 1, day);
  if (date.getFullYear() !== validationYear || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return { iso: year ? `${year}-${br[2]}-${br[1]}` : null, complete: year !== null, month, day };
}

function parseValor(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string') return null;
  const normalized = value.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(?:\D|$))/g, '').replace(',', '.');
  if (!normalized || !/^-?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function deduplicarPorId(records) {
  const ids = new Set();
  return records.filter((record) => {
    if (record.id === undefined || record.id === null) return true;
    const id = String(record.id);
    if (ids.has(id)) return false;
    ids.add(id);
    return true;
  });
}

function obterTipo(movimentacao) {
  const tipo = normalizarTexto(movimentacao.tipo ?? movimentacao.type);
  if (['entrada', 'receita', 'income'].includes(tipo)) return 'entrada';
  if (['saida', 'despesa', 'expense'].includes(tipo)) return 'saida';
  // Compatibilidade com a coleção antiga, que representa pagamentos de serviços.
  if (movimentacao.cliente || movimentacao.servico) return 'entrada';
  return null;
}

export function obterIntervaloFinanceiro(periodo, now, inicio, fim) {
  const hoje = dataLocalIso(now);
  if (periodo === 'Todos') return { start: null, end: null, valid: true };
  if (periodo === 'Hoje') return { start: hoje, end: hoje, valid: true };
  if (periodo === 'Semana') {
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    return { start: dataLocalIso(monday), end: dataLocalIso(sunday), valid: true };
  }
  if (periodo === 'Mês') {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start: dataLocalIso(first), end: dataLocalIso(last), valid: true };
  }

  const valid = Boolean(inicio && fim && inicio <= fim
    && parseData(inicio)?.complete && parseData(fim)?.complete);
  return { start: inicio, end: fim, valid };
}

function dataPodePertencerAoIntervalo(value, range) {
  const parsed = parseData(value);
  if (!parsed) return true;
  if (parsed.complete) return parsed.iso >= range.start && parsed.iso <= range.end;

  const startYear = Number(range.start.slice(0, 4));
  const endYear = Number(range.end.slice(0, 4));
  for (let year = startYear - 1; year <= endYear + 1; year += 1) {
    const candidate = `${year}-${String(parsed.month).padStart(2, '0')}-${String(parsed.day).padStart(2, '0')}`;
    if (candidate >= range.start && candidate <= range.end) return true;
  }
  return false;
}

export function calcularResumoFinanceiro(records, range) {
  if (!range.valid) {
    return { receitas: null, despesas: null, saldo: null, intervaloValido: false, incompleto: { receitas: false, despesas: false } };
  }

  let receitas = 0;
  let despesas = 0;
  let receitaIncompleta = false;
  let despesaIncompleta = false;

  for (const item of deduplicarPorId(records)) {
    const tipo = obterTipo(item);
    const status = normalizarTexto(item.status);
    const statusRecebido = status === 'recebido';
    const statusPago = ['pago', 'paga'].includes(status);
    const tipoPotencial = tipo ?? (statusRecebido ? 'entrada' : statusPago ? 'saida' : null);
    if (!tipoPotencial) continue;
    if (status === 'pendente' && tipo) continue;

    if (range.start !== null) {
      const data = parseData(item.data);
      if (!data?.complete) {
        if (dataPodePertencerAoIntervalo(item.data, range)) {
          if (tipoPotencial === 'entrada') receitaIncompleta = true;
          else despesaIncompleta = true;
        }
        continue;
      }
      if (data.iso < range.start || data.iso > range.end) continue;
    }

    const statusValido = tipo === 'entrada' ? statusRecebido
      : tipo === 'saida' ? statusPago
        : false;
    if (!statusValido) {
      if (tipoPotencial === 'entrada') receitaIncompleta = true;
      else despesaIncompleta = true;
      continue;
    }

    const valor = parseValor(item.valor);
    if (valor === null) {
      if (tipoPotencial === 'entrada') receitaIncompleta = true;
      else despesaIncompleta = true;
      continue;
    }
    if (tipoPotencial === 'entrada') receitas += valor;
    else despesas += valor;
  }

  return {
    receitas: receitaIncompleta ? null : receitas,
    despesas: despesaIncompleta ? null : despesas,
    saldo: receitaIncompleta || despesaIncompleta ? null : receitas - despesas,
    intervaloValido: true,
    incompleto: { receitas: receitaIncompleta, despesas: despesaIncompleta },
  };
}

export function dadosReceitaConfiaveisParaMeta(records, range) {
  if (!Array.isArray(records) || !range?.valid || !range.start || !range.end) return false;

  for (const item of deduplicarPorId(records)) {
    const tipo = obterTipo(item);
    const status = normalizarTexto(item.status);
    const statusRecebido = status === 'recebido';
    const statusPago = ['pago', 'paga'].includes(status);
    const tipoPotencial = tipo ?? (statusRecebido ? 'entrada' : statusPago ? 'saida' : null);
    if (!tipoPotencial || tipoPotencial !== 'entrada') continue;
    if (status === 'pendente' && tipo) continue;

    const data = parseData(item.data);
    if (!data?.complete) {
      if (dataPodePertencerAoIntervalo(item.data, range)) return false;
      continue;
    }
    if (data.iso < range.start || data.iso > range.end) continue;
    if (tipo !== 'entrada' || !statusRecebido) return false;

    const valor = parseValor(item.valor);
    if (valor === null || valor <= 0) return false;
    if (item.id === undefined || item.id === null || String(item.id).trim() === '') return false;
  }

  return true;
}

export function formatarMoeda(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function ehMovimentacaoLiquidada(item) {
  const tipo = obterTipo(item);
  const status = normalizarTexto(item.status);
  if (tipo === 'entrada') return status === 'recebido';
  if (tipo === 'saida') return ['pago', 'paga'].includes(status);
  return false;
}

function obterPeriodoAgrupamento(periodo, range) {
  if (periodo === 'Todos' || range.start === null) return 'mes';
  if (periodo === 'Hoje' || periodo === 'Semana') return 'dia';
  if (periodo === 'Mês') return 'semana';
  const start = new Date(`${range.start}T00:00:00`);
  const end = new Date(`${range.end}T00:00:00`);
  const dias = Math.round((end - start) / 86_400_000) + 1;
  return dias <= 14 ? 'dia' : dias <= 90 ? 'semana' : 'mes';
}

function chaveDaSerie(iso, agrupamento) {
  const [year, month, day] = iso.split('-').map(Number);
  if (agrupamento === 'dia') return { key: iso, label: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}` };
  if (agrupamento === 'semana') {
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    const monday = dataLocalIso(date);
    return { key: monday, label: `Sem. ${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}` };
  }
  return { key: `${year}-${String(month).padStart(2, '0')}`, label: new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit' }).format(new Date(year, month - 1, 1)) };
}

export function calcularSeriesFinanceiras(records, range, periodo) {
  if (!range.valid) return { series: [], intervaloValido: false, datasIncompletas: 0, valoresInvalidos: 0 };
  const agrupamento = obterPeriodoAgrupamento(periodo, range);
  const seriesPorChave = new Map();
  let datasIncompletas = 0;
  let valoresInvalidos = 0;
  const vistos = new Set();

  for (const item of records) {
    if (item.id !== undefined && item.id !== null) {
      const id = String(item.id);
      if (vistos.has(id)) continue;
      vistos.add(id);
    }
    if (!ehMovimentacaoLiquidada(item)) continue;
    const parsedDate = parseData(item.data);
    if (!parsedDate?.complete) {
      if (range.start === null || dataPodePertencerAoIntervalo(item.data, range)) datasIncompletas += 1;
      continue;
    }
    if (range.start !== null && (parsedDate.iso < range.start || parsedDate.iso > range.end)) continue;
    const value = parseValor(item.valor);
    if (value === null || value < 0) {
      valoresInvalidos += 1;
      continue;
    }
    const { key, label } = chaveDaSerie(parsedDate.iso, agrupamento);
    const current = seriesPorChave.get(key) ?? { key, label, receitas: 0, despesas: 0, registros: 0 };
    const type = obterTipo(item);
    if (type === 'entrada') current.receitas += value;
    else if (type === 'saida') current.despesas += value;
    current.registros += 1;
    seriesPorChave.set(key, current);
  }

  return {
    series: [...seriesPorChave.values()].sort((a, b) => a.key.localeCompare(b.key)),
    intervaloValido: true,
    datasIncompletas,
    valoresInvalidos,
  };
}

export function calcularAtendimentosPorServico(appointments, catalogo, range) {
  if (!range.valid) return { servicos: [], naoClassificados: 0, datasIncompletas: 0, intervaloValido: false };
  const porId = new Map(catalogo.map((servico) => [String(servico.id), servico]));
  const contagens = new Map();
  const vistos = new Set();
  let naoClassificados = 0;
  let datasIncompletas = 0;

  for (const appointment of appointments) {
    if (appointment.id !== undefined && appointment.id !== null) {
      const id = String(appointment.id);
      if (vistos.has(id)) continue;
      vistos.add(id);
    }
    const status = normalizarTexto(appointment.status);
    if (status !== 'concluido' || status === 'cancelado') continue;
    const parsedDate = parseData(appointment.date);
    if (!parsedDate?.complete) {
      if (range.start === null || dataPodePertencerAoIntervalo(appointment.date, range)) datasIncompletas += 1;
      continue;
    }
    if (range.start !== null && (parsedDate.iso < range.start || parsedDate.iso > range.end)) continue;

    let servico = null;
    if (appointment.serviceId !== undefined && appointment.serviceId !== null && appointment.serviceId !== '') {
      servico = porId.get(String(appointment.serviceId)) ?? null;
    } else {
      const nomeLegado = String(appointment.service ?? '').trim();
      const correspondencias = catalogo.filter((item) => String(item.nome ?? '').trim() === nomeLegado);
      if (nomeLegado && correspondencias.length === 1) [servico] = correspondencias;
    }

    if (!servico) {
      naoClassificados += 1;
      continue;
    }
    const key = String(servico.id);
    const current = contagens.get(key) ?? { id: key, nome: servico.nome, quantidade: 0 };
    current.quantidade += 1;
    contagens.set(key, current);
  }

  return {
    servicos: [...contagens.values()].sort((a, b) => b.quantidade - a.quantidade || a.nome.localeCompare(b.nome, 'pt-BR')),
    naoClassificados,
    datasIncompletas,
    intervaloValido: true,
  };
}
