#!/usr/bin/env python3
"""Valida o catálogo local de demonstração sem alterar os dados do servidor."""
import json
import os
import urllib.request

BASE = os.environ.get("BASE_URL", "http://localhost:8080").rstrip("/")
EXPECTED = {
    "Butterfly Paraguaia", "Zé do Caixão", "Nazaré", "Botox",
    "Credosvaldo", "Zeca Padoguinho", "Fiapo", "Pinga",
    "Vendida", "Batmiau", "Ximico e Ximiquinho", "Sol",
    "Chiquinha", "Viagra", "Banguela", "Piolho Negão",
}

def main():
    with urllib.request.urlopen(BASE + "/api/animais?size=50", timeout=20) as resp:
        pagina = json.load(resp)
    animals = pagina["content"]
    names = {animal["nome"] for animal in animals}
    assert pagina["totalElements"] == 16, f"Esperados 16 animais: {pagina['totalElements']}"
    assert names == EXPECTED, f"Nomes diferentes. Faltando: {EXPECTED - names}; extras: {names - EXPECTED}"
    for animal in animals:
        assert animal["status"] == "DISPONIVEL", f"Status divergente: {animal['nome']}"
        with urllib.request.urlopen(BASE + f"/api/animais/{animal['id']}/imagem", timeout=20) as resp:
            foto = resp.read()
            tipo = resp.headers.get("Content-Type", "")
            assert "image/webp" in tipo, f"Tipo de foto inválido: {animal['nome']}: {tipo}"
            assert len(foto) >= 12 and foto[:4] == b"RIFF" and foto[8:12] == b"WEBP", (
                f"Foto ausente ou inválida para {animal['nome']}"
            )
    print("PASS - catálogo online reproduzido: 16 nomes, 16 imagens WebP e 16 disponíveis")

if __name__ == "__main__":
    main()
