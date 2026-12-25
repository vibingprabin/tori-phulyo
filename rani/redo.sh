#!/bin/bash
# redo.sh <folder> a-b a-b ...: render these 60-a-second frames again
cd "$(dirname "$0")"; d=$1; shift; for r in "$@"; do a=${r%-*}; b=${r#*-}; node -e 'const f=require("fs"),[d,a,b]=process.argv.slice(1);for(let i=+a;i<=+b;i++){const p=`out/${d}/f${String(i).padStart(4,"0")}.jpg`;if(f.existsSync(p))f.unlinkSync(p);}' $d $a $b; node render.mjs out/$d fps=60 from=$a to=$b w=${W:-360} h=${H:-640} n=${N:-6} chunk=300 | tail -1; done
