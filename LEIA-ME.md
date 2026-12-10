# Swift Soft (ex-fornecedor) — material recuperado

Montado em 10/12/2026 a partir do pacote criptografado `ex-fornecedor-20260908`
(repositório GitHub `Desenvolvimento-Pontual/VPS-Backup`, pasta `arquivo/`), que
guarda a cópia feita em **03/07/2026**, antes de o sistema da Swift Soft ser
removido da VPS 72.60.8.135.

Manual completo do sistema: **[MANUAL.md](MANUAL.md)**.

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| `1-codigo-como-estava-no-servidor/api-backend-nestjs-compilado` | Backend principal ("api", v0.0.28, NestJS + TypeORM), publicado em api-homol.pontualpetroleo.com.br (porta 22211). Só o JavaScript compilado: o TypeScript original não estava no servidor. |
| `1-codigo-como-estava-no-servidor/storage-microservico-nestjs-compilado` | Microserviço "storage" (NestJS + Prisma + PostgreSQL), storage-homol. Também compilado. |
| `1-codigo-como-estava-no-servidor/web-homol-front-publicado` | Front publicado em web-homol.pontualpetroleo.com.br (React + MUI, build Vite). |
| `2-front-web-homol-fonte-reconstruida` | Código-fonte original do front (`src/*.tsx`, `*.ts`), 363 arquivos, recuperado dos source maps do build. |
| `3-configuracoes-servidor` | Vhosts Apache (web-homol e api-homol) e resumo dos processos PM2. |

## O que ficou de fora, de propósito

- Bancos de dados (`homol.dump` 22 MB, `prod.dump`, `storage_homol.dump`, `globals.sql`): têm dados reais.
- Arquivos `.env`, com senhas de banco, Redis, SMTP e segredos de JWT/reset.
- `.wwebjs_auth`: sessão do WhatsApp usada pelo sistema.
- Arquivos enviados pelos usuários (`uploads/` do storage, com fotos de documentos de motoristas e caminhões).
- Certificados e chaves do Let's Encrypt (`etc-apache-le.tar.gz`) e o dump completo do PM2, que traz variáveis de ambiente.

Esses itens continuam só no pacote criptografado do GitHub.

## Informações da Swift Soft encontradas no material

- **Site:** https://swiftsoft.com.br, com páginas de termos (`/terms/`) e privacidade (`/privacy/`). Esses links aparecem no rodapé da tela de login do web-homol (`src/components/cards/AuthFooter.tsx` e `src/pages/auth/jwt/login.tsx`). O texto "© Todos os direitos reservados" aponta para o site deles.
- **E-mails:**
  - `app@swiftsoft.online`: remetente dos e-mails do sistema, aparece como "Enterprise" no `.env` (SMTP).
  - `hms.swiftsoft@gmail.com`: super usuário padrão criado pelo seed (`scripts/seed.js`, nome padrão "João da Silva").
  - `codehs07@gmail.com`: usuário usado no teste do dashboard (`scripts/smoke-crm-dashboard.js`).
- **Senhas padrão escritas no código:**
  - `Admin@123456!` para o super usuário do seed e para o teste;
  - `SWIFTSOFTPASSWD`, usada no `.env` como senha do Redis e segredo de redefinição de senha.

  Se algum sistema ainda usar essas senhas, elas devem ser trocadas.
- **Assinatura:** o backend tem um cartão 3D em estilo "Yu-Gi-Oh" com o nome "Swift Soft" e o texto "[Software Engineer] Delivering cutting-edge software solutions" (`src/app.service.js`).
- **Licença:** o `package.json` do backend diz `UNLICENSED`, sem autor nem repositório. O do storage diz `ISC`. Não há LICENSE, README nem histórico git no material.
- **Front:** o bundle publicado tem uma chave de API do Google (`AIza...`), comum em front de navegador, que já era pública. Se ela for da Swift Soft, vale revogá-la no console do Google.
- **Outros serviços que o sistema usava:** OpenAI (`api.openai.com`), ViaCEP e Investing.com.
