import api from './api';

// Gera as chamadas padrão de CRUD para uma rota
function crud(rota) {
  return {
    listar: () => api.get(rota).then((r) => r.data),
    listarAtivos: () => api.get(`${rota}/ativos`).then((r) => r.data),
    criar: (dados) => api.post(rota, dados).then((r) => r.data),
    atualizar: (id, dados) => api.put(`${rota}/${id}`, dados).then((r) => r.data),
    alterarAtivo: (id, ativo) => api.patch(`${rota}/${id}/ativo`, { ativo }).then((r) => r.data),
    excluir: (id) => api.delete(`${rota}/${id}`),
  };
}

export const usuarios = crud('/usuarios');
export const tiposMarmita = crud('/tipos-marmita');
export const acompanhamentos = crud('/acompanhamentos');