# pv.sh name query N "f1,f2,.." [move-json-extra]  -> chk/pv_name.jpg
n=$1; q=$2; N=$3; P=$4; X=${5:-}
rm -rf pv5/$n; node anim.mjs "$q&look=2" pv5/$n $N "{\"pick\":[$P]${X:+,$X}}" >/dev/null && python3 -c "
from PIL import Image; import glob
fs=sorted(glob.glob('pv5/$n/*.jpg')); ims=[Image.open(f).resize((360,640)) for f in fs]
S=Image.new('RGB',(360*len(ims),640)); [S.paste(m,(i*360,0)) for i,m in enumerate(ims)]; S.save('../chk/pv_$n.jpg')"
