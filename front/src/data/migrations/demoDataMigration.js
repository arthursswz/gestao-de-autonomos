const agendamentosLegados = {
  'agenda-inicial-1': { servicoAnterior: 'Manicure', service: 'Pedicure Completa', serviceId: 5 },
  'agenda-inicial-2': { servicoAnterior: 'Podologia', service: 'Spa dos Pés', serviceId: 2 },
  'agenda-inicial-3': { servicoAnterior: 'Manicure', service: 'Pedicure Completa', serviceId: 5 },
  'agenda-inicial-4': { servicoAnterior: 'Podologia', service: 'Spa dos Pés', serviceId: 2 },
};

const datasLegadas = {
  1: { anterior: '26/05', atualizada: '2026-05-26' },
  2: { anterior: '26/05', atualizada: '2026-05-26' },
  3: { anterior: '25/05', atualizada: '2026-05-25' },
  4: { anterior: '25/05', atualizada: '2026-05-25' },
};

export function migrarAgendamentosDemonstracao(registros) {
  return registros.map((registro) => {
    const destino = agendamentosLegados[String(registro.id)];
    if (!destino) return registro;

    const idJaCorrigido = String(registro.serviceId) === String(destino.serviceId)
      && registro.service === destino.service;
    if (idJaCorrigido) return registro;

    const semVinculo = registro.serviceId === undefined || registro.serviceId === null || registro.serviceId === '';
    const servicoLegadoEsperado = semVinculo && registro.service === destino.servicoAnterior;
    const nomeJaAtualizadoSemId = semVinculo && registro.service === destino.service;
    if (!servicoLegadoEsperado && !nomeJaAtualizadoSemId) return registro;

    return { ...registro, service: destino.service, serviceId: destino.serviceId };
  });
}

export function migrarMovimentacoesDemonstracao(registros) {
  return registros.map((registro) => {
    const destino = datasLegadas[String(registro.id)];
    if (!destino || registro.data === destino.atualizada) return registro;
    if (registro.data !== destino.anterior) return registro;
    return { ...registro, data: destino.atualizada };
  });
}
