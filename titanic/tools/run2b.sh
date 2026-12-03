set -e
node anim.mjs "w=P04&look=2" anim/04 42 '{"dolly":[0,1.2],"pan":[0,-2]}'
node anim.mjs "w=P06&look=2" anim/06 22 '{"end":[0,0.3],"ease":"linear"}'
node anim.mjs "w=P07g&look=2" anim/07g 29 '{"dolly":[0,0.8],"ped":[0,0.3]}'
node anim.mjs "w=P07s&look=2" anim/07s 35 '{"arc":[0,-8],"dolly":[0,0.4]}'
node anim.mjs "w=P08&look=2" anim/08 84 '{"tilt":[32,0],"ease":"out","sea":0.3}'
echo LANEB
