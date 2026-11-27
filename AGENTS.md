# Streamix

- Use português brasileiro na interface e preserve alterações locais.
- Não faça commit, push ou deploy sem solicitação.
- Use npm e mantenha package-lock.json atualizado. Não adicione outros gerenciadores.
- Use TypeScript estrito e evite any sem justificativa.

## Estilos e componentes

- Use classes utilitárias Tailwind diretamente em className nos arquivos TSX.
- Não instale nem utilize shadcn/ui e não crie components.json.
- Reserve app/globals.css para o import Tailwind, tokens de tema e estilos globais essenciais.
- Não crie CSS por página ou componente, CSS Modules ou estilos inline quando Tailwind resolver.
- Prefira tokens do tema e nomes de classe completos e estáticos.
- Componentes exclusivos ficam em _components/ na própria rota; componentes compartilhados ficam em components/.
- Garanta responsividade, foco visível, navegação por teclado e rótulos acessíveis.
- Use Link e Image do Next.js quando aplicáveis.

## Skills do projeto

- As skills locais estão em `.agents/skills/`. Consulte a skill adequada à tarefa, sem aplicar todas indiscriminadamente.
- O design existente foi feito com AI for UI: https://aiforui.dev/skills. Preserve sua identidade visual, composição e decisões aprovadas; use as skills para implementar e refinar esse design.
- Priorize `emil-design-eng` para interações e acabamento; `animate` para movimento solicitado; `animation-performance` para fluidez; `mobile-native` para comportamento no celular; `break-ui` para testes com conteúdo extremo.
- Use `vercel-react-best-practices` para performance de React/Next.js e `web-design-guidelines` para revisão de acessibilidade e usabilidade.
- Adapte exemplos CSS das skills para classes Tailwind nos TSX. As restrições de não usar shadcn/ui e de reservar globals.css aos estilos globais continuam valendo.
- A instalação de uma skill não autoriza redesenhar telas, adicionar dependências ou introduzir animações sem necessidade da tarefa.

## Next.js e dados

- Prefira Server Components; use Client Components somente quando necessário.
- Mantenha segredos e acesso a dados no servidor. Valide entradas no servidor.
- Quando necessários, organize consultas em data/, Server Actions em actions/ e utilitários em lib/. Não crie abstrações vazias.
- Consulte a documentação instalada em node_modules/next/dist/docs/ antes de alterar APIs ou configurações do Next.js.

## Verificação

- Execute npm run lint, npm run format:check, npm run typecheck e npm run build para mudanças no setup ou código.
- Confira desktop e mobile quando alterar a interface.
- Informe resultados reais e limitações, sem declarar verificações não executadas.
