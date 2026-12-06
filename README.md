# GYM

App de academia: ficha de treino, carga e repetições por série e cronômetro de descanso (2:30, ±30 s).

```
npm install
npm run dev        # http://localhost:3000
npm run typecheck
```

`npm run build` não funciona em disco exFAT (limitação do Windows/Node). Em NTFS, ou no GitHub Actions, funciona. Estado e decisões em `docs/estado.md`. A ficha está em `src/lib/plan.ts`.
