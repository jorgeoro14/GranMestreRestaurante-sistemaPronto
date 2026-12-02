import React, { useState, useEffect } from 'react';
import { usuarios, tiposMarmita, acompanhamentos } from '../service/cadastros';

const SERVICOS = { usuarios, marmitas: tiposMarmita, acompanhamentos };

const FORM_VAZIO = {
  nome: '', usuario: '', senha: '', tipoUsuario: 'ATENDENTE', descricao: '', preco: '',
};

const inputClass =
  'bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500';

export default function GestaoCadastros() {
  const [abaAtiva, setAbaAtiva] = useState('usuarios');
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const servico = SERVICOS[abaAtiva];

  function mensagemDeErro(err) {
    if (err.response?.status === 403) return 'Você não tem permissão para esta ação.';
    return err.response?.data?.message || 'Não foi possível concluir a operação.';
  }

  async function carregar() {
    setCarregando(true);
    try {
      setLista(await servico.listar());
      setErro('');
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setCarregando(false);
    }
  }

  // Ao trocar de aba: limpa o formulário e busca a lista certa
  useEffect(() => {
    setForm(FORM_VAZIO);
    setEditandoId(null);
    carregar();
  }, [abaAtiva]);

  function mudar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  function montarDados() {
    const itemAtual = lista.find((i) => i.id === editandoId);
    const ativo = itemAtual ? itemAtual.ativo : true;

    if (abaAtiva === 'usuarios') {
      const dados = { nome: form.nome, usuario: form.usuario, tipo_usuario: form.tipoUsuario, ativo };
      if (form.senha) dados.senha = form.senha;
      return dados;
    }
    if (abaAtiva === 'marmitas') {
      return { nome: form.nome, descricao: form.descricao, preco: Number(form.preco), ativo };
    }
    return { nome: form.nome, descricao: form.descricao, ativo };
  }

  async function salvar(e) {
    e.preventDefault();
    try {
      const dados = montarDados();
      if (editandoId) await servico.atualizar(editandoId, dados);
      else await servico.criar(dados);
      setForm(FORM_VAZIO);
      setEditandoId(null);
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  function editar(item) {
    setEditandoId(item.id);
    setForm({
      nome: item.nome ?? '',
      usuario: item.usuario ?? '',
      senha: '',
      tipoUsuario: item.tipo_usuario ?? 'ATENDENTE',
      descricao: item.descricao ?? '',
      preco: item.preco ?? '',
    });
  }

  async function alternarAtivo(item) {
    try {
      await servico.alterarAtivo(item.id, !item.ativo);
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  const abas = [
    ['usuarios', 'Usuários'],
    ['marmitas', 'Tipos de Marmita'],
    ['acompanhamentos', 'Acompanhamentos'],
  ];

  return (
    <div className="flex flex-col font-sans w-full text-slate-200">
      <header className="flex items-center p-6 border-b border-slate-800/50">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-amber-500 font-bold text-xl border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
            M
          </div>
          <h1 className="text-2xl font-bold text-white">Gestão de Cadastros</h1>
        </div>
      </header>

      <main className="p-8 flex-1 max-w-6xl w-full mx-auto">
        <div className="flex gap-2 mb-8 bg-slate-900/50 p-1 rounded-lg w-max border border-slate-800">
          {abas.map(([id, nome]) => (
            <button
              key={id}
              onClick={() => setAbaAtiva(id)}
              className={`px-6 py-2 rounded-md font-semibold transition-all ${
                abaAtiva === id ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              {nome}
            </button>
          ))}
        </div>

        {erro && <p className="mb-4 text-red-400 text-sm">{erro}</p>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário */}
          <div className="lg:col-span-1 bg-slate-900 p-6 rounded-xl border border-slate-800 h-max">
            <h2 className="text-lg font-semibold text-white mb-6">
              {editandoId ? 'Editar Registro' : 'Novo Registro'}
            </h2>

            <form className="flex flex-col gap-4" onSubmit={salvar}>
              <div className="flex flex-col gap-1">
                <label className="text-sm text-slate-400">Nome</label>
                <input required className={inputClass} value={form.nome}
                  onChange={(e) => mudar('nome', e.target.value)} placeholder="Ex: Maria" />
              </div>

              {abaAtiva === 'usuarios' && (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-slate-400">Usuário (login)</label>
                    <input required className={inputClass} value={form.usuario}
                      onChange={(e) => mudar('usuario', e.target.value)} placeholder="maria" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-slate-400">
                      Palavra-passe {editandoId && '(deixe vazio para manter)'}
                    </label>
                    <input type="password" required={!editandoId} className={inputClass} value={form.senha}
                      onChange={(e) => mudar('senha', e.target.value)} placeholder="••••••••" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-sm text-slate-400">Perfil</label>
                    <select className={`${inputClass} appearance-none`} value={form.tipoUsuario}
                      onChange={(e) => mudar('tipoUsuario', e.target.value)}>
                      <option>ATENDENTE</option>
                      <option>COZINHEIRO</option>
                      <option>ADMIN</option>
                    </select>
                  </div>
                </>
              )}

              {abaAtiva !== 'usuarios' && (
                <div className="flex flex-col gap-1">
                  <label className="text-sm text-slate-400">Descrição</label>
                  <input className={inputClass} value={form.descricao}
                    onChange={(e) => mudar('descricao', e.target.value)} />
                </div>
              )}

              {abaAtiva === 'marmitas' && (
                <div className="flex flex-col gap-1">
                  <label className="text-sm text-slate-400">Preço (R$)</label>
                  <input type="number" step="0.01" min="0" required className={inputClass} value={form.preco}
                    onChange={(e) => mudar('preco', e.target.value)} placeholder="25.00" />
                </div>
              )}

              <button className="mt-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 px-4 rounded-lg transition-colors shadow-sm">
                {editandoId ? 'Salvar Alterações' : 'Salvar Cadastro'}
              </button>
              {editandoId && (
                <button type="button" onClick={() => { setEditandoId(null); setForm(FORM_VAZIO); }}
                  className="text-slate-400 hover:text-white text-sm">
                  Cancelar edição
                </button>
              )}
            </form>
          </div>

          {/* Tabela */}
          <div className="lg:col-span-2 bg-slate-900 p-6 rounded-xl border border-slate-800">
            <h2 className="text-lg font-semibold text-white mb-6">Registros Atuais</h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950/50 text-slate-400">
                  <tr>
                    <th className="p-3 border-b border-slate-800">Nome</th>
                    {abaAtiva === 'usuarios' && <th className="p-3 border-b border-slate-800">Login</th>}
                    {abaAtiva === 'usuarios' && <th className="p-3 border-b border-slate-800">Perfil</th>}
                    {abaAtiva !== 'usuarios' && <th className="p-3 border-b border-slate-800">Descrição</th>}
                    {abaAtiva === 'marmitas' && <th className="p-3 border-b border-slate-800">Preço</th>}
                    <th className="p-3 border-b border-slate-800">Status</th>
                    <th className="p-3 border-b border-slate-800">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {carregando && (
                    <tr><td className="p-3 text-slate-500" colSpan={6}>Carregando...</td></tr>
                  )}
                  {!carregando && lista.length === 0 && (
                    <tr><td className="p-3 text-slate-500" colSpan={6}>Nenhum registro.</td></tr>
                  )}
                  {lista.map((item) => (
                    <tr key={item.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="p-3 font-medium text-white">{item.nome}</td>
                      {abaAtiva === 'usuarios' && <td className="p-3">{item.usuario}</td>}
                      {abaAtiva === 'usuarios' && (
                        <td className="p-3">
                          <span className="px-2 py-1 text-xs rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                            {item.tipo_usuario}
                          </span>
                        </td>
                      )}
                      {abaAtiva !== 'usuarios' && <td className="p-3">{item.descricao}</td>}
                      {abaAtiva === 'marmitas' && (
                        <td className="p-3">
                          {Number(item.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </td>
                      )}
                      <td className="p-3">
                        <span className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${item.ativo ? 'bg-emerald-500' : 'bg-slate-600'}`}></span>
                          {item.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="p-3 flex gap-3">
                        <button onClick={() => editar(item)}
                          className="text-slate-400 hover:text-amber-500 transition-colors font-medium">
                          Editar
                        </button>
                        <button onClick={() => alternarAtivo(item)}
                          className="text-slate-400 hover:text-red-400 transition-colors font-medium">
                          {item.ativo ? 'Desativar' : 'Reativar'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}