import React, { useState, useEffect } from 'react';
import { dashboard } from '../service/dashboard';

const VAZIO_PEDIDOS = {
  totalPedidos: 0,
  marmitasVendidas: 0,
  pendentes: 0,
  concluidos: 0,
  porStatus: {},
  porTipoMarmita: [],
};

const VAZIO_COMPRAS = { pendentes: [], comprados: [] };

export default function Dashboard() {
  const [dataFiltro, setDataFiltro] = useState('');
  const [resumoPedidos, setResumoPedidos] = useState(VAZIO_PEDIDOS);
  const [resumoCompras, setResumoCompras] = useState(VAZIO_COMPRAS);
  const [mostrarCompras, setMostrarCompras] = useState(true);
  const [erro, setErro] = useState('');

  async function carregar() {
    setErro('');

    try {
      const p = await dashboard.resumoPedidos(dataFiltro);
      setResumoPedidos({ ...VAZIO_PEDIDOS, ...p });
    } catch (err) {
      setErro('Não foi possível carregar o resumo de pedidos.');
    }

    try {
      const c = await dashboard.resumoCompras(dataFiltro);
      setResumoCompras({ ...VAZIO_COMPRAS, ...c });
      setMostrarCompras(true);
    } catch (err) {
      // ATENDENTE recebe 403 aqui: esconde a parte de compras
      if (err.response?.status === 403) setMostrarCompras(false);
      setResumoCompras(VAZIO_COMPRAS);
    }
  }

  // Carrega ao abrir e sempre que a data mudar
  useEffect(() => {
    carregar();
  }, [dataFiltro]);

  const nomeProduto = (i) => i.nome_produto ?? i.nomeProduto;
  const qtdProduto = (i) => i.quantidade_produto ?? i.quantidadeProduto;
  const porStatus = resumoPedidos.porStatus || {};

  return (
    <div className="flex flex-col font-sans w-full text-slate-200">

      {/* Cabeçalho */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 border-b border-slate-800/50 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-amber-500 font-bold text-xl border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
            M
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard Operacional</h1>
            <p className="text-xs text-slate-400">Visão consolidada do dia</p>
          </div>
        </div>

        {/* Filtro de Data */}
        <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-lg border border-slate-800">
          <label className="text-xs text-slate-400">Data:</label>
          <input
            type="date"
            value={dataFiltro}
            onChange={(e) => setDataFiltro(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          {dataFiltro && (
            <button
              onClick={() => setDataFiltro('')}
              className="text-xs text-amber-500 hover:underline"
            >
              Hoje
            </button>
          )}
        </div>
      </header>

      <main className="p-8 flex-1 max-w-7xl w-full mx-auto space-y-8">
        {erro && <p className="text-red-400 text-sm">{erro}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Pedidos Hoje</p>
            <p className="text-3xl font-bold text-white mt-1">{resumoPedidos.totalPedidos}</p>
            <span className="text-[10px] text-slate-500 mt-2 block">Marmitas Vendidas: {resumoPedidos.marmitasVendidas}</span>
          </div>

          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
            <p className="text-xs text-amber-400 font-medium">Pedidos Pendentes</p>
            <p className="text-3xl font-bold text-amber-500 mt-1">{resumoPedidos.pendentes}</p>
            <span className="text-[10px] text-slate-500 mt-2 block">Em preparo / Cozinha / Pronto</span>
          </div>

          <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
            <p className="text-xs text-emerald-400 font-medium">Pedidos Concluídos</p>
            <p className="text-3xl font-bold text-emerald-500 mt-1">{resumoPedidos.concluidos}</p>
            <span className="text-[10px] text-slate-500 mt-2 block">Status Finalizado</span>
          </div>

          {mostrarCompras && (
            <div className="bg-slate-900 p-5 rounded-xl border border-slate-800">
              <p className="text-xs text-blue-400 font-medium">Compras Pendentes</p>
              <p className="text-3xl font-bold text-blue-400 mt-1">{resumoCompras.pendentes.length}</p>
              <span className="text-[10px] text-slate-500 mt-2 block">Itens para comprar / solicitar</span>
            </div>
          )}
        </div>

        {/* SEÇÃO PRINCIPAL DE PEDIDOS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Status Detalhado dos Pedidos */}
          <div className={`${mostrarCompras ? 'lg:col-span-2' : 'lg:col-span-3'} bg-slate-900 p-6 rounded-xl border border-slate-800`}>
            <h2 className="text-lg font-semibold text-white mb-6">Fluxo de Pedidos do Dia</h2>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <span className="text-xs text-slate-400 block mb-1">Registrado</span>
                <span className="text-xl font-bold text-white">{porStatus.REGISTRADO ?? 0}</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <span className="text-xs text-slate-400 block mb-1">Na Cozinha</span>
                <span className="text-xl font-bold text-white">{porStatus.ENVIADO_PARA_COZINHA ?? 0}</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <span className="text-xs text-amber-400 block mb-1">Em Preparo</span>
                <span className="text-xl font-bold text-amber-500">{porStatus.EM_PREPARO ?? 0}</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <span className="text-xs text-blue-400 block mb-1">Pronto</span>
                <span className="text-xl font-bold text-blue-400">{porStatus.PRONTO ?? 0}</span>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80">
                <span className="text-xs text-emerald-400 block mb-1">Finalizado</span>
                <span className="text-xl font-bold text-emerald-400">{porStatus.FINALIZADO ?? 0}</span>
              </div>
            </div>

            {/* Vendas por Tipo de Marmita */}
            <h3 className="text-sm font-semibold text-slate-300 mt-8 mb-4">Vendas por Tipo de Marmita</h3>
            <div className="space-y-3">
              {(resumoPedidos.porTipoMarmita || []).length === 0 && (
                <p className="text-slate-500 text-xs">Nenhuma venda neste dia.</p>
              )}
              {(resumoPedidos.porTipoMarmita || []).map((item) => (
                <div key={item.tipoMarmitaId} className="flex justify-between items-center bg-slate-950 p-3 rounded-lg border border-slate-800/60">
                  <span className="text-sm text-slate-200">{item.tipoMarmitaNome}</span>
                  <span className="px-3 py-1 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs rounded-full font-bold">
                    {item.quantidade} un.
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* SEÇÃO DE RESUMO DE COMPRAS */}
          {mostrarCompras && (
            <div className="lg:col-span-1 bg-slate-900 p-6 rounded-xl border border-slate-800">
              <h2 className="text-lg font-semibold text-white mb-6">Resumo de Compras</h2>

              {/* Itens Pendentes / Solicitados */}
              <div className="mb-6">
                <h3 className="text-xs uppercase font-bold text-amber-400 mb-3 tracking-wider">A Comprar ({resumoCompras.pendentes.length})</h3>
                <div className="space-y-2">
                  {resumoCompras.pendentes.map((item) => (
                    <div key={item.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800/80 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-semibold text-white">{nomeProduto(item)}</p>
                        <p className="text-xs text-slate-400">Qtd: {qtdProduto(item)}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                        item.status === 'SOLICITADO' ? 'bg-blue-950 text-blue-400 border border-blue-800' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Itens Já Comprados */}
              <div>
                <h3 className="text-xs uppercase font-bold text-emerald-400 mb-3 tracking-wider">Comprados ({resumoCompras.comprados.length})</h3>
                <div className="space-y-2">
                  {resumoCompras.comprados.map((item) => (
                    <div key={item.id} className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/40 flex justify-between items-center opacity-75">
                      <div>
                        <p className="text-sm font-medium text-slate-300 line-through">{nomeProduto(item)}</p>
                        <p className="text-xs text-slate-500">Qtd: {qtdProduto(item)}</p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded uppercase font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                        COMPRADO
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}