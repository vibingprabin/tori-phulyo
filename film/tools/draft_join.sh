# Joins a film: tools/draft_join.sh <folder in out/> <from> [540|1080] [output name]
# seq1_v2 supplies frames <from>-1070. Stops if a frame is missing or has the wrong size.
# GAPS=1 repeats the frame before a missing one (rough drafts only). CHECK=1 stops before encoding.
set -euo pipefail
cd "$(dirname "$0")/.."
d=$1; from=$2; W=${3:-540}; name=${4:-$d}; q=out/_${name}_seq; tmp=out/_${name}_tmp.mp4
trap 'rm -rf "$q" "$tmp"' EXIT
../.venv/Scripts/python - "$d" "$from" "$W" "$q" <<'P'
import sys,os,shutil,struct
from PIL import Image
d,a,W,q=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
if W not in(540,1080): sys.exit('size must be 540 or 1080')
shutil.rmtree(q,ignore_errors=True);os.makedirs(q);last=None;miss=[];bad=[]
for f in range(1760):
    n=f'f{f:04d}.png'
    if a<=f<=1070:
        c=f'out/seq1_v2/{n}'
        if W==540:
            s=f'out/_s5small/{n}'
            if not os.path.exists(s): os.makedirs('out/_s5small',exist_ok=True);Image.open(c).convert('RGB').resize((540,960),Image.LANCZOS).save(s,compress_level=1)
            c=s
    else: c=f'out/{d}/{n}'
    if os.path.exists(c):
        last=c
        with open(c,'rb') as h: wh=struct.unpack('>II',h.read(24)[16:])
        if wh!=(W,W*16//9): bad.append(f)
    else: miss.append(f)
    if last: os.link(last,f'{q}/{n}')
print(f'{1760-len(miss)} of 1760 frames, missing {miss[:12]}, wrong size {bad[:12]}')
if bad or(miss and(os.environ.get('GAPS')!='1' or miss[0]==0)): sys.exit('STOP: nothing joined')
P
[ "${CHECK:-}" = 1 ] && exit 0
ffmpeg -y -v error -framerate 30 -i "$q/f%04d.png" -i ../song/cut.wav -i ../song/sfx/seq1_sfx.wav -filter_complex "[2:a]adelay=25400:all=1[s];[1:a][s]amix=inputs=2:normalize=0:duration=first[m]" -map 0:v -map "[m]" -c:v libx264 -crf 18 -preset fast -threads 4 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart "$tmp"
n=$(ffmpeg -hide_banner -i "$tmp" -map 0:v -c copy -f null - 2>&1 | grep -oE 'frame= *[0-9]+' | tail -1 | tr -dc 0-9)
[ "$n" = 1760 ] || { echo "STOP: the file has $n frames, not 1760"; exit 1; }
mv -f "$tmp" "out/$name.mp4"; echo "out/$name.mp4, 1760 frames"
