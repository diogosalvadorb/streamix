# Streamix

Setup inspirado no Helpdesk Lab, com Next.js App Router, React, TypeScript e Tailwind CSS 4. Os estilos usam classes diretamente nos arquivos TSX, sem shadcn/ui.

## Executar localmente

Use Node.js 24.x e npm 11.x (referência: npm 11.19.1). O arquivo .nvmrc registra a versão principal do Node.

```bash
npm ci
npm run dev
```

Acesse http://localhost:3000. O setup não exige variáveis de ambiente, banco ou serviços externos. A compilação precisa de acesso ao Google Fonts para carregar Geist pelo next/font.

## Comandos

| Comando              | Finalidade                                  |
| -------------------- | ------------------------------------------- |
| npm run dev          | Desenvolvimento                             |
| npm run build        | Compilação de produção                      |
| npm start            | Executa a compilação existente              |
| npm run lint         | ESLint e ordenação de imports               |
| npm run lint:fix     | Correções automáticas do ESLint             |
| npm run format       | Formatação e ordenação das classes Tailwind |
| npm run format:check | Verifica formatação                         |
| npm run typecheck    | Gera tipos de rotas e verifica TypeScript   |

## Estilos e estrutura

Use classes Tailwind diretamente em className nos elementos TSX. Reserve app/globals.css para o import do Tailwind, tokens e estilos globais essenciais. Escreva nomes completos de classes em cada alternativa, evitando interpolação dinâmica.

O loader @tailwindcss/turbopack já está configurado no Next.js. O Prettier usa app/globals.css como referência para ordenar classes.

- app/: rotas e layouts. Componentes exclusivos ficam em _components/ na própria rota.
- public/: arquivos estáticos.
- components/: componentes compartilhados, quando necessários.
- lib/: utilitários compartilhados, quando necessários.
- data/ e actions/: consultas no servidor e Server Actions, quando necessários.

Crie as pastas opcionais quando houver código para elas. Banco, autenticação e integrações específicas do Helpdesk Lab não fazem parte desta etapa.
