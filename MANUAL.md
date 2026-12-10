# Manual: sistema da Swift Soft (ex-fornecedor da Pontual)

Este manual descreve o sistema que a Swift Soft (swiftsoft.com.br) construiu e operou na VPS da Pontual até 03/07/2026. Ele foi escrito em 10/12/2026 a partir do material recuperado nesta pasta. A Swift Soft não deixou documentação, então tudo aqui foi deduzido do código.

---

## 1. Visão geral

Plataforma web de **CRM comercial + logística de combustíveis**, em três partes:

| Parte | Tecnologia | Endereço na época | Porta | Pasta aqui |
|---|---|---|---|---|
| Front (web-homol) | React + TypeScript, MUI, Vite | web-homol.pontualpetroleo.com.br | estático (Apache) | `1-.../web-homol-front-publicado` (build) e `2-front-web-homol-fonte-reconstruida` (fonte) |
| API ("api" v0.0.28) | NestJS + TypeORM + PostgreSQL, Redis, WebSocket | api-homol.pontualpetroleo.com.br | 22211 | `1-.../api-backend-nestjs-compilado` |
| Storage | NestJS + Prisma + PostgreSQL, disco local ou S3 | storage-homol (interno) | — | `1-.../storage-microservico-nestjs-compilado` |

- No servidor, o Apache servia o front e fazia proxy da API, inclusive WebSocket. As configurações estão em `3-configuracoes-servidor/`.
- O PM2 mantinha os processos `api-homol` e `storage-homol` no ar.
- Só existia **homologação**: o banco "prod" tinha 2 KB, ou seja, estava praticamente vazio.

## 2. O que o sistema fazia (módulos)

### Comercial / CRM
| Módulo | Rota da API | Telas do front |
|---|---|---|
| Clientes: cadastro, filiais, endereços, pessoas de contato, consulta CNPJ e "visão 360" | `/customers` | `pages/clients`, `pages/crm/clientes` |
| Funis e etapas do pipeline | `/funnels`, `/stages` | `pages/crm/funis` |
| Negociações, com dashboards de CRM e de vendedores e indicadores de mercado | `/negotiations` | `pages/crm/negociacoes`, `pages/crm/vendedores`, `pages/commercial/dashboard` |
| Metas comerciais, com histórico | `/crm-goals` | `pages/crm/metas` |
| Tarefas e visitas, com check-in e foto; alertas e métricas comerciais | `/tasks` | `pages/commercial/tasks`, `follow-ups` |
| Produtos | `/products` | `pages/products-and-services` |
| Churn: previsão de perda de clientes | `/churn` | `pages/commercial/churn-trends` |
| Cotações de mercado (raspagem do Investing.com) | `/webscraping/investing` | `pages/commercial/indicadores.tsx`, `intelligence-hub` |
| Contratos com modelos (gera .docx e PDF) | — | `pages/contracts` |
| Margem realizada, oportunidades | — | `pages/commercial/margin-realized`, `opportunities` |

### Logística
| Módulo | Rota da API | Telas |
|---|---|---|
| Frota: transportadoras, frotas, caminhões, compartimentos, tanques, pneus | `/fleet-carriers`, `/fleets`, `/trucks`, `/compartments`, `/tanks`, `/fleet-tires`, `/fleet/overview` | `pages/logistica/fleet` |
| Documentos de motorista e de caminhão (com pré-visualização) | `/driver-documents`, `/truck-documents` | `pages/logistica/fleet` |
| Pedidos de logística | `/logistics/orders` | `pages/logistica/pedidos`, `historico-pedidos` |
| Planejador de rotas: montar viagem, iniciar e encerrar | `/logistics/route-planner` | `pages/logistica/planejador`, `rotas-planejadas` |
| Armazenagem: bases, tanques, saldos com conciliação, movimentações com documentos | `/storage/facilities`, `/storage/tanks`, `/storage/balances`, `/storage/movements` | `pages/logistica/dashboard` |
| Manutenção, janela do cliente | — | `pages/logistica/manutencao`, `janela-cliente` |

### Administração e segurança
| Módulo | Rota da API |
|---|---|
| Empresa, departamentos, cargos, regras (permissões), usuários | `/company`, `/departments`, `/roles`, `/rules`, `/users` |
| Login com JWT e refresh token; verificação de dispositivo por e-mail (aprovar ou recusar); bloqueios de conta; listas de dispositivos permitidos e bloqueados | `/auth` |
| Campos sensíveis (LGPD): mascara dados conforme o cargo | `/privacy/sensitive-fields` |
| Notificações em tempo real (WebSocket) | `/notifications` |
| Consumo de IA (OpenAI e AssemblyAI) por usuário e modelo | `/ai/usage` |

As telas de autenticação (`pages/auth`) cobrem login, verificar e-mail, aprovar ou recusar dispositivo, desbloquear conta e redefinir senha. O sistema tem traduções em pt-BR, en e es (`src/i18n`).

## 3. Integrações externas

- **OpenAI** (`OPENAI_API_KEY`): checklists, texto e embeddings.
- **AssemblyAI** (`ASSEMBLYAI_API_KEY`): transcrição de áudio.
- **WhatsApp** via `whatsapp-web.js`, que usa uma sessão de navegador, não a API oficial. A sessão ficava em `.wwebjs_auth/` e não foi incluída aqui.
- **Investing.com** por raspagem com Puppeteer.
- **ViaCEP** para consulta de CEP.
- **Google Maps**, com a chave `VITE_GOOGLE_MAPS_API_KEY` embutida no front.
- **SMTP**: e-mails saíam de `app@swiftsoft.online`, servidor da Swift Soft.
- **Redis**: cache, bloqueios e deduplicação de e-mails.

