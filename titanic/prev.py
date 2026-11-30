import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); im.resize((540,960)).save(sys.argv[2], quality=90)
