set -e
node anim.mjs "w=P01x&look=2" anim/01x 25 '{"dolly":[0,2],"roll":[0,-3],"sea":0.4}'
node anim.mjs "w=P03&look=2" anim/03 39 '{"end":[0,0.7]}'
node anim.mjs "w=P05&look=2" anim/05 23 '{"end":[0,1],"ease":"in"}'
node anim.mjs "w=P06c&look=2" anim/06c 41 '{"dolly":[0,0.5]}'
node anim.mjs "w=P07t&look=2" anim/07t 56 '{"dolly":[0,0.6]}'
echo LANEA