## 4. Configuração (variáveis de ambiente)

Os valores reais não estão nesta pasta. Abaixo, só os nomes.

**API:**
- Geral: `PORT`, `NODE_ENV`, `DATABASE_URL`, `ALLOWED_ORIGINS`, `APP_URL`, `APP_WEB_URL`, `API_BASE_URL`.
- Tokens: `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL`, `EMAIL_TOKEN_SECRET`, `EMAIL_TOKEN_TTL`, `PASSWORD_RESET_SECRET`, `PASSWORD_RESET_TTL`, `PWDRESET_BLOCKSTRATEGY`, `SKIP_EMAIL_DEVICE_VERIFICATION`.
- Rede confiável: `TRUST_IPV4_PREFIX`, `TRUST_IPV6_PREFIX`.
- Permissões: `ADMIN_ROLE_NAME`, `SUPER_RULE`.
- Redis: `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB`.
- E-mail: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_ALLOW_INVALID_CERT`, `MAIL_FROM`.
- IA: `OPENAI_API_KEY`, `ASSEMBLYAI_API_KEY` e as variáveis `AI_*` (modelo, limites, logs).
- Arquivos e navegador: `STORAGE_DRIVER`, `S3_BUCKET`, `MAX_FILE_SIZE_MB`, `PUPPETEER_EXECUTABLE_PATH`.
- Seed: `SEED_COMPANY_*`, `SEED_SUPER_USER_*`, `SEED_USER_*`.

**Storage:** `DATABASE_URL`, a chave de API interna (validada em `common/guards/api-key.guard.js`) e o driver de armazenamento (`local` ou `s3`).

**Front (build):** `VITE_APP_API_URL`, `VITE_APP_BASE_NAME`, `VITE_APP_ACCEPT_LANGUAGE`, `VITE_APP_PRODUCTS_API_PATH`, `VITE_REALTIME_ORIGIN`, `VITE_REALTIME_PATH`, `VITE_GOOGLE_MAPS_API_KEY`.

## 5. Como colocar para rodar (se um dia precisar)

> O backend está **compilado**. Dá para executar, mas não para evoluir com conforto. O TypeScript original da API e do storage nunca esteve no servidor e precisa ser pedido à Swift Soft.

1. **Bancos:** crie dois bancos PostgreSQL, um para a API e outro para o storage. Os dumps reais existem só no pacote criptografado (veja a seção 7).
2. **API:**
   ```bash
   cd 1-codigo-como-estava-no-servidor/api-backend-nestjs-compilado
   npm ci --omit=dev        # usa o package-lock.json
   # crie um .env com as variáveis da seção 4
   node src/main.js         # sobe na PORT (era 22211)
   ```
   As migrações TypeORM ficam em `src/migrations`. O script `scripts/seed.js` cria a empresa, as regras e o super usuário. **Defina `SEED_SUPER_USER_EMAIL` e `SEED_SUPER_USER_PASSWORD`**: os valores padrão do código são da Swift Soft e a senha é fraca.
3. **Storage:**
   ```bash
   cd 1-codigo-como-estava-no-servidor/storage-microservico-nestjs-compilado
   npm ci --omit=dev && npx prisma generate && npx prisma migrate deploy
   node main.js
   ```
4. **Front:** a forma mais simples é servir `web-homol-front-publicado/` como site estático, com fallback para `index.html`. Ele já aponta para `https://api-homol.pontualpetroleo.com.br`. Para recompilar a partir da fonte reconstruída, falta o `package.json`, que não vem nos source maps. Monte um projeto Vite + React + MUI e copie `src/` para dentro.

## 6. Limitações do material

- O backend está só compilado (`.js`), sem testes e sem histórico git.
- A fonte do front foi reconstruída dos source maps. Faltam `package.json`, `vite.config`, `tsconfig` e `public/`.
- Licença: o backend está marcado como `UNLICENSED` e o storage como `ISC`. Não há contrato nem cessão de direitos no material. Confirme com o jurídico ou com o contrato da Swift Soft antes de reaproveitar o código.

## 7. Onde está o original completo

O GitHub `Desenvolvimento-Pontual/VPS-Backup`, em `arquivo/ex-fornecedor-20260908.tar.gz.part-000..002`, guarda um pacote GPG com:
- os bancos (`homol.dump`, `prod.dump`, `storage_homol.dump`, `globals.sql`);
- os `.env`;
- a sessão do WhatsApp;
- os certificados;
- os arquivos enviados pelos usuários (fotos de documentos de motoristas e caminhões).

O pacote abre com a senha GPG **antiga** da VPS (o arquivo .bak marcado como comprometido em `/root`). Esses itens ficaram fora desta pasta de propósito, por terem dados pessoais e senhas.

## 8. Cuidados de segurança herdados

- Senhas fixas no código da Swift Soft (veja o LEIA-ME): troque-as em qualquer sistema que ainda as use.
- A chave do Google Maps está pública no front. Se ela for da conta da Swift Soft, peça a revogação; se for da Pontual, restrinja por domínio.
- `app@swiftsoft.online` era o remetente dos e-mails. Não reutilize essa configuração.
