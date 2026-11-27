# Streamix

Agregador de lives da Twitch, YouTube e Kick, implementado em Next.js App Router, React e TypeScript a partir do [design desktop e mobile no Doop](http://localhost:4400/c/lrZycq9ZA6).

## Aplicação

- `/explorar`: busca, plataformas, categoria, idioma, streamer, faixa de espectadores, horário de início e ordenação. Filtros e paginação persistem na URL.
- `/assistir/[plataforma]/[canal]`: player incorporado, modo cinema, canais seguidos, chat e recomendações. Ao voltar, os filtros, a quantidade carregada e a posição da lista são restaurados.
- `/seguindo`: canais favoritos salvos no navegador, sem cadastro e sem sincronização entre dispositivos.
- `/categorias`: jogos disponíveis e acesso às transmissões.
- `/perfil`: informações do perfil local.

A identidade visual segue o Doop: Inter, fundo escuro, acento lima, navegação inferior no mobile e sidebar no desktop. Os estilos usam Tailwind diretamente nos TSX, sem shadcn/ui. A configuração do Prettier segue o exemplo do Helpdesk Lab, com `prettier-plugin-tailwindcss` e sem opções adicionais.

## Demonstração e integrações reais

Por padrão, a aplicação funciona em modo de demonstração, sem credenciais. Os canais, números e prévias são ilustrativos e identificados na interface. O botão de reprodução abre um trailer oficial de VALORANT no YouTube; ele não representa uma live real nem uma transmissão dos canais fictícios. O chat da demonstração também é ilustrativo.

Para consultar as APIs reais, copie `.env.example` para `.env.local`, preencha as credenciais e defina `STREAMIX_DATA_MODE=live`. Reinicie o servidor após alterar o ambiente.

```powershell
Copy-Item .env.example .env.local
```

| Variável                                    | Uso                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| `STREAMIX_DATA_MODE`                        | `demo` por padrão; `live` para consultar as plataformas                               |
| `TWITCH_CLIENT_ID` / `TWITCH_CLIENT_SECRET` | Aplicação Twitch; token de aplicação obtido no servidor                               |
| `YOUTUBE_API_KEY`                           | Chave com YouTube Data API v3 habilitada                                              |
| `KICK_ACCESS_TOKEN`                         | Token de aplicação Kick com acesso às categorias e livestreams; renove quando expirar |

As credenciais permanecem no servidor. As fontes são consultadas em paralelo; falhas ou credenciais ausentes deixam as outras funcionando. O modo real nunca substitui falhas por canais fictícios. A aplicação oferece carregamento, resultado vazio, fonte indisponível, transmissão indisponível e alternativa para abrir na origem.

Limites das integrações:

- Twitch: seleção de até 100 lives dos jogos escolhidos; token de aplicação em cache.
- YouTube: até 50 resultados por jogo, seguidos de consulta de detalhes. A categoria é inferida da pesquisa pelo jogo; o YouTube não fornece o mesmo filtro de jogo da Twitch. Idiomas ausentes ficam como não informados, sem inventar português. Resultados reutilizados por 5 minutos para reduzir consumo de cota.
- Kick: API v2, até 1.000 resultados por consulta. A API retorna lives por início; a aplicação ordena a seleção por espectadores.
- O catálogo é reutilizado por 60 segundos; os filtros refinam os resultados recebidos, sem garantir cobertura de todas as lives existentes. “Carregar mais” revela a seleção já obtida, sem paginação remota adicional.
- Players e chats obedecem às restrições das plataformas, autenticação, disponibilidade e bloqueios do navegador. O player Twitch exige `parent` com o hostname atual e dimensões mínimas de 400 × 300; em telas menores, use a alternativa de origem. O chat Kick abre na origem.
- Os adaptadores reais foram implementados com base nas referências abaixo, mas precisam de validação com credenciais reais. Nenhuma credencial foi criada ou copiada do Helpdesk Lab.

Referências: [Twitch API](https://dev.twitch.tv/docs/api/reference/streams), [Twitch embed](https://dev.twitch.tv/docs/embed/video-and-clips/), [YouTube search.list](https://developers.google.com/youtube/v3/docs/search/list), [Kick API v2](https://api.kick.com/swagger/index.html) e [Kick embed](https://help.kick.com/en/articles/8010826-how-to-embed-your-kick-livestream).

As imagens de prévia e os ícones de plataforma foram obtidos das URLs do próprio design e armazenados em `public/`. São referências visuais de demonstração; o catálogo real usa as miniaturas fornecidas pelas APIs.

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

Acesse http://localhost:3000. O modo demo não exige banco nem credenciais. A compilação precisa de acesso ao Google Fonts para carregar Inter pelo next/font.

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
- data/: catálogo normalizado, dados demonstrativos e adaptadores das plataformas, restritos ao servidor.
- actions/: atualização do catálogo e invalidação do cache no servidor.
- tests/: testes de comportamento dos filtros e das URLs.

Banco e autenticação do Helpdesk Lab não foram copiados. Os favoritos usam armazenamento local; logins de chat permanecem nas plataformas de origem.
