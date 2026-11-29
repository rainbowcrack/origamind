# Origamind

Site estático (HTML + CSS + JS, sem banco de dados).

## Como abrir
Os dados são lidos de arquivos `.json` via `fetch`, então use um servidor local:

    cd origamind
    python3 -m http.server 8000     # depois abra http://localhost:8000

Ou publique a pasta no GitHub Pages, Netlify, Vercel etc.

## Estrutura (uma pasta por categoria)

    data/
      menu.json              seções e subseções do menu
      indice.json            lista dos origamis (gerada por atualizar.py)
      destaques.json         carrossel da home (gerada/editável)
      origamis/
        3d/  tsuru/  animais/  flora/  ningyo/
        estacoes/   inverno/ verao/ outono/ primavera/
        festivais/  natal/ ano-novo/ tanabata-matsuri/ bon-odori/ setsubun/ festival-da-lua/ qingming/
    img/
      logo.svg  logo.png  logo-share.png   logo, ícone da aba e imagem ao compartilhar o link
      origamis/                            mesma árvore de pastas do data/origamis
        home/                              fotos do carrossel "Destaques"

**Regra:** o `.json` fica na pasta da **primeira** categoria dele, e as fotos na mesma pasta dentro de `img/origamis/`.
Ex.: `data/origamis/tsuru/tsuru-mini.json` usa fotos em `img/origamis/tsuru/`.

## Criar um origami
1. Coloque as fotos em `img/origamis/<categoria>/`.
2. Crie `data/origamis/<categoria>/meu-modelo.json`:

        {
          "nome": "Coelho",
          "legenda": "Texto curto.",
          "imagens": ["img/origamis/animais/coelho-1.jpg", "img/origamis/animais/coelho-2.jpg"],
          "material": "Papel 15x15 cm",
          "categorias": ["animais", "festivais/festival-da-lua"]
        }

   `categorias` usa `secao` ou `secao/subsecao` (ids do `menu.json`). O mesmo arquivo aparece em todas as
   categorias listadas (ex.: vive em `animais/`, mas também aparece em Festival da Lua).
   Uma foto abre sozinha no zoom; várias abrem como carrossel. Atenção às vírgulas e aspas: não pode haver comentários no JSON.
3. Rode `python3 atualizar.py` (atualiza `indice.json` e avisa de erros), ou adicione o caminho
   (`"animais/meu-modelo.json"`) em `data/indice.json` à mão.

## Destaques da home
Ponha a foto em `img/origamis/home/` e rode `python3 atualizar.py`: ela entra no carrossel.
Para título, legenda e link, edite `data/destaques.json` (`titulo`, `legenda`, `link` como `secao.html?s=flora`).
Sem título, o slide aparece só com a foto.

## Pré-visualização ao compartilhar o link
`index.html` e `secao.html` têm as tags Open Graph/Twitter com título, resumo e a **logo** (`img/logo-share.png`).
Troque `https://SEU-DOMINIO.com` pelo endereço real do site nos dois arquivos (as redes exigem URL completa na imagem).
As redes não executam JavaScript, então todas as páginas compartilham a mesma prévia do site.
Algumas redes guardam a prévia em cache; teste em https://developers.facebook.com/tools/debug/ para atualizar.

## Compartilhar um origami
Cada card tem um botão de aviãozinho: no celular abre o menu de compartilhar; no computador copia o link
direto para aquele card (`secao.html?s=...#o-pasta-nome-do-arquivo`).

## Configurações
`js/config.js`: nome, logo e redes sociais (footer: Instagram e Linktree).
