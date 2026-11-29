#!/usr/bin/env python3
"""Atualiza data/indice.json e data/destaques.json automaticamente.

Uso (dentro da pasta origamind):   python3 atualizar.py

- indice.json   <- todos os .json de data/origamis/ (qualquer subpasta)
- destaques.json <- fotos novas em img/origamis/home/ entram no carrossel da home
Também avisa sobre JSON inválido, campos faltando e imagens que não existem.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
ORI = RAIZ / "data" / "origamis"
HOME = RAIZ / "img" / "origamis" / "home"
EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif"}
CAMPOS = ("nome", "legenda", "imagens", "material", "categorias")

erros = 0
indice = []
for p in sorted(ORI.rglob("*.json")):
    rel = p.relative_to(ORI).as_posix()
    try:
        d = json.loads(p.read_text(encoding="utf-8"))
    except Exception as e:
        print(f"ERRO   {rel}: JSON inválido ({e})")
        erros += 1
        continue
    for c in CAMPOS:
        if c not in d:
            print(f"AVISO  {rel}: falta o campo \"{c}\"")
    for img in d.get("imagens", []):
        if not (RAIZ / img).exists():
            print(f"AVISO  {rel}: imagem não encontrada -> {img}")
    pasta = Path(rel).parent.as_posix()
    cats = d.get("categorias") or []
    if cats and pasta != "." and pasta != cats[0]:
        print(f"DICA   {rel}: 1ª categoria é \"{cats[0]}\", mas o arquivo está em \"{pasta}/\"")
    indice.append(rel)

(RAIZ / "data" / "indice.json").write_text(
    json.dumps(indice, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"indice.json: {len(indice)} origamis")

# destaques
arq = RAIZ / "data" / "destaques.json"
atual = json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else []
fotos = sorted(f.relative_to(RAIZ).as_posix() for f in HOME.glob("*") if f.suffix.lower() in EXT)
mantidos = [d for d in atual if d.get("img") in fotos]
for d in atual:
    if d.get("img") not in fotos:
        print(f"AVISO  destaque removido (foto não existe mais): {d.get('img')}")
ja = {d["img"] for d in mantidos}
novos = [{"img": f, "titulo": "", "legenda": "", "link": ""} for f in fotos if f not in ja]
for n in novos:
    print(f"NOVO   destaque: {n['img']}  (edite data/destaques.json para pôr título/legenda/link)")
arq.write_text(json.dumps(mantidos + novos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"destaques.json: {len(mantidos) + len(novos)} fotos")
raise SystemExit(1 if erros else 0)
