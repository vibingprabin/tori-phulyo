# contact sheet: sheet.sh <name> <from> <to> <step> <cols> [n] [w]
cd "$(dirname "$0")"; w=${7:-216}; B=$(node -e "const[a,b,s]=process.argv.slice(1).map(Number);const r=[];for(let x=a;x<b-1e-9;x+=s)r.push(+x.toFixed(3));console.log(r.join())" $2 $3 $4)
node render.mjs out/$1 beats=$B sheet=$5 w=$w h=$((w*16/9)) n=${6:-10} | grep -v '^\[warn' 
