# Sistema GranMestre Restaurante — Sistema Completo

Projeto integrado (front-end + back-end + banco de dados) do sistema de gestão do
restaurante GranMestre. Este repositório reúne:

- **`backend/`** — API REST em Java/Spring Boot ([repositório original](https://github.com/jorgeoro14/restaurante-granmestre-backend))
- **`frontend/`** — aplicação web em React/Vite
- **`docker-compose.yml`** — banco PostgreSQL já configurado, pronto para uso

O front-end fala com o back-end em `http://localhost:8080`, e o back-end fala com o
PostgreSQL em `localhost:5432`, banco `restaurante`. Nada precisa ser alterado para
rodar localmente: as configurações padrão de um já batem com as do outro.

## Pré-requisitos

- **Docker Desktop** (mais rápido — sobe o banco já com as tabelas e o usuário admin)
  **ou** PostgreSQL 17 instalado localmente (veja a alternativa abaixo)
- **JDK 17 ou superior**
- **Node.js 18 ou superior**

Não precisa instalar Maven: o projeto traz o `mvnw` (`mvnw.cmd` no Windows).

## Como rodar (modo rápido, com Docker)

Abra **três terminais** na raiz deste repositório.

**Terminal 1 — banco de dados**

```powershell
docker compose up -d
```

Isso cria o banco `restaurante` já com as tabelas e o usuário `admin` (só acontece
na primeira vez que o container é criado).

**Terminal 2 — back-end**

```powershell
cd backend
./mvnw.cmd spring-boot:run      # Windows (PowerShell)
sh ./mvnw spring-boot:run       # macOS / Linux
```

A API sobe em `http://localhost:8080`. Aguarde a mensagem `Started RestauranteApplication`.

**Terminal 3 — front-end**

```powershell
cd frontend
npm install
npm run dev
```

O terminal mostra o endereço, normalmente `http://localhost:5173`. Abra no navegador.

### Primeiro acesso

| usuário | senha      | perfil |
|---------|------------|--------|
| `admin` | `admin123` | ADMIN  |

> Essa senha é só para desenvolvimento/apresentação. Veja o README do `backend/`
> para trocá-la em um uso real.

## Alternativa: PostgreSQL instalado localmente (sem Docker)

Se preferir não usar Docker (por exemplo, se o Docker Desktop não estiver disponível
na hora da apresentação):

```bash
createdb -U postgres restaurante
psql -U postgres -d restaurante -f backend/database/schema.sql
psql -U postgres -d restaurante -f backend/database/dados-iniciais.sql
```

Depois, dentro de `backend/`, copie `application-local.example.properties` para
`application-local.properties` e preencha a senha do seu PostgreSQL local:

```bash
cd backend
cp application-local.example.properties application-local.properties
```

```properties
spring.datasource.username=postgres
spring.datasource.password=SUA_SENHA_DO_POSTGRES
```

Esse arquivo é ignorado pelo git (nunca é commitado). Depois siga normalmente para
o Terminal 2 (back-end) e Terminal 3 (front-end) acima.

## Testando a API diretamente (sem o front-end)

```bash
curl -X POST http://localhost:8080/login \
  -H "Content-Type: application/json" \
  -d '{"usuario":"admin","senha":"admin123"}'
```

Deve devolver um JSON com `token`.

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Back-end não sobe, erro de conexão com o banco | O container do Postgres (ou o Postgres local) não está rodando. Confira com `docker ps`. |
| `permission denied: ./mvnw` (macOS/Linux) | Rode `chmod +x backend/mvnw` uma vez. |
| Front-end carrega mas login falha com "Não foi possível conectar ao servidor" | O back-end não está rodando em `localhost:8080`, ou o CORS bloqueou (confira se o front está em `5173`, `5174` ou `3000` — são as origens liberadas). |
| Porta 5432 já em uso | Já existe um PostgreSQL rodando nessa porta na máquina. Pare o serviço local antes de usar `docker compose up`, ou use a alternativa sem Docker. |

Mais detalhes de endpoints, perfis de acesso e regras de negócio: veja o
[README do back-end](backend/README.md).
