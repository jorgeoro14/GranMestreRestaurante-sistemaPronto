# QA — Verificação estática do sistema GranMestre Restaurante

**O que isto é:** uma conferência de código, feita linha a linha, comparando o
que o front-end chama com o que o back-end expõe, sem executar a aplicação.

**O que isto NÃO é:** um relatório de testes executados. O back-end não subiu
nesta máquina (bug de rede do Windows local — `java.nio.channels.Selector`
falha ao criar o socket interno de loopback; confirmado com Java puro, sem
nenhuma linha do projeto envolvida, e persistente mesmo após reinício e reset
do Winsock). Nenhuma requisição real foi feita. Nada aqui deve ser apresentado
como "testado e passou".

Data da verificação: 2026-12-02.

---

## Método

Para cada chamada que o front-end faz (`frontend/src/service/*.js`), localizei
o endpoint correspondente no back-end (`backend/src/main/java/.../controller/*.java`)
e conferi: caminho da rota, verbo HTTP, nome dos campos de entrada/saída, e
regra de acesso por perfil.

## 1. Autenticação

| Item | Front-end | Back-end | Confere? |
|---|---|---|---|
| Rota de login | `POST /login` ([api.js](frontend/src/service/api.js), [Login.jsx:26](frontend/src/pages/Login.jsx:26)) | `@PostMapping("/login")` ([LoginController.java](backend/src/main/java/org/example/restaurante/controller/LoginController.java)) | ✅ |
| Corpo da requisição | `{ usuario, senha }` | `LoginDTO` | ✅ |
| Campo do token na resposta | lê `res.data.token` | `LoginResponseDTO.token` | ✅ |
| Perfil para liberar telas | lê `tipo_usuario` decodificado do JWT | claim `tipo_usuario` no token ([SecurityConfig.java](backend/src/main/java/org/example/restaurante/config/SecurityConfig.java)) | ✅ |
| Header de autenticação | `Authorization: Bearer <token>` em todas as chamadas | `BearerTokenResolver` (exceto em `/login`) | ✅ |

## 2. CORS / portas

| Item | Valor |
|---|---|
| Front-end chama | `http://localhost:8080` ([api.js:4](frontend/src/service/api.js:4)) |
| Back-end libera CORS para | `localhost:5173`, `5174`, `3000` ([SecurityConfig.java](backend/src/main/java/org/example/restaurante/config/SecurityConfig.java)) |
| Porta padrão do Vite (front) | `5173` — dentro do liberado ✅ |

## 3. Endpoints — cobertura completa

Toda chamada encontrada no front-end tem uma rota correspondente no back-end,
com o mesmo verbo HTTP:

| Módulo front-end | Chamadas | Rota back-end |
|---|---|---|
| `pedidos.js` | `POST /pedidos`, `GET /pedidos`, `PUT /pedidos/{id}/status` | `PedidoController` — todas presentes |
| `cadastros.js` (usuarios, tipos-marmita, acompanhamentos) | `GET/POST/PUT/DELETE` + `GET .../ativos` + `PATCH .../{id}/ativo` | `UsuarioController`, `TipoMarmitaController`, `AcompanhamentoController` — todas presentes |
| `compras.js` | `GET/POST/DELETE /compras` | `CompraController` — todas presentes |
| `compras.js` (itens) | `GET/POST/PUT/DELETE /itens-compra`, `PUT /itens-compra/{id}/status` | `ItemCompraController` — todas presentes |
| `dashboard.js` | `GET /dashboard/resumo-pedidos`, `GET /dashboard/resumo-compras` | `DashboardController` — todas presentes |

Nenhuma chamada do front aponta para uma rota inexistente no back.

## 4. Controle de acesso por perfil

O front-end ([App.jsx](frontend/src/App.jsx)) decide quais telas mostrar por
perfil (`ADMIN`, `ATENDENTE`, `COZINHEIRO`). Essa lista foi comparada com as
regras reais do Spring Security ([SecurityConfig.java](backend/src/main/java/org/example/restaurante/config/SecurityConfig.java))
e está consistente: nenhuma tela aparece para um perfil que o back-end
bloquearia, e vice-versa.

## 5. Banco de dados

O `backend/database/schema.sql` foi comparado campo a campo com o SQL que você
colou nesta conversa: schemas, tabelas, colunas, chaves, sequence e
constraints são **idênticos**. As entidades JPA (`model/*.java`) mapeiam essas
mesmas tabelas e colunas.

## O que fica sem confirmação até rodar de verdade

- Que a aplicação Spring Boot sobe sem erro de configuração/dependência em
  tempo de execução (só o `mvn package` foi validado, compilou sem erro).
- Comportamento de regras de negócio em runtime (ex: geração do número do
  pedido, bloqueio de desativar o último ADMIN, impressão simulada).
- Qualquer erro que só apareça com dado real (ex: formatos de data, nulos).

Por isso o checklist em [CHECKLIST-TESTE-MAC.md](CHECKLIST-TESTE-MAC.md) existe:
é rápido e cobre exatamente esses pontos.
