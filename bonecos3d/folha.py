# junta os 24 quadros de um exercício em uma folha 6x4: folha.py male|female id saida.webp
import sys,os; from PIL import Image
g,id,sai=sys.argv[1:]; b=os.path.join(os.environ.get('B3D',os.path.expanduser('~/b3d')),'g_'+g,id+'_'); L=560; f=Image.new('RGB',(L*6,L*4))
for i in range(24): f.paste(Image.open(f'{b}{i:02d}.png').convert('RGB'),(i%6*L,i//6*L))
f.save(sai,quality=80,method=5)
