# joins a draft: usage tools/draft_join.sh draft2 806 (seq1_v2 supplies frames from 806 to 1070; missing odd frames repeat the one before)
cd "$(dirname "$0")/.." || exit 1
../.venv/Scripts/python - "$1" "$2" <<'P'
import sys,os,shutil
from PIL import Image
d,a=sys.argv[1],int(sys.argv[2]);q=f'out/_{d}_seq';shutil.rmtree(q,ignore_errors=True);os.makedirs(q);last=None
for f in range(1760):
    if a<=f<=1070:
        c=f'out/_s5small/f{f:04d}.png'
        if not os.path.exists(c): os.makedirs('out/_s5small',exist_ok=True);Image.open(f'out/seq1_v2/f{f:04d}.png').convert('RGB').resize((540,960),Image.LANCZOS).save(c,compress_level=1)
        last=c
    elif os.path.exists(f'out/{d}/f{f:04d}.png'): last=f'out/{d}/f{f:04d}.png'
    os.link(last,f'{q}/f{f:04d}.png')
P
ffmpeg -y -v error -framerate 30 -i out/_$1_seq/f%04d.png -i ../song/cut.wav -i ../song/sfx/seq1_sfx.wav -filter_complex "[2:a]adelay=25400:all=1[s];[1:a][s]amix=inputs=2:normalize=0:duration=first[m]" -map 0:v -map "[m]" -c:v libx264 -crf 18 -preset fast -threads 4 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart out/$1.mp4; rm -rf out/_$1_seq
