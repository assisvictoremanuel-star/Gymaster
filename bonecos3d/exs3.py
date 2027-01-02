from exs2 import *
META=lambda e:.75
NG=lambda g:(0,-cos(g),sen(g)) # polegar da pegada martelo para o antebraço no ângulo g (0 = para baixo)
def mixv(a,b,k): return tuple(V(a)*(1-k)+V(b)*k)
QUAD=lambda c,q,i:quadrilR(c,q,i)['R']
def braco(modo,e,x=.05,lx=None,g0=10,g1=138,up=(0,.12)):
    g=mix(g0,g1,e); pol={'sup':FORA,'mart':NG(g),'pron':DENTRO}.get(modo) or mixv(NG(g),FORA,su(e,.1,.6)); return {'dirs':((LX+.02 if lx is None else lx,-mix(up[0],up[1],e),-1),(x(g) if callable(x) else x,-sen(g),-cos(g))),'polegar':pol}
def roscas(c,mt,modo,alt=False,corpo=None,lados='LR',**k):
    h=Halteres(mt,lados)
    def f(e):
        b={'L':braco(modo,e,**k),'R':braco(modo,1-e if alt else e,**k)}
        if lados=='L': b['R']=QUAD(c,V((0,0,ALT(c))),0)
        (corpo or (lambda b:empe(c,b)))(b); h.vai(c)
    return (f,META) if alt else f
SUBA,DESCA='Suba com o cotovelo parado, soltando o ar','Desça devagar, sem balançar'; TROCA='Suba um braço enquanto o outro desce','Troque de braço, sem balançar o corpo'
@ex('rosca-alternada',['Rosca alternada'],30,8,0,TROCA[1],TROCA[0],incha=.013)
def _(c,mt): return roscas(c,mt,'gira',True)
@ex('rosca-martelo-alternada',['Rosca martelo alternada'],30,8,0,TROCA[1],TROCA[0],incha=.012)
def _(c,mt): return roscas(c,mt,'mart',True)
@ex('rosca-martelo-cruzada',['Rosca martelo cruzada'],22,8,0,'Troque de braço, sem balançar o corpo','Leve o halter até o ombro contrário',incha=.012)
def _(c,mt): return roscas(c,mt,'mart',True,x=lambda g:.34-1.04*su(g,25,90) if g<90 else -.70*sen(g),g1=130,lx=.26 if F else .20)
@ex('rosca-inversa-halteres',['Rosca inversa com halteres'],30,8,0,DESCA,'Suba com as palmas para baixo',incha=.010)
def _(c,mt): return roscas(c,mt,'pron',g1=126,lx=LX+.05)
@ex('rosca-sentado',['Rosca sentado com halteres'],36,12,0,DESCA,SUBA,incha=.013)
def _(c,mt): q=V((0,0,.56)); banco(mt,q,84); return roscas(c,mt,'gira',corpo=lambda b:senta(c,q,b,incl=-5),lx=.28 if F else .20,x=.30 if F else .10)
@ex('rosca-inclinada-alternada',['Rosca inclinada alternada'],38,16,0,TROCA[1],TROCA[0],incha=.013)
def _(c,mt): q=V((0,0,.52)); banco(mt,q,55); return roscas(c,mt,'sup',True,lambda b:deita(c,q,55,b),x=.55 if F else .10,lx=.28 if F else .16,g0=4,g1=132,up=(0,.06))
@ex('rosca-martelo-inclinada',['Rosca martelo inclinada'],38,16,0,'Desça devagar até esticar os braços',SUBA,incha=.012)
def _(c,mt): q=V((0,0,.52)); banco(mt,q,55); return roscas(c,mt,'mart',False,lambda b:deita(c,q,55,b),x=.30 if F else .26,lx=.27 if F else .20,g0=4,g1=132,up=(0,.06))
@ex('rosca-zottman',['Rosca Zottman'],30,8,0,'Desça devagar com as palmas para baixo','Suba com as palmas para cima',incha=.012)
def _(c,mt):
    h=Halteres(mt); s_=lambda x:x*x*(3-2*x)
    def f(e): e%=1; u=s_(su(e,.02,.40)) if e<.5 else 1-s_(su(e,.54,.92)); k=s_(su(e,.40,.52)) if e<.75 else 1-s_(su(e,.90,1)); g=mix(30,132,u); a=V(FORA)*cos(180*k)+V(NG(g))*sen(180*k); empe(c,{'dirs':((LX+.13,-.12*u,-1),(.22-.14*u,-sen(g),-cos(g))),'polegar':tuple(a)}); h.vai(c)
    return f,META
EX['rosca-zottman']['ciclo']=5.2
LEVE=((.13,.04),)
@ex('rosca-aberta',['Rosca direta aberta'],32,8,0,DESCA,SUBA,incha=.013)
def _(c,mt): return roscar(c,mt,barra(mt,'reta',LEVE),.10,FORA,(20,136),(.38,0))
@ex('rosca-fechada',['Rosca direta fechada'],32,8,0,DESCA,SUBA,incha=.013)
def _(c,mt): return roscar(c,mt,barra(mt,'reta',LEVE),-.36,FORA,(24,136),(.05,0))
@ex('rosca-w-fechada',['Rosca barra W fechada'],32,8,0,DESCA,SUBA,incha=.013)
def _(c,mt): return roscar(c,mt,barra(mt,'w',LEVE),-.36,(.95,0,.30),(24,136),(.05,0))
@ex('rosca-inversa',['Rosca inversa'],32,8,0,DESCA,'Suba com as palmas para baixo',incha=.010)
def _(c,mt): return roscar(c,mt,barra(mt,'reta',LEVE),.04,DENTRO,(20,126),(.08,0))
@ex('rosca-arrastada',['Rosca arrastada'],48,8,0,'Desça devagar, com a barra rente ao corpo','Suba a barra rente ao corpo, cotovelos para trás',incha=.013)
def _(c,mt):
    b=barra(mt,'reta',LEVE); q=V((0,0,ALT(c))); S=ombros(c,q,2)
    def f(e): empe(c,{'pega':(.235,mix(-.185,-.205,e),mix(S.z-ALC(c)*.96,S.z-.30,e)),'polegar':FORA,'polo':(.25,1,-.2)},incl=2); b.location=meio(c)
    return f
