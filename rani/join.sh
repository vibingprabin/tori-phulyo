# join.sh <folder in out/> <from> <to> <name>: frames + the matching part of audio/cut2.wav
set -euo pipefail
cd "$(dirname "$0")"; d=$1; a=$2; b=$3; n=$4
node -e 'const f=require("fs"),[d,a,b]=process.argv.slice(1);for(let i=+a;i<=+b;i++)if(!f.existsSync(`out/${d}/f${String(i).padStart(4,"0")}.jpg`)){console.log("missing frame",i);process.exit(1);}' $d $a $b
R=${FPS:-30}; s=$(node -p "$a/$R"); l=$(node -p "($b-$a+1)/$R")
ffmpeg -y -v error -framerate $R -start_number $a -i "out/$d/f%04d.jpg" -ss $s -t $l -i audio/cut2.wav -frames:v $((b-a+1)) -map 0:v -map 1:a -c:v libx264 -crf "${CRF:-18}" -preset "${PRESET:-medium}" -threads 4 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart "out/_$n.mp4"
mv -f "out/_$n.mp4" "out/$n.mp4"; ls -la "out/$n.mp4"
