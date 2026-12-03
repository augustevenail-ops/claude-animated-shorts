set -e
node anim.mjs "w=P03" anim/03 39 '{"ped":[0,2.5],"tilt":[0,4],"ease":"out"}'
node anim.mjs "w=P04" anim/04 42 '{"dolly":[0,1.2],"pan":[0,-2]}'
node anim.mjs "w=P05" anim/05 23 '{"end":[0,1],"ease":"in"}'
node anim.mjs "w=P06" anim/06 23 '{"end":[0,0.3],"ease":"linear"}'
node anim.mjs "w=P06c" anim/06c 40 '{"dolly":[0,0.5]}'
node anim.mjs "w=P07" anim/07 121 '{"end":[0,1]}'
node anim.mjs "w=P08" anim/08 84 '{"tilt":[32,0],"ease":"out","sea":0.3}'
echo ALLDONE