@ex('rosca-corda',['Rosca martelo com corda'],62,10,0,'Desça devagar, com o cotovelo parado',SUBA,incha=.012)
def _(c,mt):
    T=Torre(mt,(0,-1.05),(0,1,0),zp=.16); P=Puxador(mt,'corda')
    def f(e): g=mix(26,132,e); b=braco('mart',e,x=mix(-.32,-.18,e),lx=.06,g0=26,g1=132); b['polegar']=(0,cos(g)*1,-sen(g)) if 0 else NG(g); empe(c,b); T.vai(P.vai(c,T.pol))
    return f
@ex('rosca-unilateral-polia',['Rosca unilateral na polia'],56,10,0,'Desça devagar, com o cotovelo parado',SUBA,incha=.013)
def _(c,mt):
    T=Torre(mt,(.24,-1.05),(0,1,0),zp=.16); P=Puxador(mt,'alca')
    def f(e): empe(c,{'L':braco('sup',e,x=.04,lx=.10,g0=24,g1=134),'R':QUAD(c,V((0,0,ALT(c))),0)}); T.vai(P.vai(c,T.pol,'L'))
    return f
@ex('rosca-polia-alta',['Rosca na polia alta','Rosca na polia alta dupla'],14,8,0,'Estique os braços devagar','Traga as mãos até perto da cabeça',incha=.013)
def _(c,mt):
    C=cabos(mt,(1.25,.10),(-1,0),1.72)
    def f(e): g=mix(6,128,e); empe(c,{'dirs':((1,-.10,.03),(cos(g),-.10,sen(g))),'polegar':(0,1,0),'clav':(-4,0)}); puxam(c,C)
    return f
@ex('rosca-concentrada-pe',['Rosca concentrada em pé'],40,12,0,'Desça devagar até esticar o braço','Suba apertando o bíceps, sem mover o braço',incha=.013)
def _(c,mt):
    q=quadril(c,14,24); h=Halteres(mt,'L')
    def f(e): g=mix(6,126,e); c.pose({'pelve':q,'incl':52,'pesc':-6,'cab':2,'braco':{'L':{'dirs':((.02,-.05,-1),(-.25*sen(g),-sen(g),-cos(g))),'polegar':FORA},'R':{'punho':(.20,-.155,.565),'polo':(1,.3,.2),'mao':((-.1,-.7,-.7),(-1,0,0)),'dedos':(20,25,5)}},'perna':pe(c,.24,polo=(.35,-1,0))}); h.vai(c)
    return f
@ex('rosca-deitado-polia',['Rosca deitado na polia'],50,18,0,'Desça devagar até quase esticar',SUBA,incha=.013)
def _(c,mt):
    q=V((0,.25,DEIT+.012)); T=Torre(mt,(0,-1.50),(0,1,0),zp=.20,h=1.9); P=Puxador(mt,'reta',.28)
    def f(e): g=mix(8,122,e); c.pose({'pelve':q,'incl':-90,'pesc':6,'cab':4,'braco':{'dirs':((.16,-1,.22),(.0,-cos(g),sen(g))),'polegar':FORA},'perna':{'torn':(.13,q.y-c.perna*.995,.09),'polo':(.05,0,1),'ponta':(.15,-.45,.9),'dorso':(0,.9,.45)}}); T.vai(P.vai(c,T.pol))
    return f
def aranha(c,mt): b=barra(mt,'reta',LEVE); return de_brucos(c,mt,50,lambda c:setattr(b,'location',meio(c)),0,0,0,0,z=.56,alto=.22,br=lambda e:{'dirs':((.04,-.03,-1),(-.02,-sen(mix(6,122,e)),-cos(mix(6,122,e)))),'polegar':FORA})
@ex('rosca-aranha',['Rosca aranha'],52,12,0,'Desça devagar até esticar os braços','Suba sem mexer o cotovelo, soltando o ar',incha=.013)
def _(c,mt): return aranha(c,mt)
# banco Scott; serve também para as máquinas de bíceps e tríceps
def scott(c,mt,vai,pol,x1=-.04,x2=-.06,a0=-38,a1=76,so=False,largo=.56,pe_=True):
    q=V((0,.02,.56)); z=q.z-(.1 if F else .085); caixa((0,.05,z-.0375),(.34,.34,.075),mt['estofo'],ch=.025); cil((0,.05,z-.07),(0,.05,.03),.035,mt['ferro']); i=14; S=ombros(c,q,i); u=V((0,-.72,-.69)).normalized(); nr=V((0,-.69,.72)); p=S+u*.20-nr*.085
    o=caixa((0,0,0),(largo,.34,.055),mt['estofo'],ch=.022); o.location=p; o.rotation_euler=(rad(43.8),0,0); cil(p-nr*.06+u*.06,(0,p.y-.12,.03),.035,mt['ferro']); cil((0,.2,.03),(0,-.75,.03),.035,mt['ferro']); [cil((-.24,y,.03),(.24,y,.03),.03,mt['ferro']) for y in (.2,-.75)]
    def f(e):
        a=mix(a0,a1,e); d2=V((x2,-cos(a),sen(a))); b={'dirs':((x1,u.y,u.z),d2),'polegar':pol(a) if callable(pol) else pol}
        if so: b={'L':b,'R':{'dirs':((.05,u.y,u.z),(-.75,-.35,.10)),'mao':((-1,-.25,-.15),(0,.3,1)),'dedos':(12,18,6)}}
        senta(c,q,b,incl=i,perna={'torn':(.24,-.38,c.calc),'polo':(.5,-1,1),'ponta':(.3,-1,0)},pesc=6); vai(c)
    return f
NA=lambda a:(0,sen(a),cos(a))
@ex('rosca-scott-unilateral',['Rosca Scott unilateral'],48,14,0,'Desça devagar até quase esticar','Suba sem tirar o braço do apoio',incha=.013)
def _(c,mt): return scott(c,mt,Halteres(mt,'L').vai,FORA,x1=.02,x2=.0,so=True)
@ex('rosca-scott-martelo',['Rosca Scott martelo'],48,14,0,'Desça devagar até quase esticar','Suba sem tirar o braço do apoio',incha=.012)
def _(c,mt): return scott(c,mt,Halteres(mt).vai,NA,x1=0,x2=-.02)
@ex('rosca-scott-polia',['Rosca Scott na polia'],62,14,0,'Desça devagar até quase esticar','Suba sem tirar o braço do apoio',incha=.013)
def _(c,mt): T=Torre(mt,(0,-1.45),(0,1,0),zp=.16,h=1.9); P=Puxador(mt,'reta',.26); return scott(c,mt,lambda c:T.vai(P.vai(c,T.pol)),FORA)
def maq_braco(c,mt):
    ps,_z=maquina(mt,-1.0); ho=movel(); cil((-.33,0,0),(.33,0,0),.016,mt['borracha2'],30,0,ho); lv=[vara(.02,mt['placaA']) for _ in 'LR']; ei=[movel() for _ in 'LR']; [cil((-.03,0,0),(.03,0,0),.05,mt['ferro'],40,.005,o) for o in ei]
    def v(c):
        m=meio(c); ho.location=m; E=(c.fim['EL']+c.fim['ER'])/2
        for g,l,o in zip((1,-1),lv,ei): o.location=(g*.34,E.y,E.z); estica(l,(g*.33,E.y,E.z),(g*.33,m.y,m.z))
    return v,ps
