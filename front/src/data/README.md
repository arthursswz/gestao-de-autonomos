# Dados simulados

Os serviços em `services/` utilizam o repositório `persistence/mockStorage.js`, que salva uma coleção por chave `gestao-autonomos:mock:<coleção>` no `localStorage` do navegador.

Na primeira operação assíncrona de cada coleção, o repositório verifica a chave. Se ainda não existir, grava os registros importados de `mock/` e devolve essa cópia inicial. Se já existir uma lista válida, usa-a sem regravar os mocks. Conteúdo JSON inválido ou que não seja lista produz erro explícito; não é apagado nem substituído automaticamente.

As operações leem/gravam novamente o `localStorage` em cada chamada, devolvem cópias dos dados e propagam erros de acesso, gravação e validação como rejeições de Promise. Assim, alterações feitas por CRUD persistem entre carregamentos no mesmo navegador e origem.

## IDs e coleções

IDs presentes nos mocks são mantidos. Itens iniciais da agenda sem ID recebem IDs determinísticos baseados em sua posição; o detalhe do cliente sem ID recebe `cliente-detalhe-1`. Novos itens recebem IDs únicos com prefixo do domínio. Dados que já têm estrutura própria (catálogos de serviços, dados da vitrine, próximos atendimentos, disponibilidade, históricos e resumos) ficam em coleções separadas. Nenhum relacionamento foi criado entre eles.

## Exemplo

```js
import { clientesService } from './data/services/index.js';

const clientes = await clientesService.listar();
const novoCliente = await clientesService.criar({ name: 'Nome', phone: '(00) 00000-0000' });
await clientesService.atualizar(novoCliente.id, { status: 'Ativa' });
await clientesService.excluir(novoCliente.id);
```

Os mocks atuais incluem apresentação e valores formatados como texto. A camada os preserva; validação de domínio, normalização de moeda/data, sincronização entre telas e migração de dados legados não fazem parte desta etapa.
