import React, { useState } from 'react';
import logoChef from '../images/Logo.jpg';
import api from '../service/api';

function lerPerfil(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).tipo_usuario;
  } catch {
    return null;
  }
}

export default function Login({ onEntrar }) {
  const [role, setRole] = useState('salao');
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErro('');

    try {
      const res = await api.post('/login', { usuario, senha: password });
      const token = res.data.token ?? res.data.accessToken ?? res.data.access_token;

      if (!token) {
        setErro('O servidor respondeu, mas não enviou o token.');
        return;
      }

      const perfil = lerPerfil(token);
      localStorage.setItem('token', token);
      localStorage.setItem('perfil', perfil ?? '');
      onEntrar(perfil);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        setErro('Usuário ou senha inválidos.');
      } else {
        setErro('Não foi possível conectar ao servidor.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
      <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-800 shadow-2xl p-8 relative z-10">
        <div className="text-center mb-8">
          <img
            src={logoChef}
            alt="Logótipo Gran Mestre"
            className="w-20 h-20 mx-auto mb-4 rounded-full object-cover shadow-lg shadow-orange-500/40"
          />
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Gran Mestre</h1>
          <p className="text-slate-400 text-xs mt-1">Gestão Inteligente de Restaurante</p>
        </div>

        <div className="grid grid-cols-3 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800/80 mb-6">
          <button
            type="button"
            onClick={() => setRole('salao')}
            className={`py-2 text-xs font-semibold rounded-lg transition-all ${role === 'salao' ? 'bg-slate-800 text-amber-400 border border-amber-500/30' : 'text-slate-400'
              }`}
          >
            Atendentes
          </button>
          <button
            type="button"
            onClick={() => setRole('cozinha')}
            className={`py-2 text-xs font-semibold rounded-lg transition-all ${role === 'cozinha' ? 'bg-slate-800 text-amber-400 border border-amber-500/30' : 'text-slate-400'
              }`}
          >
            Cozinheiras
          </button>
          <button
            type="button"
            onClick={() => setRole('gestao')}
            className={`py-2 text-xs font-semibold rounded-lg transition-all ${role === 'gestao' ? 'bg-slate-800 text-amber-400 border border-amber-500/30' : 'text-slate-400'
              }`}
          >
            Gestores
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Usuário</label>
            <input
              type="text"
              required
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="admin"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Palavra-passe</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          {erro && <p className="text-red-400 text-xs">{erro}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20 active:scale-[0.99]"
          >
            {loading ? 'A autenticar...' : 'Entrar no Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
}