@ex('rosca-maquina',['Rosca na máquina','Rosca Scott na máquina'],44,14,0,'Volte devagar, sem soltar o peso','Dobre os cotovelos, soltando o ar',incha=.013)
def _(c,mt): v,ps=maq_braco(c,mt); f0=scott(c,mt,v,FORA,a0=-34,a1=80); return lambda e:(f0(e),setattr(ps,'location',(0,0,.28*e)))[0]
@ex('triceps-maquina',['Tríceps na máquina'],44,14,0,'Volte devagar, sem soltar o peso','Estique até o fim, soltando o ar',incha=.011)
def _(c,mt): v,ps=maq_braco(c,mt); f0=scott(c,mt,v,DENTRO,a0=78,a1=-40); return lambda e:(f0(e),setattr(ps,'location',(0,0,.28*e)))[0]
# ======== TRÍCEPS ========
EMPURRA='Empurre até esticar, soltando o ar'; VOLTA='Volte devagar, com o cotovelo parado'
def empurrar(c,mt,P,pol,x0,x1,g0=106,g1=18,lados='LR',xt=0,ajoelhado=False):
    T=Torre(mt,(xt,-.95),(0,1,0),zp=2.05,avanca=.28)
    def f(e):
        g=mix(g0,g1,e); b={'dirs':((.05,-.17,-1),(mix(x0,x1,e),-sen(g),-cos(g))),'polegar':pol(g) if callable(pol) else pol}
        if lados=='L': b={'L':b,'R':QUAD(c,V((0,.05,ALT(c,.985))),6)}
        empe(c,b,incl=6,f=.985,y=.05); T.vai(P.vai(c,T.pol) if lados!='L' else P.vai(c,T.pol,'L'))
    return f
@ex('triceps-inversa',['Tríceps na polia pegada inversa'],66,10,0,VOLTA,EMPURRA,incha=.011)
def _(c,mt): return empurrar(c,mt,Puxador(mt,'reta',.24),FORA,-.10,-.02,g1=24)
class BarraV:
    def __init__(s,mt): s.o=movel(); [(cil((g*.01,0,.05),(g*.165,0,-.025),.0145,mt['aco'],28,.004,s.o),cil((g*.06,0,.027),(g*.168,0,-.027),.0185,mt['borracha2'],24,.004,s.o)) for g in (-1,1)]
    def vai(s,c,pol): m=meio(c); s.o.location=m; return m+V((0,0,.05))+(V(pol)-m).normalized()*.02
@ex('triceps-barra-v',['Tríceps na polia barra V'],66,10,0,VOLTA,EMPURRA,incha=.011)
def _(c,mt): return empurrar(c,mt,BarraV(mt),(-.9,0,.44),-.36,-.34,g1=24)
@ex('triceps-unilateral',['Tríceps unilateral na polia'],60,10,0,VOLTA,EMPURRA,incha=.011)
def _(c,mt): return empurrar(c,mt,Puxador(mt,'alca'),DENTRO,-.02,.04,lados='L',xt=.24,g1=16)
def por_cima(c,mt,zp,y,th,incl,g0=158,x=-.16,h=2.25): # corda por trás da cabeça; th = ângulo do braço acima da horizontal
    T=Torre(mt,(0,y),(0,-1,0),zp=zp,h=h); P=Puxador(mt,'corda'); q=V((0,.02,ALT(c,.93)))
    def f(e): g=mix(th+118,th+4,e); c.pose({'pelve':q,'incl':incl,'pesc':-incl*.3,'cab':-incl*.2,'braco':{'dirs':((x,-cos(th),sen(th)),(mix(-.12,-.10,e),-cos(g),sen(g))),'polegar':(0,sen(g),cos(g)),'clav':(-12,0)},'perna':{'L':{'torn':(.10,-.30,c.calc)},'R':{'torn':(.13,.30,c.calc+.03),'ponta':(.15,-1,-.15)}}}); T.vai(P.vai(c,T.pol))
    return f
@ex('triceps-frances-corda',['Tríceps francês na corda'],62,10,0,'Volte devagar, com o cotovelo parado','Estique os braços para a frente, soltando o ar',incha=.011)
def _(c,mt): return por_cima(c,mt,1.95,1.10,40,34)
@ex('triceps-acima-polia',['Tríceps na corda acima da cabeça'],66,10,0,'Volte devagar, com o cotovelo parado','Estique os braços para cima, soltando o ar',incha=.011)
def _(c,mt): return por_cima(c,mt,.16,1.05,84,6,h=2.0)
@ex('triceps-testa-halteres',['Tríceps testa com halteres'],58,24,1,'Desça ao lado da cabeça, cotovelo parado','Estique os braços, soltando o ar',incha=.011)
def _(c,mt):
    q=V((0,0,PZF)); banco(mt,q,0); h=Halteres(mt,r=.052,l=.13)
    def f(e): a=mix(-24,84,e); deita(c,q,0,{'dirs':((.02,.12,1),(.02,cos(a),sen(a))),'polegar':(0,sen(a),-cos(a))}); h.vai(c)
    return f
@ex('triceps-deitado-polia',['Tríceps deitado na polia','Tríceps deitado na polia da remada'],58,20,1,'Volte até perto da testa, cotovelo parado','Estique os braços, soltando o ar',incha=.011)
def _(c,mt):
    q=V((0,-.15,PZF)); banco(mt,q,0); T=Torre(mt,(0,1.25),(0,-1,0),zp=.62,h=1.8); P=Puxador(mt,'corda')
    def f(e): a=mix(-20,98,e); deita(c,q,0,{'dirs':((-.05,.10,1),(mix(-.16,-.02,e),cos(a),sen(a))),'polegar':(0,sen(a),-cos(a))}); T.vai(P.vai(c,T.pol))
    return f
