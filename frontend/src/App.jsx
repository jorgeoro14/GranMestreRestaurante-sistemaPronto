import React, { useState } from 'react';
import Login from './pages/Login';
import RegistroPedidos from './pages/RegistroPedidos';
import GerenciamentoPedidos from './pages/GerenciamentoPedidos';
import GestaoCadastros from './pages/GestaoCadastros';
import ControleCompras from './pages/ControleCompras';
import Dashboard from './pages/Dashboard';

// Quais perfis abrem cada tela (espelha o SecurityConfig do backend)
const TELAS = [
  { id: 'pedidos', nome: 'Registro de Pedidos', perfis: ['ADMIN', 'ATENDENTE'] },
  { id: 'gerenciar', nome: 'Gerenciar Pedidos', perfis: ['ADMIN', 'ATENDENTE', 'COZINHEIRO'] },
  { id: 'cadastros', nome: 'Gestão de Cadastros', perfis: ['ADMIN'] },
  { id: 'compras', nome: 'Controle de Compras', perfis: ['ADMIN', 'COZINHEIRO'] },
  { id: 'dashboard', nome: 'Dashboard', perfis: ['ADMIN', 'ATENDENTE', 'COZINHEIRO'] },
];

const telaInicial = (perfil) => (perfil === 'COZINHEIRO' ? 'gerenciar' : 'pedidos');

export default function App() {
  // Se já existe token salvo, continua logado ao recarregar a página
  const [perfil, setPerfil] = useState(
    localStorage.getItem('token') ? localStorage.getItem('perfil') : null
  );
  const [telaAtiva, setTelaAtiva] = useState(() => telaInicial(perfil));

  const sair = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('perfil');
    setPerfil(null);
  };

  // Sem perfil = não logado: mostra só o login
  if (!perfil) {
    return (
      <Login
        onEntrar={(p) => {
          setPerfil(p);
          setTelaAtiva(telaInicial(p));
        }}
      />
    );
  }

  const telasPermitidas = TELAS.filter((t) => t.perfis.includes(perfil));
  const pode = (id) => telasPermitidas.some((t) => t.id === id);

  return (
    <div className="min-h-screen bg-slate-950">
      <nav className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between text-xs sticky top-0 z-50">
        <span className="text-slate-400 font-mono">Gran Mestre · {perfil}</span>

        <div className="flex gap-2">
          {telasPermitidas.map((t) => (
            <button
              key={t.id}
              onClick={() => setTelaAtiva(t.id)}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                telaAtiva === t.id
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {t.nome}
            </button>
          ))}

          <button
            onClick={sair}
            className="px-3 py-1 rounded-lg font-semibold bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all"
          >
            Sair
          </button>
        </div>
      </nav>

      <main>
        {telaAtiva === 'pedidos' && pode('pedidos') && <RegistroPedidos />}
        {telaAtiva === 'gerenciar' && pode('gerenciar') && <GerenciamentoPedidos />}
        {telaAtiva === 'cadastros' && pode('cadastros') && <GestaoCadastros />}
        {telaAtiva === 'compras' && pode('compras') && <ControleCompras />}
        {telaAtiva === 'dashboard' && pode('dashboard') && <Dashboard />}
      </main>
    </div>
  );
}