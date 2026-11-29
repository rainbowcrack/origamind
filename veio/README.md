# Origamind

Site estático (HTML + CSS + JS, sem banco de dados).

## Como abrir
Os dados são lidos de arquivos `.json` via `fetch`, então use um servidor local:

    cd origamind
    python3 -m http.server 8000     # depois abra http://localhost:8000

Ou publique a pasta no GitHub Pages, Netlify, Vercel etc.

## Onde editar
- `js/config.js`: nome, **logo** e **redes sociais** (header/footer; o ano é automático).
- `img/logo.svg`: substitua pela sua logo (ou mude o caminho em `config.js` e no `<link rel="icon">` de `index.html`/`secao.html`).
- `data/menu.json`: seções e subseções do menu (ordem = ordem do menu).
- `data/origamis/*.json`: um arquivo por origami.
- `data/indice.json`: lista dos arquivos acima (adicione o nome ao criar um novo).

## Pré-visualização ao compartilhar o link
`index.html` e `secao.html` têm as tags Open Graph/Twitter (título, resumo e imagem `img/og-image.png`).
Troque `https://SEU-DOMINIO.com` pelo endereço real nos dois arquivos (as redes exigem URL completa na imagem).
Para mudar o texto ou a imagem, edite essas tags e substitua `img/og-image.png` (1200×630).
Obs.: as redes não executam JavaScript, então todas as páginas de seção compartilham a mesma prévia do site.

## Compartilhar um origami
Cada card tem um botão de aviãozinho: no celular abre o menu de compartilhar; no computador copia o link
direto para aquele card (`secao.html?s=...#o-nome-do-arquivo`).

## Criar um origami
Crie `data/origamis/meu-modelo.json`:

    {
      "nome": "Coelho",
      "legenda": "Texto curto.",
      "imagens": ["img/coelho-1.jpg", "img/coelho-2.jpg"],
      "material": "Papel 15x15 cm",
      "categorias": ["animais", "festivais/festival-da-lua"]
    }

`categorias` usa `secao` ou `secao/subsecao` (ids do `menu.json`). O mesmo arquivo
aparece em todas as categorias listadas. Uma imagem abre sozinha no zoom; várias abrem como carrossel.
Depois acrescente `"meu-modelo.json"` em `data/indice.json`.
