import api from './api';

// Compras (ADMIN e COZINHEIRO)
export const compras = {
  listar: () => api.get('/compras').then((r) => r.data),
  criar: (dados) => api.post('/compras', dados).then((r) => r.data),
  excluir: (id) => api.delete(`/compras/${id}`),
};

// Itens de compra
export const itensCompra = {
  listar: () => api.get('/itens-compra').then((r) => r.data),
  criar: (dados) => api.post('/itens-compra', dados).then((r) => r.data),
  alterarStatus: (id, status) =>
    api.put(`/itens-compra/${id}/status`, { status }).then((r) => r.data),
  excluir: (id) => api.delete(`/itens-compra/${id}`),
};