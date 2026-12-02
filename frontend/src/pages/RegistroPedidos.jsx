import React, { useState, useEffect } from 'react';
import logoChef from '../images/Logo.jpg';
import { tiposMarmita, acompanhamentos } from '../service/cadastros';
import { pedidos } from '../service/pedidos';

const dinheiro = (v) =>
  Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function RegistroPedidos() {
  const [marmitas, setMarmitas] = useState([]);
  const [acomps, setAcomps] = useState([]);
  const [marmitaId, setMarmitaId] = useState(null);
  const [quantidades, setQuantidades] = useState({}); // { idDoAcompanhamento: quantidade }
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [enviando, setEnviando] = useState(false);

  function mensagemDeErro(err) {
    if (err.response?.status === 403) return 'Você não tem permissão para esta ação.';
    return err.response?.data?.message || 'Não foi possível concluir a operação.';
  }

  // Ao abrir a tela: busca marmitas e acompanhamentos ativos
  useEffect(() => {
    async function carregar() {
      try {
        const [m, a] = await Promise.all([
          tiposMarmita.listarAtivos(),
          acompanhamentos.listarAtivos(),
        ]);
        setMarmitas(m);
        setAcomps(a);
      } catch (err) {
        setErro(mensagemDeErro(err));
      }
    }
    carregar();
  }, []);

  function alterarQtd(id, delta) {
    setQuantidades((q) => {
      const nova = Math.max(0, (q[id] || 0) + delta);
      return { ...q, [id]: nova };
    });
  }

  const marmitaEscolhida = marmitas.find((m) => m.id === marmitaId);
  const itensEscolhidos = acomps.filter((a) => (quantidades[a.id] || 0) > 0);

  async function enviar() {
    setErro('');
    setSucesso('');
    setEnviando(true);
    try {
      const dados = {
        tipoMarmitaId: marmitaId,
        observacao,
        itens: itensEscolhidos.map((a) => ({
          acompanhamentoId: a.id,
          quantidade: quantidades[a.id],
        })),
      };
      let res = await pedidos.registrar(dados);
      res = await pedidos.atualizarStatus(res.id, 'ENVIADO_PARA_COZINHA');
      const numero = res.numero_pedido;
      setSucesso(`Pedido nº ${numero} registrado com sucesso.`);
      setMarmitaId(null);
      setQuantidades({});
      setObservacao('');
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row font-sans">
      {/* Coluna esquerda: escolhas */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="flex items-center gap-4 pb-2 border-b border-slate-800">
          <img
            src={logoChef}
            alt="Logótipo Gran Mestre"
            className="w-12 h-12 rounded-full object-cover shadow-md shadow-orange-500/40"
          />
          <h1 className="text-2xl font-bold text-white tracking-tight">Registro de Pedidos</h1>
        </div>

        {/* 1. Marmita */}
        <section>
          <h2 className="text-sm font-semibold text-slate-400 mb-3">1. Escolha a marmita</h2>
          {marmitas.length === 0 && (
            <p className="text-slate-500 text-xs">Nenhuma marmita ativa cadastrada.</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {marmitas.map((m) => (
              <button
                key={m.id}
                onClick={() => setMarmitaId(m.id)}
                className={`text-left bg-slate-900 border rounded-2xl p-4 transition-all ${marmitaId === m.id
                  ? 'border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                  : 'border-slate-800/80 hover:border-slate-700'
                  }`}
              >
                <h3 className="font-semibold text-slate-100 text-sm">{m.nome}</h3>
                {m.descricao && <p className="text-slate-500 text-xs mt-1">{m.descricao}</p>}
                <p className="text-amber-400 font-bold text-base mt-2">{dinheiro(m.preco)}</p>
              </button>
            ))}
          </div>
        </section>

        {/* 2. Acompanhamentos */}
        <section>
          <h2 className="text-sm font-semibold text-slate-400 mb-3">2. Acompanhamentos</h2>
          {acomps.length === 0 && (
            <p className="text-slate-500 text-xs">Nenhum acompanhamento ativo cadastrado.</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {acomps.map((a) => (
              <div
                key={a.id}
                className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between"
              >
                <span className="font-semibold text-slate-100 text-sm">{a.nome}</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => alterarQtd(a.id, -1)}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold"
                  >
                    −
                  </button>
                  <span className="w-4 text-center text-sm">{quantidades[a.id] || 0}</span>
                  <button
                    onClick={() => alterarQtd(a.id, 1)}
                    className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Observação */}
        <section>
          <h2 className="text-sm font-semibold text-slate-400 mb-3">3. Observação (opcional)</h2>
          <textarea
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            rows={3}
            placeholder="Ex: sem cebola"
            className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
        </section>
      </div>

      {/* Coluna direita: resumo */}
      <div className="w-full md:w-80 lg:w-96 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-6 flex flex-col justify-between">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-400">Resumo do pedido</h2>

          {!marmitaEscolhida ? (
            <p className="text-slate-500 text-xs text-center py-8">Escolha uma marmita.</p>
          ) : (
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/60 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="font-medium text-slate-200">{marmitaEscolhida.nome}</span>
                <span className="text-amber-400 font-bold">{dinheiro(marmitaEscolhida.preco)}</span>
              </div>
              {itensEscolhidos.map((a) => (
                <div key={a.id} className="flex justify-between text-slate-400">
                  <span>{a.nome}</span>
                  <span>x{quantidades[a.id]}</span>
                </div>
              ))}
              {observacao && <p className="text-slate-500 italic">Obs: {observacao}</p>}
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 space-y-4">
          {erro && <p className="text-red-400 text-xs">{erro}</p>}
          {sucesso && <p className="text-emerald-400 text-xs">{sucesso}</p>}

          <div className="flex justify-between items-center">
            <span className="text-slate-400 text-sm">Total:</span>
            <span className="text-xl font-black text-amber-400">
              {marmitaEscolhida ? dinheiro(marmitaEscolhida.preco) : 'R$ 0,00'}
            </span>
          </div>

          <button
            onClick={enviar}
            disabled={!marmitaEscolhida || enviando}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20 disabled:opacity-40"
          >
            {enviando ? 'Enviando...' : 'Confirmar e enviar à cozinha'}
          </button>
        </div>
      </div>
    </div>
  );
}