@ex('triceps-frances-unilateral',['Tríceps francês unilateral'],128,12,0,'Desça o halter atrás da cabeça','Estique o braço para cima, soltando o ar',incha=.011)
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,82,comp=.52); h=Halteres(mt,'L',r=.052,l=.13)
    def f(e): g=mix(126,6,e); senta(c,q,{'L':{'dirs':((.02,.03,1),(mix(-.20,.0,e),sen(g),cos(g))),'polegar':(0,cos(g),-sen(g)),'clav':(-14,0)},'R':NEUTRO()},incl=-6); h.vai(c)
    return f
@ex('triceps-coice-unilateral',['Tríceps coice unilateral inclinado'],66,12,0,VOLTA,'Estique o braço para trás, soltando o ar',incha=.011)
def _(c,mt):
    q=quadril(c,14,24); h=Halteres(mt,'L',r=.05,l=.125)
    def f(e): g=mix(-16,86,e); c.pose({'pelve':q,'incl':52,'pesc':-12,'cab':-14,'braco':{'L':{'dirs':((.08,.90,-.25),(.02,sen(g),-cos(g))),'polegar':(0,-cos(g),-sen(g))},'R':{'punho':(.20,-.155,.565),'polo':(1,.3,.2),'mao':((-.1,-.7,-.7),(-1,0,0)),'dedos':(20,25,5)}},'perna':pe(c,.24,polo=(.35,-1,0))}); h.vai(c)
    return f
@ex('tate-press',['Tate press'],30,32,1,'Desça as pontas dos halteres até o peito','Estique os braços, soltando o ar',incha=.011)
def _(c,mt):
    q=V((0,0,PZF)); banco(mt,q,0); h=Halteres(mt,r=.052,l=.13)
    def f(e): a=mix(196,96,e); deita(c,q,0,{'dirs':((mix(.60,.14,e),-.18,mix(.80,1,e)),(cos(a),-.05,sen(a))),'polegar':(-sen(a),0,cos(a))}); h.vai(c)
    return f
@ex('triceps-corpo',['Tríceps no peso do corpo'],62,12,1,'Desça a cabeça até abaixo das mãos','Estique os braços, com o corpo reto',incha=.011)
def _(c,mt):
    L=c.perna+c.torax; a1=math.asin(.98/L); Sy=.78-L*math.cos(a1); Sz=.20+.98; zb=.98; yb=Sy-math.sqrt((ALC(c)*.985)**2-(Sz-zb)**2); cil((-.6,yb,zb),(.6,yb,zb),.0155,mt['aco'],32); [(cil((g*.58,yb,0),(g*.58,yb,zb+.12),.03,mt['ferro']),cil((g*.58,yb-.35,.03),(g*.58,yb+.35,.03),.03,mt['ferro'])) for g in (-1,1)]
    def f(e): a=mix(38,math.degrees(a1)+1,e); t=V((.09,.78,.20)); p=t+V((0,-cos(a),sen(a)))*c.perna*.998; p.x=0; c.pose({'pelve':p,'incl':90-a,'pesc':mix(4,-6,e),'cab':mix(6,-6,e),'braco':{'pega':(.20,yb,zb),'polegar':DENTRO,'polo':(.25,-.8,-.9)},'perna':{'torn':tuple(t),'polo':(0,0,-1),'ponta':(0,-.30,-.95),'dorso':(0,-.95,.30)}})
    return f
@ex('triceps-ajoelhado',['Tríceps ajoelhado na polia'],60,14,0,'Volte devagar, sem tirar o cotovelo do banco','Estique os braços, soltando o ar',incha=.011)
def _(c,mt):
    q,pn=ajoelha(c); T=Torre(mt,(0,1.15),(0,-1,0),zp=1.75); P=Puxador(mt,'reta',.22); i=76; S=ombros(c,q,i); d1=V((-.02,-.96,-.22)).normalized(); E=S+d1*.28; zt=E.z-.05; yc=E.y-.03; caixa((0,yc,zt-.0375),(1.0,.30,.075),mt['estofo'],ch=.025); [(cil((g*.38,yc,zt-.07),(g*.38,yc,.03),.028,mt['ferro']),cil((g*.38,yc-.17,.03),(g*.38,yc+.17,.03),.026,mt['ferro'])) for g in (-1,1)]
    def f(e): g=mix(97,11,e); c.pose({'pelve':q,'incl':i,'pesc':0,'cab':6,'braco':{'dirs':(tuple(d1),(-.05,-cos(g),sen(g))),'polegar':DENTRO},'perna':pn}); T.vai(P.vai(c,T.pol))
    return f
# ======== OMBROS ========
@ex('crucifixo-inverso-maquina',['Crucifixo inverso'],138,18,0,'Volte devagar, sem soltar o peso','Abra os braços, juntando as escápulas')
def _(c,mt):
    q=V((0,0,.56)); z=q.z-(.1 if F else .085); caixa((0,.03,z-.0375),(.33,.36,.075),mt['estofo'],ch=.025); cil((0,.02,z-.07),(0,.02,.03),.035,mt['ferro']); caixa((0,-.215,.90),(.22,.07,.34),mt['estofo'],ch=.025); cil((0,-.24,.90),(0,-.62,.90),.028,mt['ferro']); ps,_z=maquina(mt,-.95); S=ombros(c,q,0); zt=S.z+.48; cil((0,-.62,0),(0,-.62,zt),.035,mt['ferro']); cil((0,-.62,zt),(0,S.y,zt),.03,mt['ferro']); cil((-.20,S.y,zt),(.20,S.y,zt),.03,mt['ferro']); lv=[vara(.02,mt['placaA']) for _ in 'LR']; d_=[vara(.018,mt['placaA']) for _ in 'LR']; h=[vara(.017,mt['borracha2']) for _ in 'LR']; cil((0,.02,.03),(0,-.9,.03),.03,mt['ferro'])
    def f(e):
        a=mix(4,84,e); senta(c,q,{'dirs':((sen(a),-cos(a),-.02),(sen(a-6),-cos(a-6),-.02)),'polegar':CIMA,'clav':(0,mix(-8,8,e))},incl=2); ps.location=(0,0,.25*e)
        for g,L,l,d,k in zip((1,-1),'LR',lv,d_,h): m=c.centro[L]; t=V((m.x,m.y,zt)); estica(l,(g*.20,S.y,zt),t); estica(d,t,m); estica(k,m-V((0,0,.065)),m+V((0,0,.065)))
    return f
