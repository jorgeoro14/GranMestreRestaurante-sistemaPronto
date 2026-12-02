# Checklist de smoke test — rodar no Mac antes da apresentação (~3 min)

Siga o [README.md](README.md) para subir banco + back-end + front-end. Depois
disso, marque cada passo abaixo. O objetivo é ver a aplicação de ponta a ponta
funcionando, não testar tudo.

## 1. Subida dos serviços

- [ ] `docker compose up -d` — sem erro, container `granmestre-db` fica `Up`
- [ ] Back-end: terminal mostra `Started RestauranteApplication`
- [ ] Front-end: terminal mostra o endereço `http://localhost:5173`

## 2. Login

- [ ] Abrir `http://localhost:5173` no navegador
- [ ] Logar com `admin` / `admin123`
- [ ] Entra direto na tela de Registro de Pedidos, sem erro de "não foi
      possível conectar ao servidor"

## 3. Cadastros (perfil ADMIN)

- [ ] Ir em "Gestão de Cadastros"
- [ ] Cadastrar um tipo de marmita novo (ex: "Marmita Teste", preço 20,00,
      marcando **ativo**)
- [ ] Ele aparece na lista

## 4. Registro de pedido

- [ ] Ir em "Registro de Pedidos"
- [ ] A marmita cadastrada no passo 3 aparece na lista de opções
- [ ] Registrar um pedido com ela
- [ ] O sistema devolve um número de pedido

## 5. Gerenciar pedido (fluxo da cozinha)

- [ ] Ir em "Gerenciar Pedidos"
- [ ] O pedido do passo 4 aparece com status `REGISTRADO`
- [ ] Mudar o status para `ENVIADO_PARA_COZINHA` — sem erro 503 (impressão
      simulada deve funcionar; se der 503, é só a impressão simulada, o pedido
      continua salvo)
- [ ] Avançar até `FINALIZADO`

## 6. Dashboard

- [ ] Ir em "Dashboard"
- [ ] O pedido aparece contabilizado no resumo do dia

## Se algo falhar

- Tela de login não conecta → confirme que o back-end (porta 8080) está
  rodando e sem erro no terminal.
- Erro 401 em tudo → faça login de novo (token pode ter expirado ou não foi
  salvo).
- Item cadastrado não aparece na lista de ativos → confira se marcou
  **ativo = true** ao cadastrar.

Passando por esses 6 blocos sem travar, o sistema está pronto pra apresentar.
