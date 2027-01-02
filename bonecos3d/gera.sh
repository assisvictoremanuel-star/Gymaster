#!/bin/bash
# Gera os bonecos 3D de uma parte da fila: bash bonecos3d/gera.sh PARTE TOTAL   em novos/ (pula o que já está lá). Com IDS="a b c", gera só esses
cd "$(dirname "$0")/.."; export B3D="$HOME/b3d"; mkdir -p "$B3D" novos
if [ ! -x "$B3D/v/bin/python" ]; then command -v uv >/dev/null || pip install -q uv; uv venv -q --python 3.13 "$B3D/v" && uv pip install -q --python "$B3D/v/bin/python" bpy==5.3.1 pillow || exit 1; fi
if [ ! -d "$B3D/pac/ecorche-body/package" ]; then mkdir -p "$B3D/pac/ecorche-body"; (cd "$B3D/pac/ecorche-body" && npm pack --silent --ignore-scripts ecorche-body@0.3.2 && tar xzf ./*.tgz) || exit 1; fi
n=0; i=0
envia() { git add novos && git commit -qm "Bonecos 3D: lote da parte $1"; for t in 1 2 3 4 5 6; do git push -q -u origin "HEAD:refs/heads/corpo-${1%% *}" && break; sleep $((t*4)); done; }
for id in ${IDS:-$(cat bonecos3d/fila.txt)}; do
  i=$((i+1)); [ -n "$IDS" ] || [[ " $1 " == *" $(((i-1) % $2 + 1)) "* ]] || continue
  for g in male:homem female:mulher; do
    s="novos/$id-${g#*:}.webp"; [ -f "$s" ] && continue
    SEGUE=1 SEXO=${g%:*} T=$(nproc) "$B3D/v/bin/python" -I bonecos3d/faz.py "n_${g%:*}" 560 8 72 "$id" 2>&1 | grep "^ok\|^ERRO\|Error"
    "$B3D/v/bin/python" -I bonecos3d/folha.py "${g%:*}" "$id" "$s"
  done
  n=$((n+1)); [ $((n % 3)) = 0 ] && envia "$1"
done
envia "$1"; git status -sb | head -2; echo FIM