@ex('crucifixo-inverso-polia',['Crucifixo inverso na polia'],160,14,0,'Volte devagar, cruzando os braços','Abra os braços para trás, soltando o ar')
def _(c,mt):
    C=[(Torre(mt,(g*1.05,-.62),(-g,.25,0),zp=1.55),Puxador(mt,'alca')) for g in (-1,1)]
    def f(e): a=mix(-16,84,e); empe(c,{'L':{'dirs':((sen(a),-cos(a),-.02),(sen(a-4),-cos(a-4),-.02)),'polegar':CIMA,'clav':(0,mix(-8,8,e))},'R':{'dirs':((sen(a),-cos(a),mix(-.16,-.02,e)),(sen(a-4),-cos(a-4),mix(-.16,-.02,e))),'polegar':CIMA,'clav':(0,mix(-8,8,e))}},incl=2); puxam(c,C)
    return f
@ex('arnold',['Desenvolvimento Arnold'],28,14,0,'Desça girando as palmas para você','Empurre para cima girando as palmas para a frente')
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,80); h=Halteres(mt); S=ombros(c,q,-9); zt=S.z+math.sqrt((ALC(c)*.985)**2-.01)
    def f(e): k=su(e,.05,.65)*180; G=V((mix(.15,.20,e)+.13*sen(e*180),mix(S.y-.25,S.y-.01,macio(e,.1,.85)),mix(S.z+.13,zt,e))); senta(c,q,{'pega':G,'polegar':(cos(k),sen(k),0),'polo':mixv((.10,-.35,-1),(.7,-.45,-.5),macio(e,0,.6)),'clav':(mix(0,-12,e),0)},incl=-9); h.vai(c)
    return f
