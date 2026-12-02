import React, { useState, useEffect } from 'react';
import { pedidos } from '../service/pedidos';

const PROXIMO = {
  REGISTRADO: 'ENVIADO_PARA_COZINHA',
  ENVIADO_PARA_COZINHA: 'EM_PREPARO',
  EM_PREPARO: 'PRONTO',
  PRONTO: 'FINALIZADO',
};

const ROTULO = {
  REGISTRADO: 'Registrado',
  ENVIADO_PARA_COZINHA: 'Na cozinha',
  EM_PREPARO: 'Em preparo',
  PRONTO: 'Pronto',
  FINALIZADO: 'Finalizado',
};

const COR = {
  REGISTRADO: 'text-slate-300 border-slate-600',
  ENVIADO_PARA_COZINHA: 'text-blue-300 border-blue-700',
  EM_PREPARO: 'text-amber-400 border-amber-600',
  PRONTO: 'text-emerald-300 border-emerald-700',
  FINALIZADO: 'text-slate-500 border-slate-700',
};

const FILTROS = [
  ['ANDAMENTO', 'Em andamento'],
  ['REGISTRADO', 'Registrados'],
  ['ENVIADO_PARA_COZINHA', 'Na cozinha'],
  ['EM_PREPARO', 'Em preparo'],
  ['PRONTO', 'Prontos'],
  ['FINALIZADO', 'Finalizados'],
  ['TODOS', 'Todos'],
];

export default function GerenciamentoPedidos() {
  const [lista, setLista] = useState([]);
  const [filtro, setFiltro] = useState('ANDAMENTO');
  const [erro, setErro] = useState('');

  async function carregar() {
    try {
      const dados = await pedidos.listar();
      setLista([...dados].sort((a, b) => b.numero_pedido - a.numero_pedido));
      setErro('');
    } catch (err) {
      setErro(
        err.response?.status === 403
          ? 'Você não tem permissão para esta ação.'
          : 'Não foi possível carregar os pedidos.'
      );
    }
  }

  // Carrega ao abrir e atualiza sozinho a cada 10 segundos
  useEffect(() => {
    carregar();
    const t = setInterval(carregar, 10000);
    return () => clearInterval(t);
  }, []);

  async function avancar(p) {
    try {
      await pedidos.atualizarStatus(p.id, PROXIMO[p.status]);
      await carregar();
    } catch (err) {
      setErro(err.response?.data?.message || 'Não foi possível mudar o status.');
    }
  }

  const visiveis = lista.filter((p) => {
    if (filtro === 'TODOS') return true;
    if (filtro === 'ANDAMENTO') return p.status !== 'FINALIZADO';
    return p.status === filtro;
  });

  const hora = (iso) =>
    iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-sans">
      <h1 className="text-2xl font-bold text-white mb-6">Gerenciamento de Pedidos</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {FILTROS.map(([id, nome]) => (
          <button
            key={id}
            onClick={() => setFiltro(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filtro === id
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            {nome}
          </button>
        ))}
      </div>

      {erro && <p className="text-red-400 text-sm mb-4">{erro}</p>}
      {visiveis.length === 0 && !erro && (
        <p className="text-slate-500 text-sm">Nenhum pedido neste filtro.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visiveis.map((p) => (
          <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-bold text-amber-400">Pedido nº {p.numero_pedido}</span>
              <span className={`text-xs px-2 py-1 rounded-full border ${COR[p.status] || ''}`}>
                {ROTULO[p.status] ?? p.status}
              </span>
            </div>

            <div className="text-sm">
              <p className="font-semibold text-white">{p.tipoMarmitaNome}</p>
              <p className="text-xs text-slate-500">
                {hora(p.data_hora)} · Atendente: {p.atendente}
              </p>
            </div>

            <ul className="text-sm text-slate-300 space-y-1">
              {(p.itens || []).map((i) => (
                <li key={i.id}>{i.quantidade}x {i.acompanhamentoNome}</li>
              ))}
            </ul>

            {p.observacao && <p className="text-xs text-slate-500 italic">Obs: {p.observacao}</p>}

            {PROXIMO[p.status] && (
              <button
                onClick={() => avancar(p)}
                className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-xl"
              >
                Avançar para: {ROTULO[PROXIMO[p.status]]}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}