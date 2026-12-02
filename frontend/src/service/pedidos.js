import api from './api';

export const pedidos = {
  registrar: (dados) => api.post('/pedidos', dados).then((r) => r.data),
  listar: (status) => api.get('/pedidos', { params: status ? { status } : {} }).then((r) => r.data),
  atualizarStatus: (id, status) => api.put(`/pedidos/${id}/status`, { status }).then((r) => r.data),
};