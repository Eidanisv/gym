# GYM — estado do projeto

App de academia do Daniel. Pasta `D:\Gym\gym`. Design no Figma App-Fuel (`0wgjkKOBqFJy2CcDO0z6vY`), página "GYM — Rascunho (preto e verde)", seção oficial.

## Stack
Next.js 15 (export estático) + React 19 + Tailwind 4 + zustand (persist em localStorage `gym-v1`) + recharts. Mesmo esquema do Fuel (GitHub Pages por Actions). **Sem backend nem login** na v1: os dados ficam no aparelho (backup em JSON na aba Ficha).

## O que existe (v1, 2026-12-06)
- **Treinar:** treino sugerido (ciclo 1→5 depois do último concluído; quinta e domingo são descanso), semana, ficha.
- **Treino:** lista de exercícios com estados (feito, atual, a fazer), progresso, finalizar/descartar.
- **Exercício:** kg e reps por série, tipo de cada série (Aquec., Reconh., Prep., Moderada, Leve, Válida, Falha, Back off), "Ficha", "Como fazer" (técnica total), "Última vez", adicionar série. A carga é pré-preenchida com a do último treino e passa para a próxima série ao concluir.
- **Descanso:** cronômetro 02:30, ±30 s, sobrevive a recarregar a página, vibra e apita ao zerar, mantém a tela acesa.
- **Treino concluído:** duração e séries, recordes de carga.
- **Histórico:** gráfico de maior carga por exercício e treinos recentes (detalhe por série).
- **Ficha:** os 5 treinos do PDF, backup e restauração.

## Dados
`src/lib/plan.ts` tem a ficha (PDF "Treino_Daniel"). Para mudar exercício, série ou observação, editar só esse arquivo.

## Regras
- **`npm run build` falha em disco exFAT (D:)** (`EISDIR readlink`). `npm run dev` funciona em D:. Para testar o build, copiar para uma pasta NTFS (C:) ou deixar o GitHub Actions construir.
- Git local: usar `git -c safe.directory=D:/Gym/gym ...` (o exFAT não guarda dono).
- Cores e tokens em `src/app/globals.css` (preto e verde, só escuro).

## Próximos passos
- Publicado em https://eidanisv.github.io/gym/ (repo Eidanisv/gym, deploy por push na main).
- Editar a ficha dentro do app (hoje só pelo código).
- Ajuste do tempo de descanso por exercício, se ele quiser.
