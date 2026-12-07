#!/usr/bin/env python3
"""Aviso diário das pendências no WhatsApp pessoal do Gabriel (timer na VPS, 7h de São Paulo).

Lê /api/pendencias e manda UMA notificação pelo ntfy (tópico do vigia). Desde 07/12/2026
nenhum alerta para o Gabriel sai pelo WhatsApp.
Sem nada para avisar, não manda. --teste só imprime o texto.

Chave: PENDENCIAS_KEY no ambiente (/root/pendencias/.env, chmod 600).
Chave da Evolution: AUTHENTICATION_API_KEY em /root/evolution.yaml.
"""
import json
import os
import re
import sys
import urllib.request
from pathlib import Path

SITE = os.environ.get("PENDENCIAS_SITE", "https://caicara.store")
EVOLUTION = "https://evolution.caicara.store"
INSTANCIA = "gabs"


def pedir(url, cabecalhos, corpo=None):
    dados = None if corpo is None else json.dumps(corpo).encode()
    pedido = urllib.request.Request(
        url, dados, {"Content-Type": "application/json", "User-Agent": "caicara-pendencias", **cabecalhos}
    )
    with urllib.request.urlopen(pedido, timeout=30) as resposta:
        return json.load(resposta)


def numero_da_instancia(evo):
    instancias = pedir(f"{EVOLUTION}/instance/fetchInstances?instanceName={INSTANCIA}", {"apikey": evo})
    dados = instancias[0]
    dados = dados.get("instance", dados)
    if (dados.get("connectionStatus") or dados.get("status")) != "open":
        sys.exit(f"instância {INSTANCIA} desconectada")
    return (dados.get("ownerJid") or dados["owner"]).split("@")[0]


def main():
    aviso = pedir(f"{SITE}/api/pendencias", {"x-chave": os.environ["PENDENCIAS_KEY"]})["aviso"]
    if not aviso:
        print("nada para avisar")
        return
    if "--teste" in sys.argv:
        print(aviso)
        return
    urllib.request.urlopen(urllib.request.Request(
        "https://ntfy.sh/caicara-vigia-15c91c6674", aviso.encode(),
        {"Title": "Pendencias do dia", "Tags": "clipboard"}), timeout=30)
    print("enviado")


if __name__ == "__main__":
    main()
