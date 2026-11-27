# Streamix

Agregador de lives da Twitch, YouTube e Kick, implementado em Next.js App Router, React e TypeScript a partir do [design desktop e mobile no Doop](http://localhost:4400/c/lrZycq9ZA6).

## Aplicação

- `/explorar`: busca, plataformas, categoria, idioma, streamer, faixa de espectadores, horário de início e ordenação. Filtros e paginação persistem na URL.
- `/assistir/[plataforma]/[canal]`: player incorporado, modo cinema, canais seguidos, chat e recomendações. Ao voltar, os filtros, a quantidade carregada e a posição da lista são restaurados.
- `/seguindo`: canais favoritos salvos no navegador, consultados diretamente nas plataformas, sem depender da seleção de Explorar. Canais fora do ar continuam na lista. Os favoritos não são sincronizados entre dispositivos.
- `/categorias`: jogos disponíveis e acesso às transmissões.
- `/perfil`: informações do perfil local.

Os cards exibem a foto real do canal e a quantidade de pessoas assistindo. Se a imagem não estiver disponível, usam a inicial do nome. Ao sair da tela de uma transmissão, o player é encerrado, inclusive quando o Next.js mantém a rota em cache; ao retornar, é necessário apertar Play novamente.

“Seguindo” aceita os favoritos antigos salvos como identificadores e passa a guardar também nome, foto e ID original do canal. Na Twitch e Kick, a consulta direta inclui canais que mudaram para jogos fora das categorias de Explorar. No YouTube, a consulta por canal retorna até 10 lives e reutiliza resultados por 5 minutos; IDs em minúsculas do formato antigo são recuperados da seleção conhecida quando possível. Quando não é possível recuperá-los, a consulta aparece como indisponível; voltar a seguir o canal grava seu ID original corretamente. Falhas nas plataformas são diferenciadas de canais fora do ar. Consultas são divididas em grupos de até 50 favoritos.

A tela de transmissão no modo normal fica centralizada, com largura máxima de 84rem para player, chat e espaçamentos. Isso mantém o vídeo em aproximadamente 60rem de largura nas telas grandes. O modo cinema amplia o conteúdo para a largura disponível.

A identidade visual segue o Doop: Inter, fundo escuro, acento lima, navegação inferior no mobile e sidebar no desktop. Os estilos usam Tailwind diretamente nos TSX, sem shadcn/ui. A configuração do Prettier segue o exemplo do Helpdesk Lab, com `prettier-plugin-tailwindcss` e sem opções adicionais.

## Integrações reais

A aplicação consulta exclusivamente dados reais das plataformas. Não há catálogo fictício, vídeo de demonstração nem mensagens simuladas de chat. Fontes sem credenciais ou indisponíveis são identificadas na interface e não geram resultados artificiais.

Copie `.env.example` para `.env.local` apenas na configuração inicial e preencha as credenciais. Se o arquivo local já existir, edite-o sem sobrescrevê-lo. Reinicie o servidor após alterar o ambiente. Nunca coloque chaves reais no `.env.example`, pois ele é versionado.

```powershell
Copy-Item .env.example .env.local
```

| Variável                                    | Uso                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------- |
| `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET` | Aplicação Twitch; token de aplicação obtido no servidor                                |
| `YOUTUBE_API_KEY`                           | Chave com YouTube Data API v3 habilitada                                               |
| `KICK_CLIENT_ID` / `KICK_CLIENT_SECRET`     | Aplicação Kick; token obtido e renovado automaticamente no servidor                    |
| `KICK_ACCESS_TOKEN`                         | Alternativa opcional às credenciais Kick; deve ser renovado manualmente quando expirar |

As credenciais permanecem no servidor. As fontes são consultadas em paralelo; falhas ou credenciais ausentes deixam as outras funcionando. A aplicação oferece carregamento, resultado vazio, fonte indisponível, transmissão indisponível e alternativa para abrir na origem. Quando Client ID e Client Secret da Kick estão configurados, eles têm preferência sobre o token manual.

Limites das integrações:

- Twitch: até 10 páginas de 100 lives por consulta, usando os cursores da API. Português, inglês e espanhol são filtrados na origem antes da paginação; os demais filtros refinam a seleção recebida. Perfis são consultados em lotes de até 100 usuários. O token de aplicação fica em cache.
- YouTube: até 50 resultados por jogo, seguidos de consulta de detalhes. A categoria é inferida da pesquisa pelo jogo; o YouTube não fornece o mesmo filtro de jogo da Twitch. Idiomas ausentes ficam como não informados, sem inventar português. Resultados reutilizados por 5 minutos para reduzir consumo de cota.
- Kick: API v2, até 1.000 resultados por consulta. A API retorna lives por início; a aplicação ordena a seleção por espectadores.
- O catálogo é reutilizado por 60 segundos, separadamente por categoria e idioma; os filtros refinam os resultados recebidos, sem garantir cobertura de todas as lives existentes. “Carregar mais” revela mais 12 lives da seleção já obtida. A grade usa uma coluna no celular, duas em telas intermediárias e quatro no desktop a partir de 1280px.
- Players e chats obedecem às restrições das plataformas, autenticação, disponibilidade e bloqueios do navegador. O player Twitch exige `parent` com o hostname atual e dimensões mínimas de 400 × 300; em telas menores, use a alternativa de origem. O chat Kick abre na origem.
- A reprodução e o login nos chats dependem dos serviços de origem; uma resposta válida da API não garante que um embed esteja disponível em todos os navegadores.

Referências: [Twitch API](https://dev.twitch.tv/docs/api/reference/streams), [Twitch embed](https://dev.twitch.tv/docs/embed/video-and-clips/), [YouTube search.list](https://developers.google.com/youtube/v3/docs/search/list), [Kick API v2](https://api.kick.com/swagger/index.html) e [Kick embed](https://help.kick.com/en/articles/8010826-how-to-embed-your-kick-livestream).

As miniaturas são fornecidas pelas APIs; imagens indisponíveis recebem um marcador neutro. Os ícones de plataforma estão em `public/platforms/`.

## Clipes da Twitch

A rota `/clipes` inicia sem buscar ou mostrar clipes. Escolha um canal da Twitch seguido no Streamix neste navegador, ajuste o intervalo de datas de criação (dias em UTC) e clique em Buscar clipes. Também funciona com canais fora do ar, usando `TWITCH_CLIENT_ID` e `TWITCH_CLIENT_SECRET`. A lista não é importada dos seguidos da conta Twitch. Canais da Kick e do YouTube não entram nesta busca.

A consulta usa lotes de até 10 canais e carrega até 100 clipes por canal a cada rodada, com paginação independente e resultados parciais quando um canal falha. Os cards aparecem em grupos de 24 para manter a tela leve. A Twitch limita a paginação de uma mesma consulta a aproximadamente 1.000 clipes por canal; para períodos muito movimentados, refine as datas. A seleção é mantida ao carregar mais resultados na mesma busca e pode ser exportada em JSON com links, créditos e referência da autorização de uso. Exporte antes de alterar os filtros. Esta etapa não analisa transmissões com IA, não monitora canais em segundo plano e não publica no YouTube.

Para salvar MP4, configure `TWITCH_CLIPS_USER_TOKEN` em `.env.local`: um token de usuário do mesmo aplicativo, com `editor:manage:clips` ou `channel:manage:clips`, de um dono/editor autorizado para o canal. A credencial fica no servidor; um app token comum não concede acesso ao download. Tokens expirados precisam ser renovados. Referência: [Get Clips Download](https://dev.twitch.tv/docs/api/reference/clips#get-clips-download).

Escolha a pasta no navegador (Chrome/Edge com File System Access em localhost ou HTTPS). Ela pode ser alterada e precisa ser escolhida novamente ao sair da página. A exportação JSON também funciona pela pasta de downloads padrão; o salvamento direto de vídeos depende do suporte à seleção de pasta. Arquivos de mesmo identificador serão substituídos. A autorização técnica da Twitch para baixar clipes é distinta da autorização do titular para republicá-los e monetizá-los no YouTube.

## Skills locais

Instaladas em `.agents/skills/`, disponíveis para o Codex neste repositório a partir do próximo turno:

| Skill                       | Uso                                          | Origem                                                                              |
| --------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| emil-design-eng             | Interações e acabamento do design existente  | [AI for UI](https://aiforui.dev/skills)                                             |
| animate                     | Implementação de animações necessárias       | [Emil Kowalski](https://github.com/emilkowalski/skills)                             |
| animation-performance       | Diagnóstico de fluidez e custo das animações | [Emil Kowalski](https://github.com/emilkowalski/skills)                             |
| mobile-native               | Comportamento de interfaces web no celular   | [Emil Kowalski](https://github.com/emilkowalski/skills)                             |
| break-ui                    | Testes de interface com conteúdo extremo     | [Emil Kowalski](https://github.com/emilkowalski/skills)                             |
| vercel-react-best-practices | Performance de React e Next.js               | [skills.sh](https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices) |
| web-design-guidelines       | Revisão de acessibilidade e usabilidade      | [skills.sh](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines)       |

As skills complementam o design criado com AI for UI e devem respeitar Tailwind diretamente nos TSX, sem shadcn/ui. Seu código de referência fica excluído do ESLint e do Prettier do aplicativo para preservar os arquivos de origem.

Setup inspirado no Helpdesk Lab, com Next.js App Router, React, TypeScript e Tailwind CSS 4. Os estilos usam classes diretamente nos arquivos TSX, sem shadcn/ui.

## Executar localmente

Use Node.js 24.x e npm 11.x (referência: npm 11.19.1). O arquivo .nvmrc registra a versão principal do Node.

```bash
npm ci
npm run dev
```

Acesse http://localhost:3000. Configure as credenciais em `.env.local` para obter transmissões das plataformas. Não é necessário banco de dados. A compilação precisa de acesso ao Google Fonts para carregar Inter pelo next/font.

## Comandos

| Comando              | Finalidade                                                 |
| -------------------- | ---------------------------------------------------------- |
| npm run dev          | Desenvolvimento                                            |
| npm run build        | Compilação de produção                                     |
| npm start            | Executa a compilação existente                             |
| npm run lint         | ESLint e ordenação de imports                              |
| npm run lint:fix     | Correções automáticas do ESLint                            |
| npm run format       | Formatação e ordenação das classes Tailwind                |
| npm run format:check | Verifica formatação                                        |
| npm run typecheck    | Gera tipos de rotas e verifica TypeScript                  |
| npm test             | Testes de filtros, URLs, ordenação e identidade dos canais |

## Estilos e estrutura

Use classes Tailwind diretamente em className nos elementos TSX. Reserve app/globals.css para o import do Tailwind, tokens e estilos globais essenciais. Escreva nomes completos de classes em cada alternativa, evitando interpolação dinâmica.

O loader @tailwindcss/turbopack já está configurado no Next.js. O Prettier ordena as classes Tailwind como no projeto de referência.

- app/: rotas e layouts. Componentes exclusivos ficam em _components/ na própria rota.
- public/: arquivos estáticos.
- components/: componentes compartilhados, quando necessários.
- lib/: utilitários compartilhados, quando necessários.
- data/: catálogo normalizado e adaptadores das plataformas, restritos ao servidor.
- actions/: atualização do catálogo e invalidação do cache no servidor.
- tests/: testes de comportamento dos filtros e das URLs.

Banco e autenticação do Helpdesk Lab não foram copiados. Os favoritos usam armazenamento local; logins de chat permanecem nas plataformas de origem.