@ex('desenvolvimento-smith',['Desenvolvimento no Smith'],30,14,0,'Desça até a altura do queixo','Empurre para cima, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,80); S=ombros(c,q,-12); yb=S.y-.165; b=smith(mt,yb)
    def f(e): senta(c,q,{'pega':(.35,yb,mix(S.z+.09,S.z+math.sqrt((ALC(c)*.985)**2-.165**2-.15**2),e)),'polegar':DENTRO,'polo':mixv((.16,-.24,-1),(.5,-.62,-.5),macio(e,0,.7)),'clav':(mix(0,-12,e),0)},incl=-12); b.location=meio(c)
    return f
def des_polia(c,mt,sentado):
    C=cabos(mt,(1.05,.14),(-1,0),.16); q=V((0,0,.56)) if sentado else V((0,0,ALT(c))); i=-6 if sentado else -2; S=ombros(c,q,i); sentado and banco(mt,q,82)
    def f(e): b={'pega':(mix(.38,.22,e),mix(S.y-.05,S.y-.02,e),mix(S.z+.08,S.z+ALC(c)*.985,e)),'polegar':DENTRO,'polo':(.9,-.35,-.6),'clav':(mix(0,-12,e),0)}; senta(c,q,b,incl=i) if sentado else empe(c,b,incl=i); puxam(c,C)
    return f
@ex('desenvolvimento-polia',['Desenvolvimento na polia'],24,12,0,'Desça até a altura das orelhas','Empurre para cima, soltando o ar')
def _(c,mt): return des_polia(c,mt,True)
@ex('desenvolvimento-pe-polia',['Desenvolvimento em pé entre as polias'],24,10,0,'Desça até a altura das orelhas','Empurre para cima, soltando o ar')
def _(c,mt): return des_polia(c,mt,False)
def des_halter(c,mt,modo):
    q=V((0,0,ALT(c))); i=-3; S=ombros(c,q,i); h=Halteres(mt,'L' if modo=='uni' else 'LR'); zt=S.z+math.sqrt((ALC(c)*.985)**2-.0001); b=lambda e:{'pega':(mix(.40,.20,e),mix(S.y-.05,S.y-.01,e),mix(S.z+.09,zt,e)),'polegar':DENTRO,'polo':(.9,-.35,-.5),'clav':(mix(0,-12,e),0)}
    def f(e): empe(c,{'L':b(e),'R':QUAD(c,q,i) if modo=='uni' else b(1-e)},incl=i); h.vai(c)
    return f if modo=='uni' else (f,META)
@ex('desenvolvimento-unilateral',['Desenvolvimento unilateral com halter'],28,10,0,'Desça até a altura da orelha','Empurre para cima, soltando o ar')
def _(c,mt): return des_halter(c,mt,'uni')
@ex('desenvolvimento-alternado',['Desenvolvimento alternado em pé'],28,10,0,'Troque de braço, sem inclinar o corpo','Suba um braço enquanto o outro desce')
def _(c,mt): return des_halter(c,mt,'alt')
class KettleAlto(Kettle): # bola apoiada atrás do punho
    def vai(s,c):
        for L,k in s.k.items():
            fo=(c.centro[L]-c.fim['E'+L]).normalized(); e=c.eixo[L]; costas=e.cross(fo)*(1 if L=='L' else -1); costas=costas if costas.dot(V((1 if L=='L' else -1,.6,0)))>0 else -costas; z=(costas*.82-fo*.57).normalized(); x=(e-z*e.dot(z)).normalized(); y=(-z).cross(x); k.rotation_mode='QUATERNION'; k.rotation_quaternion=Matrix((x,y,-z)).transposed().to_quaternion(); k.location=c.centro[L]
@ex('desenvolvimento-kettlebell',['Desenvolvimento com kettlebell sentado'],28,14,0,'Desça até a altura dos ombros','Empurre para cima, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,82); S=ombros(c,q,-7); h=KettleAlto(mt,'LR',.07)
    def f(e): senta(c,q,{'pega':(mix(.25,.22,e),mix(S.y-.12,S.y-.02,e),mix(S.z+.08,S.z+ALC(c)*.98,e)),'polegar':mixv((-.7,.7,0),DENTRO,e),'polo':mixv((.16,-.24,-1),(.6,-.55,-.5),macio(e,0,.7)),'clav':(mix(0,-12,e),0)},incl=-7); h.vai(c)
    return f
@ex('elevacao-frontal-polia',['Elevação frontal na polia'],46,10,0,'Desça devagar, controlando o cabo','Suba até a altura do ombro, soltando o ar')
def _(c,mt):
    T=Torre(mt,(.42,1.0),(0,-1,0),zp=.16); P=Puxador(mt,'alca')
    def f(e): a=mix(4,88,e); empe(c,{'L':{'dirs':((.16,-sen(a),-cos(a)),(.10,-sen(a),-cos(a))),'polegar':DENTRO,'clav':(mix(0,-5,e),0)},'R':QUAD(c,V((0,0,ALT(c))),2)},incl=2); T.vai(P.vai(c,T.pol,'L'))
    return f
@ex('elevacao-frontal-anilha',['Elevação frontal com anilha'],46,10,0,'Desça devagar, sem balançar','Suba até a altura dos olhos, soltando o ar')
def _(c,mt):
    o=movel(); disco(.0001,.125,.035,o,mt)
    def f(e): a=mix(16,98,e); d=V((0,-sen(a),-cos(a))); empe(c,{'dirs':((-.02,d.y,d.z),(-.22,d.y,d.z)),'mao':(tuple(d),(0,-cos(a),sen(a))),'dedos':(12,40,10),'clav':(mix(0,-5,e),0)},incl=2); m=(c.fim['WL']+c.fim['WR'])/2+d*.095; o.location=m; gira(o,d)
    return f
@ex('elevacao-frontal-inclinado',['Elevação frontal inclinado'],50,16,0,'Desça devagar até quase esticar para baixo','Suba até a altura dos ombros, soltando o ar')
def _(c,mt):
    q=V((0,0,.52)); banco(mt,q,58); h=Halteres(mt,r=.052,l=.13)
    def f(e): a=mix(2,92,e); deita(c,q,58,{'dirs':((.20,-sen(a),-cos(a)),(.14,-sen(a),-cos(a))),'polegar':DENTRO}); h.vai(c)
    return f
@ex('elevacao-lateral-unilateral',['Elevação lateral unilateral'],20,10,0,'Desça devagar, sem soltar o peso','Suba até a altura do ombro, soltando o ar')
def _(c,mt):
    h=Halteres(mt,'L',r=.052,l=.13)
    def f(e): a=mix(10,88,e); empe(c,{'L':{'dirs':((sen(a),-.20,-cos(a)),(sen(a-5),-.32,-cos(a-5))),'polegar':FRENTE,'clav':(mix(0,-5,e),0)},'R':QUAD(c,V((0,0,ALT(c))),2)},incl=2); h.vai(c)
    return f
@ex('scaption',['Scaption com halteres'],20,10,0,'Desça devagar, sem balançar','Suba em diagonal até a altura dos ombros')
def _(c,mt):
    h=Halteres(mt,r=.052,l=.13); ux,uy=.76,-.65
    def f(e): a=mix(12,88,e); d=(ux*sen(a),uy*sen(a),-cos(a)); empe(c,{'dirs':(d,(ux*sen(a-5),uy*sen(a-3),-cos(a-5))),'polegar':(ux*cos(a),uy*cos(a),sen(a)),'clav':(mix(0,-5,e),0)},incl=2); h.vai(c)
    return f
@ex('elevacao-lateral-frontal',['Elevação lateral com frontal'],26,12,0,'Desça pela frente, devagar','Suba pelos lados e leve à frente')
def _(c,mt):
    h=Halteres(mt,r=.052,l=.13); s_=lambda x:x*x*(3-2*x)
    def f(e):
        e%=1; a=mix(11,88,s_(su(e,0,.33))) if e<.66 else mix(88,11,s_(su(e,.64,1))); w=s_(su(e,.34,.60)) if e<.66 else 1-s_(su(e,.86,1)); az=mix(14,86,w); ux,uy=cos(az),-sen(az); empe(c,{'dirs':((ux*sen(a),uy*sen(a),-cos(a)),(ux*sen(a-4),uy*sen(a-4),-cos(a-4))),'polegar':(-sen(az)*1,-cos(az),0)},incl=2); h.vai(c)
    return f,META
EX['elevacao-lateral-frontal']['ciclo']=5
@ex('elevacao-lateral-sentado-polia',['Elevação lateral sentado na polia'],24,12,0,'Desça devagar, controlando o cabo','Abra os braços até a altura dos ombros')
def _(c,mt):
    C=[(Torre(mt,(g*1.05,.60),(-g,-.1,0),zp=.16,h=1.9),Puxador(mt,'alca')) for g in (-1,1)]; z=.56-(.1 if F else .085); caixa((0,.0,z-.0375),(.34,.36,.075),mt['estofo'],ch=.025); cil((0,0,z-.07),(0,0,.03),.035,mt['ferro']); cil((-.22,0,.03),(.22,0,.03),.03,mt['ferro']); cil((0,-.2,.03),(0,.2,.03),.03,mt['ferro'])
    def f(e): a=mix(16,86,e); senta(c,V((0,.0,.56)),{'dirs':((sen(a),.05,-cos(a)),(sen(a-4),-.06,-cos(a-4))),'polegar':FRENTE,'clav':(mix(0,-5,e),0)},incl=3); puxam(c,C)
    return f
@ex('crucifixo-inverso-unilateral',['Crucifixo inverso unilateral deitado'],40,20,0,'Desça devagar até o braço pender','Suba o braço para o lado, soltando o ar')
def _(c,mt):
    zt=.60; q=V((0,.12,zt+.133)); caixa((0,.10,zt-.0475),(.28,1.20,.075),mt['estofo'],ch=.025); caixa((0,.10,zt-.09),(.2,1.0,.03),mt['ferro'],ch=.006); [(cil((0,y,zt-.1),(0,y,.03),.03,mt['ferro']),cil((-.24,y,.03),(.24,y,.03),.026,mt['ferro'])) for y in (-.25,.5)]; cil((0,-.25,.03),(0,.5,.03),.026,mt['ferro']); h=Halteres(mt,'L',r=.052,l=.13)
    def f(e): a=mix(2,84,e); c.pose({'pelve':q,'incl':89,'pesc':-8,'cab':-8,'braco':{'L':{'dirs':((sen(a),-.06,-cos(a)),(sen(a-10),-.10,-cos(a-10))),'polegar':FRENTE},'R':{'dirs':((.10,-.12,-1),(-.10,-.10,-1)),'mao':((-.1,-.1,-1),(0,-1,0)),'dedos':(18,22,8)}},'perna':{'torn':(.10,q.y+c.perna*.97,zt+.06),'polo':(0,0,-1),'ponta':(0,.75,-.65),'dorso':(0,-.65,-.75)}}); h.vai(c)
    return f
@ex('remada-alta-polia',['Remada alta na polia'],40,10,0,'Desça devagar até esticar os braços','Puxe até o peito, com os cotovelos para cima')
def _(c,mt):
    T=Torre(mt,(0,-.90),(0,1,0),zp=.16); P=Puxador(mt,'reta',.25); q=V((0,0,ALT(c))); S=ombros(c,q,2)
    def f(e): empe(c,{'pega':(.17,mix(-.245,-.215,e),mix(S.z-ALC(c)*(.92 if F else .94),S.z-.10,e)),'polegar':DENTRO,'polo':(1,-.1,mix(.0,.45,e)),'clav':(mix(0,-8,e),0),'punhoG':0},incl=2); T.vai(P.vai(c,T.pol))
    return f
def rodar(c,mt,fora):
    q=V((0,0,ALT(c))); g_=-1 if fora else 1; ze=ombros(c,q,2).z-.30; T=Torre(mt,(g_*(1.0 if fora else 1.05),-.30),(-g_,0,0),zp=ze); P=Puxador(mt,'alca'); ab=(-52,52) if fora else (52,-52)
    def f(e): a=mix(*ab,e); empe(c,{'L':{'dirs':((.06 if not F else .10,-.02,-1),(sen(a),-cos(a),.0)),'polegar':CIMA},'R':QUAD(c,q,2)},incl=2); T.vai(P.vai(c,T.pol,'L'))
    return f
@ex('rotacao-externa-polia',['Rotação externa na polia'],14,14,0,'Volte devagar, cotovelo colado no corpo','Gire o antebraço para fora',incha=.006)
def _(c,mt): return rodar(c,mt,True)
@ex('rotacao-interna-polia',['Rotação interna na polia'],14,14,0,'Volte devagar, cotovelo colado no corpo','Gire o antebraço para dentro',incha=.006)
def _(c,mt): return rodar(c,mt,False)
@ex('rotacao-externa-halter',['Rotação externa com halter'],14,20,0,'Desça devagar, cotovelo junto do corpo','Gire o antebraço para cima',incha=.006)
def _(c,mt):
    # deitado de lado no banco, sobre o lado direito: cabeça para -x, a mão de baixo apoiada no chão
    h=Halteres(mt,'L',r=.045,l=.115); T=.46; caixa((.31,0,T-.0375),(1.16,.30,.075),mt['estofo'],ch=.025); caixa((.31,0,T-.0875),(1.04,.22,.03),mt['ferro'],ch=.006)
    for x in (-.12,.74): cil((x,0,T-.09),(x,0,.03),.028,mt['ferro']); cil((x,-.24,.03),(x,.24,.03),.026,mt['ferro'])
    nome={g.index:g.name for g in c.ob.vertex_groups}; d=np.array([bool(len(v.groups)) and nome[max(v.groups,key=lambda g:g.weight).group] in ('Pelvis','Spine_Lower','Spine_Upper','Thigh_R','Thigh_L') for v in c.ob.data.vertices]); zq=[T+.20]
    def f(e):
        a=mix(-38,62,e); q=V((0,0,zq[0])); S=getattr(c,'fim',{}).get('SR',V((-.45,0,T+.08)))
        lado(c,q,{'L':{'dirs':((1,0,.02),(0.0,-cos(a),sen(a))),'polegar':(-1,0,0)},'R':{'punho':(-S.x+.10,S.y-.17,MZ),'polo':(1,.5,.25),'mao':((.35,-1,-.12),(-1,-.35,0)),'dedos':(4,4,5)}},
            {'L':{'torn':(c.perna*.94,-.05,T+.175),'polo':(0,-1,.1),'ponta':(.2,-1,-.05),'dorso':(-1,-.1,.1)},'R':{'torn':(-c.perna*.94,-.02,T+.055),'polo':(0,-1,.1),'ponta':(-.2,-1,0),'dorso':(-1,-.1,.1)}}); h.vai(c)
    for _ in range(3): # quadril e cintura encostados no estofado
        f(.5); m=malha(c)[:len(d)]; k=d&(m[:,0]>-.27); zq[0]-=float(m[k,2].min())-(T-.008)
    return f
def lado(c,q,br,perna=None,**k): # de lado: cabeça para -x, frente para -y, ombro esquerdo para cima
    c.pose({'pelve':q,'base':Matrix.Rotation(rad(-82),3,'Y'),'braco':br,'perna':perna or {'L':{'torn':(c.perna*.86,-.16,q.z+.07),'polo':(0,-1,.1),'ponta':(.2,-1,-.05),'dorso':(-1,-.1,.1)},'R':{'torn':(-c.perna*.86,-.02,.055),'polo':(0,-1,.1),'ponta':(-.2,-1,0),'dorso':(-1,-.1,.1)}},**k})
@ex('encolhimento-polia',['Encolhimento na polia'],152,10,0,'Desça os ombros devagar','Suba os ombros até as orelhas',incha=.006)
def _(c,mt):
    T=Torre(mt,(0,-.95),(0,1,0),zp=.16); P=Puxador(mt,'reta',.28)
    def f(e): cl=mix(3,-15,e); empe(c,{'dirs':((.02,-.17,-1),(.02,-.29,-1)),'polegar':DENTRO,'clav':(cl,0)},incl=2); T.vai(P.vai(c,T.pol))
    return f
@ex('encolhimento-tras',['Encolhimento por trás'],152,12,0,'Desça os ombros devagar','Suba os ombros até as orelhas',incha=.006)
def _(c,mt):
    b=barra(mt)
    def f(e): cl=mix(3,-15,e); empe(c,{'dirs':((.12,.42,-1),(.05,.40,-1)),'polegar':DENTRO,'clav':(cl,0)},incl=4); b.location=meio(c)
    return f
@ex('encolhimento-maquina',['Encolhimento na máquina'],152,12,0,'Desça os ombros devagar','Suba os ombros até as orelhas',incha=.006)
def _(c,mt):
    pv=V((0,-1.0,.62)); lv=[vara(.024,mt['placaA']) for _ in 'LR']; ho=[vara(.018,mt['borracha2']) for _ in 'LR']; D_=[movel() for _ in 'LR']; [disco(.0001+g*.03,.19,.045,d,mt) for g,d in zip((1,-1),D_)]; cil((-.46,pv.y,pv.z),(.46,pv.y,pv.z),.03,mt['ferro']); [(cil((g*.46,pv.y,pv.z),(g*.46,pv.y,.03),.03,mt['ferro']),cil((g*.46,-1.25,.03),(g*.46,.35,.03),.03,mt['ferro'])) for g in (-1,1)]; cil((-.46,-1.25,.03),(.46,-1.25,.03),.03,mt['ferro'])
    def f(e):
        cl=mix(3,-15,e); empe(c,{'dirs':((LX+.03,-.02,-1),(LX,-.06,-1)),'polegar':FRENTE,'clav':(cl,0)},incl=2)
        for g,L,l,o,d in zip((1,-1),'LR',lv,ho,D_): k=c.centro[L]; estica(o,k+V((0,.065,0)),k-V((0,.10,0))); a=V((k.x,k.y-.10,k.z)); estica(l,(g*.42,pv.y,pv.z),a); m=V((g*.42,pv.y,pv.z)).lerp(a,.55); d.location=m+V((g*.05,0,0))
    return f
# ======== ANTEBRAÇO ========
def punho(c,mt,corpo,palma,vai,w0=-42,w1=48,d2=(0,-1,0),d1=(.04,-.12,-1)): # palma 'cima' ou 'baixo'
    pol=FORA if palma=='cima' else DENTRO; base=math.degrees(math.atan2(d2[2],-d2[1]))
    def f(e): w=mix(w0,w1,e)+base; corpo({'dirs':(d1,d2),'mao':((0,-cos(w),sen(w)),pol)}); vai(c)
    return f
def no_banco(c,mt): # ajoelhado, antebraços sobre o banco
    q,pn=ajoelha(c); i=34; S=ombros(c,q,i); la=(c.J['ForeArm_L']-c.J['UpperArm_L']).length; E=S+V((0,-.12,-1)).normalized()*la; zt=E.z-.048; yc=E.y-.105; caixa((0,yc,zt-.0375),(1.0,.27,.075),mt['estofo'],ch=.025); [(cil((g*.38,yc,zt-.07),(g*.38,yc,.03),.028,mt['ferro']),cil((g*.38,yc-.17,.03),(g*.38,yc+.17,.03),.026,mt['ferro'])) for g in (-1,1)]
    return lambda b:c.pose({'pelve':q,'incl':i,'pesc':4,'cab':6,'braco':b,'perna':pn})
LV=((.11,.035),)
@ex('rosca-punho',['Rosca punho'],44,18,0,'Desça devagar, só com os punhos','Suba só com os punhos',incha=.008)
def _(c,mt): return punho(c,mt,no_banco(c,mt),'cima',poe(barra(mt,'reta',LV)))
@ex('rosca-punho-inversa',['Rosca punho inversa','Extensão de punho com barra'],44,18,0,'Desça devagar, só com os punhos','Suba o dorso das mãos',incha=.008)
def _(c,mt): return punho(c,mt,no_banco(c,mt),'baixo',poe(barra(mt,'reta',LV)),-46,40)
@ex('rosca-punho-halteres',['Rosca punho com halteres'],44,18,0,'Desça devagar, só com os punhos','Suba só com os punhos',incha=.008)
def _(c,mt): return punho(c,mt,no_banco(c,mt),'cima',Halteres(mt,r=.045,l=.115).vai)
@ex('rosca-punho-polia',['Rosca punho na polia'],58,16,0,'Desça devagar, só com os punhos','Suba só com os punhos',incha=.008)
def _(c,mt): T=Torre(mt,(0,-1.35),(0,1,0),zp=.16,h=1.9); P=Puxador(mt,'reta',.28); return punho(c,mt,no_banco(c,mt),'cima',lambda c:T.vai(P.vai(c,T.pol)))
@ex('rosca-punho-sentado',['Rosca punho sentado com barra'],44,16,0,'Desça devagar, só com os punhos','Suba só com os punhos',incha=.008)
def _(c,mt):
    q=V((0,.10,.56)); z=q.z-(.1 if F else .085); caixa((0,.14,z-.0375),(.40,.40,.075),mt['estofo'],ch=.025); [cil((g*.15,.14,z-.07),(g*.15,.14,.03),.028,mt['ferro']) for g in (-1,1)]; cil((-.15,.14,.03),(-.15,.3,.03),.02,mt['ferro']); i=33
    return punho(c,mt,lambda b:senta(c,q,b,incl=i,pesc=4,cab=6,perna={'torn':(.20,q.y-.43,c.calc),'polo':(.2,-1,1),'ponta':(.25,-1,0)}),'cima',poe(barra(mt,'reta',LV)),d1=(-.02,.22,-1),d2=(.02,-1,.03))
@ex('rosca-punho-tras',['Rosca punho atrás do corpo'],140,12,0,'Desça devagar, soltando os punhos','Suba só com os punhos, apertando',incha=.008)
def _(c,mt):
    b=barra(mt,'reta',LV)
    def f(e): w=mix(-6,62,e); empe(c,{'dirs':((.16,.24,-1),(.0,.22,-1)),'mao':((0,sen(w+12),-cos(w+12)),DENTRO)},incl=3); b.location=meio(c)
    return f
@ex('rolo-punho',['Rolo de punho'],46,10,0,'Desenrole devagar, girando os punhos','Enrole a corda girando os punhos',incha=.008)
def _(c,mt):
    b=movel(); cil((-.27,0,0),(.27,0,0),.019,mt['borracha2'],32,.004,b); rl=movel(); cil((-.03,0,0),(.03,0,0),.027,mt['cabo'],32,0,rl); k=vara(.004,mt['cabo']); d=movel(); disco(.0001,.11,.04,d,mt)
    def f(e):
        def w(s): return -12+26*math.sin(e*math.pi*5+s)
        u=V((0,-1,-.10)); br=lambda s:{'dirs':((-.10,-1,-.14),(-.14,-1,-.06)),'mao':((0,-cos(w(s)),sen(w(s))),DENTRO)}; empe(c,{'L':br(0),'R':br(math.pi)},incl=-2); m=meio(c); b.location=m; rl.location=m; b.rotation_euler=(0,math.atan2(-(c.centro['L'].z-c.centro['R'].z),c.centro['L'].x-c.centro['R'].x),0); z=mix(.28,m.z-.22,e); d.location=(m.x,m.y,z); estica(k,m,(m.x,m.y,z+.10))
    return f,META
