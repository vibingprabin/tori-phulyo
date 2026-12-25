#!/bin/bash
# tri.sh <sheet name> <columns> scene=t,t,t ...   times in the song's seconds; each scene one row, rendered one after another by the lock
o=$1; c=$2; shift 2; i=0; L=""
for a in "$@"; do s=${a%%=*}; t=${a#*=}; B=$(node -e "import('./src/kit.js').catch(()=>{});const S=[[0,20.05],[44.472,89.84],[116.126,156.97],[166.32,183.8]];const n=o=>{let s=0;for(const[a,b]of S){if(o<b)return s+Math.max(0,o-a);s+=b-a;}return s;};console.log('$t'.split(',').map(x=>n(+x).toFixed(3)).join())" 2>/dev/null)
 (timeout 115 node render.mjs out/_$o$i only=$s beats=$B sheet=$c w=${W:-330} h=${H:-586} n=${N:-5} 2>&1 | tail -2 | grep -v sheet) & L="$L $i"; i=$((i+1)); done; wait
I=""; F=""; for k in $L; do I="$I -i out/_$o$k.jpg"; F="$F[$k]scale=2000:-2[s$k];"; done; V=""; for k in $L; do V="$V[s$k]"; done
if [ $i -gt 1 ]; then ffmpeg -v error -y $I -filter_complex "$F${V}vstack=$i" -q:v 3 out/$o.jpg; else ffmpeg -v error -y -i out/_${o}0.jpg -vf scale=2000:-2 -q:v 3 out/$o.jpg; fi
