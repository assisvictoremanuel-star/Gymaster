# junta os 72 quadros de um exercício em uma folha 8x9: folha.py male|female id saida.webp
import sys,os; from PIL import Image
g,id,sai=sys.argv[1:]; b=os.path.join(os.environ.get('B3D',os.path.expanduser('~/b3d')),'n_'+g,id+'_'); L=560; f=Image.new('RGB',(L*8,L*9))
for i in range(72): f.paste(Image.open(f'{b}{i:02d}.png').convert('RGB'),(i%8*L,i//8*L))
f.save(sai,quality=62,method=5)
