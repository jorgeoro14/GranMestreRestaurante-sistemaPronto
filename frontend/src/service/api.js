import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080",
});

// Anexa o token em toda requisição
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Token vencido/inválido em outras rotas: volta para o login.
// No próprio /login, o erro 401 (senha errada) segue para a tela tratar.
api.interceptors.response.use(
    (res) => res,
    (err) => {
        const ehLogin = err.config?.url === "/login";
        if (err.response?.status === 401 && !ehLogin) {
            localStorage.removeItem("token");
            window.location.href = "/login";
        }
        return Promise.reject(err);
    }
);

export default api;