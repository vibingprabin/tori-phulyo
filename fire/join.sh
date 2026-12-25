# joins the film: join.sh <folder in out/> <name>   (1343 frames, 30 fps, sound = audio/mix.wav)
set -euo pipefail
cd "$(dirname "$0")"; d=$1; n=$2; miss=0
for f in $(seq 0 1342); do [ -f "$(printf 'out/%s/f%04d.jpg' "$d" "$f")" ] || { echo "missing frame $f"; miss=1; }; done; [ $miss = 0 ]
ffmpeg -y -v error -framerate 30 -i "out/$d/f%04d.jpg" -i audio/mix.wav -map 0:v -map 1:a -c:v libx264 -crf "${CRF:-17}" -preset "${PRESET:-medium}" -threads 4 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "out/_$n.mp4"
mv -f "out/_$n.mp4" "out/$n.mp4"; ffmpeg -hide_banner -i "out/$n.mp4" -map 0:v -c copy -f null - 2>&1 | grep -oE 'frame= *[0-9]+' | tail -1; ls -la "out/$n.mp4"
