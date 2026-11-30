# Frontend — Sistema de Gestão de TCCs

Frontend em React + TypeScript + Vite. O backend Django/DRF permanece separado e não é alterado por esta implementação.

## Requisitos

- Node.js 20 ou superior (recomendado)
- Backend Django em execução na porta 8000

## Instalação e execução

No terminal, entre na pasta `frontend` e execute:

```bash
npm install
npm run dev
```

Acesse `http://localhost:5173`. O Vite encaminha `/api/*` para `http://127.0.0.1:8000`, sem exigir alteração de CORS no backend.

Para apontar para outra URL base, copie `.env.example` para `.env` e configure `VITE_API_BASE_URL`. Em desenvolvimento local, mantenha vazio para utilizar o proxy.

## Build de produção

```bash
npm run build
npm run preview
```

## Escopo implementado

- Header compartilhado com sete rotas e destaque da rota ativa.
- Tema claro/escuro global, persistido no navegador.
- Footer compartilhado.
- Seis cards de navegação rápida.
- Indicadores alimentados exclusivamente por `/api/tccs/estatisticas/`.
- Gráfico horizontal reutilizável com as nove dimensões estatísticas.
- Estados de carregamento, erro, ausência geral de TCCs e dimensão sem dados.

As demais rotas estão criadas como placeholders para receber as próximas telas.
