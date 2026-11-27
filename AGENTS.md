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

## Next.js e dados

- Prefira Server Components; use Client Components somente quando necessário.
- Mantenha segredos e acesso a dados no servidor. Valide entradas no servidor.
- Quando necessários, organize consultas em data/, Server Actions em actions/ e utilitários em lib/. Não crie abstrações vazias.
- Consulte a documentação instalada em node_modules/next/dist/docs/ antes de alterar APIs ou configurações do Next.js.

## Verificação

- Execute npm run lint, npm run format:check, npm run typecheck e npm run build para mudanças no setup ou código.
- Confira desktop e mobile quando alterar a interface.
- Informe resultados reais e limitações, sem declarar verificações não executadas.
