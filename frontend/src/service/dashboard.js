import api from './api';

// data é opcional (formato AAAA-MM-DD). Sem data, o backend usa o dia atual.
const params = (data) => (data ? { params: { data } } : {});

export const dashboard = {
  resumoPedidos: (data) => api.get('/dashboard/resumo-pedidos', params(data)).then((r) => r.data),
  resumoCompras: (data) => api.get('/dashboard/resumo-compras', params(data)).then((r) => r.data),
};