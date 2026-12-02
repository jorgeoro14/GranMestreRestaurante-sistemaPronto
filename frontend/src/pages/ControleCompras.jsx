import React, { useState, useEffect } from 'react';
import { compras, itensCompra } from '../service/compras';

const STATUS = ['PENDENTE', 'SOLICITADO', 'COMPRADO', 'CANCELADO'];

const COR = {
  PENDENTE: 'bg-slate-800 text-slate-300',
  SOLICITADO: 'bg-blue-950 text-blue-400 border border-blue-800',
  COMPRADO: 'bg-emerald-950 text-emerald-400 border border-emerald-800',
  CANCELADO: 'bg-red-950 text-red-400 border border-red-800',
};

const inputClass =
  'bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500';

// Aceita os dois estilos de nome (snake_case ou camelCase)
const nomeProduto = (i) => i.nome_produto ?? i.nomeProduto;
const descProduto = (i) => i.descricao_produto ?? i.descricaoProduto;
const qtdProduto = (i) => i.quantidade_produto ?? i.quantidadeProduto;
const idDaCompra = (i) => i.id_compras ?? i.idCompras ?? i.compra?.id;

export default function ControleCompras() {
  const [listaCompras, setListaCompras] = useState([]);
  const [itens, setItens] = useState([]);
  const [descricao, setDescricao] = useState('');
  const [abertaId, setAbertaId] = useState(null);
  const [novoItem, setNovoItem] = useState({ nome: '', descricao: '', quantidade: '' });
  const [erro, setErro] = useState('');

  function mensagemDeErro(err) {
    if (err.response?.status === 403) return 'Você não tem permissão para esta ação.';
    return err.response?.data?.message || 'Não foi possível concluir a operação.';
  }

  async function carregar() {
    try {
      const [c, i] = await Promise.all([compras.listar(), itensCompra.listar()]);
      setListaCompras([...c].sort((a, b) => b.id - a.id));
      setItens(i);
      setErro('');
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function criarCompra(e) {
    e.preventDefault();
    try {
      const nova = await compras.criar({ descricao });
      setDescricao('');
      await carregar();
      setAbertaId(nova.id);
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  async function adicionarItem(e, compra) {
    e.preventDefault();
    try {
      await itensCompra.criar({
        id_compras: compra.id,
        nome_produto: novoItem.nome,
        descricao_produto: novoItem.descricao,
        quantidade_produto: Number(novoItem.quantidade),
      });
      setNovoItem({ nome: '', descricao: '', quantidade: '' });
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  async function mudarStatus(item, status) {
    try {
      await itensCompra.alterarStatus(item.id, status);
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  async function excluirItem(item) {
    try {
      await itensCompra.excluir(item.id);
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  return (
    <div className="flex flex-col font-sans w-full text-slate-200">
      <header className="flex items-center p-6 border-b border-slate-800/50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-amber-500 font-bold text-xl border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
            M
          </div>
          <h1 className="text-2xl font-bold text-white">Controle de Compras</h1>
        </div>
      </header>

      <main className="p-8 flex-1 max-w-6xl w-full mx-auto space-y-6">
        {erro && <p className="text-red-400 text-sm">{erro}</p>}

        {/* Nova compra */}
        <form onSubmit={criarCompra} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex gap-3">
          <input
            required
            className={`${inputClass} flex-1`}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Descrição da nova compra (ex: Compras da semana)"
          />
          <button className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 rounded-lg text-sm">
            Criar compra
          </button>
        </form>

        {listaCompras.length === 0 && !erro && (
          <p className="text-slate-500 text-sm">Nenhuma compra cadastrada.</p>
        )}

        {/* Lista de compras */}
        {listaCompras.map((c) => {
          const itensDaCompra = itens.filter((i) => idDaCompra(i) === c.id);
          const aberta = abertaId === c.id;

          return (
            <div key={c.id} className="bg-slate-900 rounded-xl border border-slate-800">
              <button
                onClick={() => setAbertaId(aberta ? null : c.id)}
                className="w-full flex justify-between items-center p-4 text-left"
              >
                <div>
                  <p className="font-semibold text-white">{c.descricao}</p>
                  <p className="text-xs text-slate-500">
                    {c.data_compra ?? c.dataCompra ?? ''} · {itensDaCompra.length} item(ns)
                  </p>
                </div>
                <span className="text-slate-400 text-xs">{aberta ? 'Fechar ▲' : 'Abrir ▼'}</span>
              </button>

              {aberta && (
                <div className="p-4 border-t border-slate-800 space-y-4">
                  {itensDaCompra.length === 0 && (
                    <p className="text-slate-500 text-xs">Nenhum item nesta compra.</p>
                  )}

                  {itensDaCompra.map((i) => (
                    <div
                      key={i.id}
                      className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{nomeProduto(i)}</p>
                        <p className="text-xs text-slate-400">
                          {descProduto(i)} · Qtd: {qtdProduto(i)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${COR[i.status] || ''}`}>
                          {i.status}
                        </span>
                        <select
                          value={i.status}
                          onChange={(e) => mudarStatus(i, e.target.value)}
                          className={`${inputClass} py-1 text-xs`}
                        >
                          {STATUS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => excluirItem(i)}
                          className="text-slate-500 hover:text-red-400 text-xs"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Novo item */}
                  <form onSubmit={(e) => adicionarItem(e, c)} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input required className={inputClass} placeholder="Produto" value={novoItem.nome}
                      onChange={(e) => setNovoItem({ ...novoItem, nome: e.target.value })} />
                    <input className={inputClass} placeholder="Descrição (ex: pacote 5kg)" value={novoItem.descricao}
                      onChange={(e) => setNovoItem({ ...novoItem, descricao: e.target.value })} />
                    <input required type="number" step="0.01" min="0.01" className={inputClass} placeholder="Quantidade"
                      value={novoItem.quantidade}
                      onChange={(e) => setNovoItem({ ...novoItem, quantidade: e.target.value })} />
                    <button className="bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-semibold rounded-lg text-sm">
                      + Adicionar item
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
}