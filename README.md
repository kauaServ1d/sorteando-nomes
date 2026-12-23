# 🎲 Sorteando Nomes

Aplicação web para sortear nomes de forma justa, rápida e divertida — direto do navegador, sem servidor e sem cadastro. Ideal para sorteios em sala de aula, dinâmicas, rifas, escolha de apresentador, ordem de apresentação e brincadeiras em grupo.

## ✨ Funcionalidades

- **Adicionar participantes** um a um (Enter adiciona e já deixa o campo pronto para o próximo)
- **Colar uma lista** de nomes, um por linha, de uma só vez
- **Importar arquivo `.txt`** com um nome por linha
- **Remover nomes** individualmente, **embaralhar** a lista e **limpar tudo** com confirmação
- Proteção contra nomes vazios e **duplicados** (ignora diferença de maiúsculas)
- **Sortear 1 ou vários ganhadores** de uma vez
- **Animação de roleta**: os nomes piscam e desaceleram até revelar o resultado, com confetes 🎉
- Opção **"não repetir ganhadores"**: quem já ganhou sai da lista para os próximos sorteios
- **Histórico de sorteios** com data e hora (últimos 50)
- **Copiar** o resultado formatado ou **compartilhar** (Web Share API, quando o navegador suporta)
- **Nomes de exemplo** para testar em um clique
- Lista e histórico **salvos no navegador** (`localStorage`) — fechou a página, continua de onde parou
- Layout **responsivo** (celular, tablet e computador) e respeito a `prefers-reduced-motion`

## 🛠️ Tecnologias

- HTML5 semântico
- CSS3 (grid, gradientes, animações, media queries)
- JavaScript puro (sem frameworks nem bibliotecas)
  - Embaralhamento Fisher–Yates com `crypto.getRandomValues` quando disponível
  - `localStorage`, Clipboard API e Web Share API

## ▶️ Como rodar

Não precisa instalar nada. Duas opções:

1. **Abrir direto:** baixe o projeto e abra o arquivo `index.html` no navegador.
2. **Servidor local** (recomendado para testar como site):

```bash
# na pasta do projeto
python3 -m http.server 8000
# depois abra http://localhost:8000
```

> Observação: copiar/compartilhar pode exigir contexto seguro (`https://` ou `localhost`) dependendo do navegador.

## 📁 Estrutura

```
sorteando-nomes/
├── index.html      # página principal
├── css/
│   └── style.css   # estilos e animações
├── js/
│   └── app.js      # lógica do sorteio, lista e histórico
└── README.md
```

## 👤 Autor

**Kauã Silva de Souza Levino** — Técnico em Desenvolvimento de Sistemas

- GitHub: https://github.com/kauaServ1d
- LinkedIn: https://www.linkedin.com/in/kauã-silva-de-souza-levino-679a1b322
