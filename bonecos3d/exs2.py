from exs import *
import exs
def tambem(id,*n): EX[id]['nomes']=EX[id]['nomes']+list(n)
tambem('pullover','Pullover com braços estendidos')
PZF=.503 if not F else .520
def arco(G0,G1,r,lado=1): # caminho em arco no plano y-z; devolve centro e função
    a,b=V((0,G0[1],G0[2])),V((0,G1[1],G1[2])); m=(a+b)/2; d=b-a; n=V((0,-d.z,d.y)).normalized()*lado; h=math.sqrt(max(0,r*r-(d.length/2)**2)); c_=m+n*h; A0=math.atan2(a.z-c_.z,a.y-c_.y); A1=math.atan2(b.z-c_.z,b.y-c_.y); D=(A1-A0+math.pi)%(2*math.pi)-math.pi
    return c_,lambda e:V((mix(G0[0],G1[0],e),c_.y+r*math.cos(A0+D*e),c_.z+r*math.sin(A0+D*e)))
class Lev: # braços de máquina do eixo até a mão
    def __init__(s,mt,centro,x,eixo='x'): s.c=centro; s.x=x; s.v=[vara(.021,mt['placaA']) for _ in 'LR']; s.h=[vara(.018,mt['borracha2']) for _ in 'LR']; s.j=[vara(.018,mt['placaA']) for _ in 'LR']; cil((-x,centro.y,centro.z),(x,centro.y,centro.z),.027,mt['ferro'])
    def vai(s,c,fora=.10):
        for g,L,v,h,j in zip((1,-1),'LR',s.v,s.h,s.j):
            k,e=c.centro[L],c.eixo[L]; e=e if e.x*g>0 else -e; a=k+e*fora; estica(h,k-e*.065,a); estica(v,(g*s.x,s.c.y,s.c.z),(a.x+.0,a.y,a.z)); estica(j,a,a+e*.012)
def quadrilR(c,q,i,L='R'): S=ombros(c,V(q),i); return {L:{'punho':(.19,S.y-.06,S.z-.42),'polo':(1,.6,0),'mao':((-.4,-.3,-1),(0,-1,0)),'dedos':(15,20,8),'clav':(0,0)}}
def ajoelha(c): lc=(c.J['Shin_L']-c.J['Thigh_L']).length; return V((0,.22,.055+lc*.97)),{'torn':(.12,.62,.055),'polo':(.05,-1,-.35),'ponta':(0,1,-.12),'dorso':(0,-.12,-1)}
def cabos(mt,pos,frente,zp,tipo='alca',**k): # duas torres espelhadas
    return [(Torre(mt,(g*pos[0],pos[1]),(g*frente[0],frente[1],0),zp=zp,**k),Puxador(mt,tipo)) for g in (1,-1)]
def puxam(c,TS):
    for L,(T,P) in zip('LR',TS): T.vai(P.vai(c,T.pol,L))
# ---- supinos ----
def decl(mt,q,th): # banco declinado com apoio das pernas
    enc,tr=V((0,cos(th),sen(th))),V((0,-sen(th),cos(th))); p=q+enc*.30-tr*(DOR+.0375); caixa(p,(.29,.98,.075),mt['estofo'],(th,0,0),.025); caixa(p-tr*.05,(.21,.9,.03),mt['ferro'],(th,0,0),.006)
    for k in (-.34,.36): a=p+enc*k-tr*.06; cil(a,(0,a.y,.03),.028,mt['ferro']); cil((-.24,a.y,.03),(.24,a.y,.03),.026,mt['ferro'])
    K=q+V((0,-.40,.06)); cil((-.2,K.y+.070,K.z-(.190 if F else .177)),(.2,K.y+.070,K.z-(.190 if F else .177)),.045,mt['estofo'],40,.01); cil((0,K.y+.070,K.z-(.190 if F else .177)),(0,p.y-.38,p.z-.02),.02,mt['ferro']); cil((-.2,K.y-.175,K.z-.33),(.2,K.y-.175,K.z-.33),.045,mt['estofo'],40,.01); cil((0,K.y+.070,K.z-(.190 if F else .177)),(0,K.y-.175,K.z-.33),.018,mt['ferro'])
    return {'torn':(.13,q.y-.455,q.z-.335),'polo':(.1,-.5,1),'ponta':(.15,-.9,-.45),'dorso':(0,-.45,.9)}
def prensa(c,mt,th,x0,x1,along,alt_,vai,pol=DENTRO,polo=(.62,-.72,-.55),yt=-.01,topo=.985,reto=None,so=None,outro=None):
    q=V((0,0,PZF if th>=0 else .60)); pn=None
    if th<0: pn=decl(mt,q,th)
    else: banco(mt,q,th)
    enc,tr=V((0,cos(th),sen(th))),V((0,-sen(th),cos(th))); pl=Matrix.Rotation(rad(th),3,'X')@V(polo)
    def D(G):
        b={'pega':G,'polegar':tuple(enc) if pol=='cab' else pol,'polo':tuple(pl),'clav':(2,0)}
        if so: b={so:b,**{k:v for k,v in outro(S if 'S' in dir() else None).items()}} if 0 else {so:b,**OUT}
        deita(c,q,th,b,pn)
    OUT={}
    if so: Sx=q+enc*c.torax; OUT={'R':{'punho':(.10,(q+enc*.16).y,(q+tr*.16).z+.03),'polo':(1,0,-.2),'mao':((-1,-.3,-.1),(0,.3,1)),'dedos':(10,15,5)}}
    D((x1,.45,1.0)); S=c.fim['SL'].copy(); top=V((x1,S.y+yt,S.z+math.sqrt((ALC(c)*topo)**2-(x1-S.x)**2))); bot=q+enc*(along*c.torax/.454)+tr*(alt_+(.008 if F else 0)); bot.x=x0
    if reto is not None: bot.y=top.y=reto
    def f(e): D(V((mix(x0,x1,e),mix(bot.y,top.y,e**1.25),mix(bot.z,top.z,e)))); vai(c)
    return f,MIOLO
poe=lambda b:lambda c:setattr(b,'location',meio(c))
@ex('supino-declinado',['Supino declinado','Supino declinado pegada aberta'],35,24,1,'Desça até a parte de baixo do peito','Empurre para cima, soltando o ar')
def _(c,mt): suporte(mt,.56,.72,.80); return prensa(c,mt,-15,.40,.40,.24,.186,poe(barra(mt)))
@ex('supino-aberto',['Supino reto pegada aberta'],32,34,1,'Desça até o peito, com a pegada aberta','Empurre para cima, soltando o ar')
def _(c,mt): suporte(mt,.64,.72,.95); return prensa(c,mt,0,.50,.50,.29,.186,poe(barra(mt)),polo=(.8,-.5,-.55))
@ex('supino-neutro',['Supino com halteres pegada neutra'],32,34,1,'Desça com o cotovelo perto do corpo','Empurre para cima, soltando o ar')
def _(c,mt): return prensa(c,mt,0,.30,.22,.27,.155,Halteres(mt).vai,'cab',(.35,-1,-.6))
@ex('supino-inclinado-neutro',['Supino inclinado pegada neutra','Supino inclinado martelo'],35,28,1,'Desça com o cotovelo perto do corpo','Empurre para cima, soltando o ar')
def _(c,mt): return prensa(c,mt,32,.30,.22,.33,.155,Halteres(mt).vai,'cab',(.35,-1,-.6))
@ex('supino-fechado-halteres',['Supino fechado com halteres'],32,34,1,'Desça os halteres juntos até o peito','Empurre sem separar os halteres',incha=.011)
def _(c,mt): return prensa(c,mt,0,.082,.082,.26,.235,Halteres(mt,r=.055,l=.135).vai,'cab',(.45,-1,-.5))
@ex('supino-declinado-halteres',['Supino declinado com halteres'],35,26,1,'Desça ao lado da parte baixa do peito','Empurre para cima, soltando o ar')
def _(c,mt): return prensa(c,mt,-15,.43,.21,.26,.155,Halteres(mt).vai)
@ex('supino-unilateral',['Supino unilateral com halter'],32,34,1,'Desça devagar até a linha do peito','Empurre para cima, depois troque de braço')
def _(c,mt): return prensa(c,mt,0,.42,.24,.30,.155,Halteres(mt,'L').vai,so='L')
@ex('supino-w-fechado',['Supino fechado com barra W'],32,34,1,'Desça com o cotovelo junto do corpo','Empurre até esticar, soltando o ar',incha=.011)
def _(c,mt): return prensa(c,mt,0,.13,.13,.25,.20,poe(barra(mt,'w',((.13,.04),))),polo=(.3,-1,-.5))
@ex('supino-chao',['Supino no chão'],32,30,1,'Desça até os braços tocarem o chão','Empurre para cima, soltando o ar',incha=.011)
def _(c,mt):
    b=barra(mt); q=V((0,0,DEIT+.012)); pn={'torn':(.17,-.50,c.calc),'polo':(.1,-.4,1),'ponta':(.15,-1,0)}
    def f(e): S=ombros(c,q,-90); x=.30; zt=S.z+math.sqrt((ALC(c)*.985)**2-(x-.209)**2); deita(c,q,0,{'pega':(x,mix(S.y-.13,S.y-.01,e),mix(.37,zt,e)),'polegar':DENTRO,'polo':(.5,-.8,-.5)},pn); b.location=meio(c)
    return f,MIOLO
def no_smith(c,mt,th,x,along,alt_,**k):
    S_=V((0,0,PZF if th>=0 else .60))+V((0,cos(th),sen(th)))*(c.torax*.84 if th>=0 else c.torax*.70); return prensa(c,mt,th,x,x,along,alt_,poe(smith(mt,S_.y)),reto=S_.y,**k)
@ex('supino-smith',['Supino no Smith'],32,26,1,'Desça controlando até o peito','Empurre para cima, soltando o ar')
def _(c,mt): return no_smith(c,mt,0,.40,.34,.196)
@ex('supino-inclinado-smith',['Supino inclinado no Smith'],35,24,1,'Desça até a parte de cima do peito','Empurre para cima, soltando o ar')
def _(c,mt): return no_smith(c,mt,32,.40,.40,.190)
@ex('supino-declinado-smith',['Supino declinado no Smith'],35,24,1,'Desça até a parte de baixo do peito','Empurre para cima, soltando o ar')
def _(c,mt): return no_smith(c,mt,-15,.37,.30,.196)
@ex('supino-fechado-smith',['Supino fechado no Smith'],32,26,1,'Desça com o cotovelo junto do corpo','Empurre até esticar, soltando o ar',incha=.011)
def _(c,mt): return no_smith(c,mt,0,.21,.34,.196,polo=(.25,-1,-.5))
@ex('crucifixo-declinado',['Crucifixo declinado'],32,28,1,'Abra devagar, com o cotovelo um pouco dobrado','Feche como num abraço, soltando o ar')
def _(c,mt): return voar2(c,mt,-15)
@ex('crucifixo-unilateral',['Crucifixo unilateral com halter'],30,36,1,'Abra devagar até sentir o peito esticar','Feche, soltando o ar. Depois troque de braço')
def _(c,mt): return voar2(c,mt,0,'L')
def voar2(c,mt,th,so=None,cab=None):
    q=V((0,0,PZF if th>=0 else .60)); pn=decl(mt,q,th) if th<0 else None; th<0 or banco(mt,q,th); enc=V((0,cos(th),sen(th))); tr=V((0,-sen(th),cos(th))); R=Matrix.Rotation(rad(th),3,'X'); h=None if cab else Halteres(mt,so or 'LR')
    o={'R':{'punho':(.10,(q+enc*.16).y,(q+tr*.16).z+.03),'polo':(1,0,-.2),'mao':((-1,-.3,-.1),(0,.3,1)),'dedos':(10,15,5)}} if so else {}
    def f(e):
        a=mix(-4,80,e); d=R@V((cos(a),-.10,sen(a))); b_=mix(28,104 if cab else 92,e); d2=R@V((cos(b_),-.06,sen(b_))); b={'dirs':(d,d2),'polegar':tuple(enc)}; deita(c,q,th,{so:b,**o} if so else b,pn); puxam(c,cab) if cab else h.vai(c)
    return f
@ex('crucifixo-polia-banco',['Crucifixo na polia no banco'],20,30,0,'Abra devagar, com o cotovelo um pouco dobrado','Feche como num abraço, soltando o ar')
def _(c,mt): return voar2(c,mt,0,None,cabos(mt,(1.25,.34),(-1,0),.16,h=1.9))
@ex('crucifixo-inclinado-polia',['Crucifixo inclinado na polia'],20,26,0,'Abra devagar, com o cotovelo um pouco dobrado','Junte as mãos acima do peito, soltando o ar')
def _(c,mt): return voar2(c,mt,32,None,cabos(mt,(1.25,.30),(-1,0),.16,h=1.9))
@ex('supino-inclinado-polia',['Supino inclinado na polia'],20,26,0,'Volte devagar até a linha do peito','Empurre para cima aproximando as mãos')
def _(c,mt): C=cabos(mt,(1.15,.34),(-1,0),.16,h=1.9); return prensa(c,mt,32,.40,.12,.36,.165,lambda c:puxam(c,C))[0]
@ex('supino-polia',['Supino na polia'],24,14,0,'Volte devagar até a linha do peito','Empurre para a frente, soltando o ar')
def _(c,mt):
    C=cabos(mt,(.62,.95),(-.0,-1),1.30); q=V((0,.05,ALT(c,.95))); i=10
    def f(e): S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'cab':-6,'braco':{'pega':(mix(.40,.13,e),mix(S.y-.10,S.y-math.sqrt((ALC(c)*.97)**2-.1**2),e),S.z-mix(.13,.07,e)),'polegar':DENTRO,'polo':(.9,.5,-.3)},'perna':{'L':{'torn':(.10,-.20,c.calc)},'R':{'torn':(.13,.28,c.calc+.03),'ponta':(.15,-1,-.15)}}}); puxam(c,C)
    return f
@ex('crossover-baixo',['Crossover polia baixa'],20,12,0,'Desça devagar, com o cotovelo um pouco dobrado','Suba as mãos até a altura do peito, juntando')
def _(c,mt):
    C=cabos(mt,(1.05,.34),(-1,-.25),.18); q=V((0,.05,ALT(c,.95)))
    def f(e): d1=V((mix(.72,.22,e),mix(.10,-.92,e),mix(-.75,-.12,e))); d2=V((mix(.50,-.62,e),mix(-.25,-.75,e),mix(-.75,.22,e))); c.pose({'pelve':q,'incl':6,'cab':-4,'braco':{'dirs':(d1,d2),'polegar':(.25,mix(-.8,-.1,e),mix(.3,1,e))},'perna':{'L':{'torn':(.10,-.20,c.calc)},'R':{'torn':(.13,.28,c.calc+.03),'ponta':(.15,-1,-.15)}}}); puxam(c,C)
    return f
@ex('crossover-unilateral',['Crossover unilateral'],18,12,0,'Abra devagar, com o cotovelo um pouco dobrado','Traga a mão à frente do corpo, soltando o ar')
def _(c,mt):
    T=Torre(mt,(1.05,.30),(-1,-.25,0),zp=1.75); P=Puxador(mt,'alca')
    def f(e): d1=V((mix(.98,.20,e),mix(.0,-.80,e),mix(.02,-.42,e))); d2=V((mix(.90,-.70,e),mix(-.35,-.72,e),mix(.10,-.35,e))); q=V((0,0,ALT(c))); empe(c,{'L':{'dirs':(d1,d2),'polegar':(.2,-.5,.7)},**quadrilR(c,q,4)},incl=4); T.vai(P.vai(c,T.pol,'L'))
    return f
# ---- máquinas de empurrar ----
def maq_empurra(c,mt,th,G0,G1,r,lado,pol,polo,incl=None,fora=.10):
    q=V((0,0,.56)); banco(mt,q,th,comp=.80,pe=False); ps,_z=maquina(mt,.42 if th>70 else .62); ce,p=arco(G0,G1,r,lado); lv=Lev(mt,ce,.46); yb=.56 if th>70 else .76
    for g in (-1,1): cil((g*.46,ce.y,ce.z),(g*.46,ce.y,.03),.028,mt['ferro']) if ce.z<1.2 else (cil((g*.22,yb,1.5),(g*.22,yb,ce.z),.026,mt['ferro']),cil((g*.22,yb,ce.z),(g*.22,ce.y,ce.z),.026,mt['ferro']))
    def f(e): senta(c,q,{'pega':p(e),'polegar':pol,'polo':polo},incl=-(90-th) if incl is None else incl); lv.vai(c,fora); ps.location=(0,0,mix(0,.27,e))
    return f
@ex('supino-inclinado-maquina',['Supino inclinado na máquina'],48,16,0,'Volte devagar até sentir o peito esticar','Empurre para cima e para a frente')
def _(c,mt): q=V((0,0,.56)); S=ombros(c,q,-35); return maq_empurra(c,mt,55,(.36,S.y-.17,S.z+.03),(.30,S.y-.36,S.z+.43),1.0,-1,DENTRO,(.85,.1,-.7),incha) if 0 else maq_empurra(c,mt,55,(.36,S.y-.17,S.z+.03),(.30,S.y-.36,S.z+.43),1.0,-1,DENTRO,(.85,.1,-.7))
@ex('supino-declinado-maquina',['Supino declinado na máquina'],48,16,0,'Volte devagar, sem soltar o peso','Empurre para a frente e para baixo')
def _(c,mt): q=V((0,0,.56)); S=ombros(c,q,-8); return maq_empurra(c,mt,82,(.36,S.y-.17,S.z-.14),(.30,S.y-(.47 if F else .50),S.z-.29),.95,-1,DENTRO,(.85,.5,-.2))
@ex('desenvolvimento-maquina',['Desenvolvimento na máquina','Desenvolvimento na máquina articulada'],36,14,0,'Desça devagar, sem encostar as placas','Empurre para cima, soltando o ar')
def _(c,mt): q=V((0,0,.56)); S=ombros(c,q,-8); return maq_empurra(c,mt,82,(.36,S.y-.10,S.z+.08),(.28,S.y-.03,S.z+(.57 if F else .585)),1.15,1 if 0 else -1,DENTRO,(.9,-.3,-.6))
@ex('paralelas-maquina',['Paralelas na máquina'],44,14,0,'Suba devagar até 90 graus no cotovelo','Empurre para baixo até esticar',incha=.011)
def _(c,mt): q=V((0,0,.56)); S=ombros(c,q,-4); return maq_empurra(c,mt,84,(.30,S.y-.10,S.z-.24),(.29,S.y-.12,S.z-.575),.80,1 if 0 else -1,FRENTE,(.4,1,.2),fora=.12) if 0 else maq_empurra(c,mt,84,(.30,S.y-.10,S.z-.24),(.29,S.y-.12,S.z-(.535 if F else .575)),.80,1,(.9,-.45,0) if 0 else FORA,(.4,1,.2),fora=.14)
# ---- flexões ----
def flex(c,mt,zm,zp,x,polo,mao=(0,-1,-.12),ap=0):
    L=c.perna+c.torax; topo=zm+min(.60 if x<.40 else .565,topo_mao(c,x,.05)); a1=math.asin((topo-zp-.20)/L); Y=.78-math.cos(a1)*L-.03
    if ap: apoio(mt,Y-.01,zm)
    def f(e):
        t=V((.09,.78,zp+.20)); zo=mix(zm+.235,topo,e); a=math.asin((zo-t.z)/L); p=t+V((0,-math.cos(a),math.sin(a)))*c.perna*.998; p.x=0; S=ombros(c,p,90-math.degrees(a)); c.pose({'pelve':p,'incl':90-math.degrees(a),'pesc':-12,'cab':-14,'braco':{'punho':(x,Y+.05,zm+MZ),'polo':polo,'mao':(mao,(-1,0,0)),'dedos':(4,4,5)},'perna':{'torn':tuple(t),'polo':(0,0,-1),'ponta':(0,-.30,-.95),'dorso':(0,-.95,.30)}})
    return f,MIOLO
def apoio(mt,y,z,l=1.1): caixa((0,y,z-.0375),(l,.34,.075),mt['estofo'],ch=.025); [(cil((g*l*.38,y,z-.07),(g*l*.38,y,.03),.028,mt['ferro']),cil((g*l*.38,y-.17,.03),(g*l*.38,y+.17,.03),.026,mt['ferro'])) for g in (-1,1)]
@ex('flexao-aberta',['Flexão aberta'],50,18,1,'Desça com o corpo reto, mãos bem abertas','Empurre o chão, soltando o ar')
def _(c,mt): return flex(c,mt,0,0,.46,(1,.5,.1),(.25,-1,-.12))
@ex('flexao-fechada',['Flexão fechada'],58,16,1,'Desça com o cotovelo junto do corpo','Empurre até esticar, soltando o ar',incha=.011)
def _(c,mt): return flex(c,mt,0,0,.17,(.35,1,.1))
@ex('flexao-inclinada',['Flexão inclinada','Flexão inclinada pegada aberta'],62,14,1,'Desça o peito até o banco','Empurre o banco, soltando o ar')
def _(c,mt): return flex(c,mt,.445,0,.36,(.8,.75,.1),ap=1)
@ex('flexao-inclinada-fechada',['Flexão com pegada fechada inclinada'],62,14,1,'Desça o peito às mãos, cotovelo junto do corpo','Empurre até esticar, soltando o ar',incha=.011)
def _(c,mt): return flex(c,mt,.445,0,.15,(.35,1,.1),ap=1)
@ex('flexao-declinada',['Flexão declinada','Flexão com pés elevados'],62,14,1,'Desça o peito perto do chão','Empurre o chão, soltando o ar')
def _(c,mt): apoio(mt,.80,.445); return flex(c,mt,0,.41 if F else .428,.34,(.8,.75,.1))
@ex('svend',['Svend press'],36,10,0,'Recolha até o peito, sem soltar o aperto','Estique os braços apertando as anilhas')
def _(c,mt):
    a=movel(); disco(.0001,.11,.035,a,mt); q=V((0,0,ALT(c)))
    def f(e): S=ombros(c,q,2); empe(c,{'punho':(.058,mix(S.y-.24,S.y-.47,e)+.06,S.z-.10),'polo':(1,.1,-.5),'mao':((-.03,-1,.10),(0,.1,1)),'dedos':(4,6,5)},incl=2); m=meio(c); a.location=m
    return f
# ======== COSTAS ========
@ex('puxada-nuca',['Puxada aberta atrás da nuca'],142,14,0,'Suba devagar até esticar os braços','Desça a barra atrás da cabeça, sem forçar')
def _(c,mt):
    q=V((0,0,.515)); T=alta(mt); P=Puxador(mt,'reta',.60); S0=ombros(c,q,0)
    def f(e): i=mix(0,9,e); S=ombros(c,q,i); g=V((mix(.50,.46,e),mix(S0.y-.0,S.y+(.128 if F else .11),macio(e,0,.55)),mix(S0.z+(.50 if F else .525),S0.z+.10,e))); senta(c,q,{'pega':g,'polegar':DENTRO,'polo':(.9,.1,-1),'clav':(mix(-14,0,e),0)},incl=i,pesc=mix(0,12,e),cab=mix(0,8,e),perna={'torn':(.16,-.36,c.calc),'polo':(.2,-1,1),'ponta':(.25,-1,0)}); T.vai(P.vai(c,T.pol))
    return f
@ex('puxada-unilateral',['Puxada unilateral'],142,14,0,'Suba devagar até esticar o braço','Puxe o cotovelo até o quadril, soltando o ar')
def _(c,mt):
    q=V((0,0,.515)); T=alta(mt); P=Puxador(mt,'alca'); S=ombros(c,q,0)
    def f(e): i=mix(-3,-8,e); senta(c,q,{'L':{'pega':(mix(.15,.27,e),mix(-.16,-.12,e),mix(S.z+.56,S.z-.03,e)),'polegar':(mix(-.6,-.3,e),mix(.6,-1,e) if 0 else .8,0),'polo':(.6,-.2,-1),'clav':(mix(-16,2,e),0)},'R':{'punho':(.17,-.27,.655),'polo':(1,.5,0),'mao':((0,-1,-.3),(-1,0,0)),'dedos':(20,25,5)}},incl=i,perna={'torn':(.16,-.36,c.calc),'polo':(.2,-1,1),'ponta':(.25,-1,0)}); T.vai(P.vai(c,T.pol,'L'))
    return f
def puxa_ajoelhado(c,mt,C,x0,x1,y0,z0,y1,z1,pol,polo,az=0,incl=4):
    q,pn=ajoelha(c)
    def f(e): S=ombros(c,q,incl); c.pose({'pelve':q,'incl':incl,'braco':{'pega':(mix(x0,x1,e),S.y+mix(y0,y1,e)-(.045*sen(180*e) if x0>.3 else 0),S.z+mix(z0,z1,e)),'polegar':pol,'polo':polo,'clav':(mix(-14,2,e),0)},'perna':pn}); C(c)
    return f
@ex('puxada-ajoelhado',['Puxada ajoelhado na polia'],140,12,0,'Suba devagar até esticar os braços','Puxe os cotovelos para baixo, soltando o ar')
def _(c,mt): T=Torre(mt,(0,-.72),(0,1,0),zp=2.15); P=Puxador(mt,'reta',.50); return puxa_ajoelhado(c,mt,lambda c:T.vai(P.vai(c,T.pol)),.42,.38,-.18,.53,-.16,-.03,DENTRO,(.9,.15,-.7))
@ex('puxada-cruzada',['Puxada cruzada na polia alta'],165,12,0,'Suba devagar, cruzando os braços','Puxe os cotovelos para baixo, abrindo os braços')
def _(c,mt):
    C=[(Torre(mt,(g*.95,-.45),(-g,.2,0),zp=2.15),Puxador(mt,'alca')) for g in (-1,1)]; return puxa_ajoelhado(c,mt,lambda c:puxam(c,C),.06,.36,-.20,.55,-.06,-.02,(-.5,.9,0) if 0 else DENTRO,(1,.1,-.9))
@ex('pulldown-corda',['Pulldown com corda'],70,12,0,'Suba devagar, com os braços quase retos','Leve a corda até as coxas, abrindo as pontas')
def _(c,mt):
    T=Torre(mt,(0,-1.0),(0,1,0),zp=2.1); P=Puxador(mt,'corda')
    def f(e): a=mix(116,10,e); empe(c,{'dirs':((mix(-.02,.12,e),-sen(a),-cos(a)),(mix(-.26,.05,e),-sen(a+9),-cos(a+9))),'polegar':(0,-cos(a+9),sen(a+9))},incl=mix(22,10,e),f=.985,y=.10); T.vai(P.vai(c,T.pol))
    return f
@ex('remada-smith',['Remada no Smith'],52,12,0,'Desça devagar, com as costas retas','Puxe a barra até a barriga, soltando o ar')
def _(c,mt):
    q=quadril(c,14,24); S=ombros(c,q,52); b=smith(mt,S.y+.07); enc=(S-q).normalized()
    def f(e): z0=S.z-(.55 if F else .565); z1=(q+enc*(c.torax*.55)).z-.185; c.pose({'pelve':q,'incl':52,'pesc':-12,'cab':-14,'braco':{'pega':(mix(.30,.33,e),S.y+.07,mix(z0,z1,e)),'polegar':DENTRO,'polo':(.6,.6,.2)},'perna':pe(c,.16)}); b.location=meio(c)
    return f
def de_brucos(c,mt,th,obj,x0,x1,pol,polo,puxa=.30,z=.50,tras=.03,br=None,alto=0): # peito apoiado no banco inclinado
    enc=V((0,-cos(th),sen(th))); fr=V((0,-sen(th),-cos(th))); q=V((0,.12,z)); p=q+enc*(.30-alto/2)+fr*(.168+.0375); caixa(p,(.28,.80-alto,.075),mt['estofo'],(-th,0,0),.025); caixa(p+fr*.05,(.2,.72-alto,.03),mt['ferro'],(-th,0,0),.006); cil(p+fr*.05,(0,p.y,.03),.03,mt['ferro']); cil((0,p.y-.35,.03),(0,q.y+.25,.03),.03,mt['ferro']); [cil((-.24,y,.03),(.24,y,.03),.026,mt['ferro']) for y in (p.y-.35,q.y+.25)]
    zp=.182 if F else .196; pn={'torn':(.17,q.y+math.sqrt((c.perna*.985)**2-(q.z-zp)**2),zp),'polo':(.2,-.6,-1),'ponta':(.05,-.55,-.8),'dorso':(0,-.8,.55)}
    def f(e):
        S=ombros(c,q,90-th); z0=S.z-math.sqrt((ALC(c)*.985)**2-(x0-.209)**2); c.pose({'pelve':q,'incl':90-th,'pesc':-8,'cab':-10,'braco':br(e) if br else {'pega':(mix(x0,x1,e),mix(S.y-.01,S.y+.13,e) if puxa else S.y,mix(z0,z0+puxa,e)),'polegar':pol,'polo':polo,'clav':(0,mix(-6,8,e))},'perna':pn}); obj(c)
    return f
@ex('remada-inclinada',['Remada inclinada com halteres','Remada de bruços no banco inclinado'],50,14,0,'Desça devagar até esticar os braços','Puxe os cotovelos para trás, juntando as escápulas')
def _(c,mt): return de_brucos(c,mt,38,Halteres(mt).vai,.24,.33,FRENTE,(.5,.9,.3))
@ex('remada-deitado',['Remada deitado no banco'],50,14,0,'Desça devagar até esticar os braços','Puxe juntando as escápulas, soltando o ar')
def _(c,mt):
    pv=V((0,-1.15,.55)); lv=[vara(.021,mt['placaA']) for _ in 'LR']; ho=movel(); cil((-.44,0,0),(.44,0,0),.016,mt['aco'],30,0,ho); [disco(g*.36,.16,.045,ho,mt) for g in (-1,1)] if 0 else None; cil((-.44,pv.y,pv.z),(.44,pv.y,pv.z),.028,mt['ferro']); [cil((g*.44,pv.y,pv.z),(g*.44,pv.y,.03),.03,mt['ferro']) for g in (-1,1)]; cil((-.44,pv.y,.03),(.44,pv.y,.03),.03,mt['ferro']); cil((0,pv.y,.03),(0,0,.03),.03,mt['ferro']); ds=movel(); [disco(g*.50,.16,.045,ho,mt) for g in (-1,1)]
    def v(c):
        m=meio(c); ho.location=m
        for g,l in zip((1,-1),lv): estica(l,(g*.44,pv.y,pv.z),(g*.44,m.y,m.z))
    return de_brucos(c,mt,30,v,.28,.32,DENTRO,(.6,.7,.3),.27,.60)
@ex('remada-invertida',['Remada invertida'],58,14,0,'Desça devagar até esticar os braços','Puxe o peito até a barra, soltando o ar')
def _(c,mt):
    zb=.92; suporte2(mt,.62,zb); L=c.torax+c.perna
    def f(e):
        zo=mix(zb-(.55 if F else .565),zb-.235,e); t=V((.10,-1.18,.063 if F else .077)); a=math.asin((zo-t.z)/L); q=t+V((0,math.cos(a),math.sin(a)))*c.perna*.998; q.x=0; S=ombros(c,q,-90+math.degrees(a)); YB=0.0; dy=YB-S.y+mix(.0,.10,e)
        c.pose({'pelve':q+V((0,0,0)),'incl':-90+math.degrees(a),'pesc':6,'braco':{'pega':(.36,YBARRA(c),zb),'polegar':DENTRO,'polo':(.9,-.4,-.7)},'perna':{'torn':tuple(t),'polo':(.05,-.2,1),'ponta':(.1,-.45,.9),'dorso':(0,.9,.45)}})
    return f
YBARRA=lambda c:-1.18+math.sqrt((c.torax+c.perna)**2-.34**2)-.055
def suporte2(mt,x,z):
    yb=-1.18+math.sqrt((1.40)**2-.34**2)-.06
    cil((-x-.1,yb_(),z),(x+.1,yb_(),z),.0155,mt['aco'],32); [(cil((g*x,yb_()+.03,0),(g*x,yb_()+.03,z+.15),.03,mt['ferro']),cil((g*x,yb_()-.35,.03),(g*x,yb_()+.35,.03),.03,mt['ferro'])) for g in (-1,1)]
_Y=[0]
def yb_(): return _Y[0]
def _prep(c): _Y[0]=YBARRA(c)
_f=EX['remada-invertida']['f']; EX['remada-invertida']['f']=lambda c,mt:(_prep(c),_f(c,mt))[1]
@ex('remada-alta-maquina',['Remada alta na máquina'],125,16,0,'Volte devagar até esticar os braços','Puxe para baixo e para trás, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); S=ombros(c,q,0); z=q.z-(.1 if F else .085); caixa((0,.03,z-.0375),(.33,.36,.075),mt['estofo'],ch=.025); cil((0,.02,z-.07),(0,.02,.03),.035,mt['ferro']); caixa((0,-.215,.88),(.24,.07,.26),mt['estofo'],ch=.025); cil((0,-.24,.88),(0,S.y-.78,.88),.028,mt['ferro']); cil((0,.2,.03),(0,-.95,.03),.035,mt['ferro']); cil((-.3,-.95,.03),(.3,-.95,.03),.03,mt['ferro']); p0,p1=(.28,S.y-.34,S.z+.43),(.30,S.y-.11,S.z-.03); ce=V((0,S.y-.78,S.z-.08)); cil((0,ce.y,0),(0,ce.y,ce.z+.05),.035,mt['ferro']); lv=Lev(mt,ce,.30); cb=[vara(.021,mt['placaA']) for _ in 'LR']; cx=[vara(.02,mt['ferro']) for _ in 'LR']; hs=movel(); D_=[movel() for _ in 'LR']; [disco(0.0001+g*.0,.16,.045,d,mt) for g,d in zip((1,-1),D_)]
    def f(e):
        a0=math.atan2(p0[2]-ce.z,p0[1]-ce.y); a1=math.atan2(p1[2]-ce.z,p1[1]-ce.y); a=mix(a0,a1,e); r0=mix(math.hypot(p0[1]-ce.y,p0[2]-ce.z),math.hypot(p1[1]-ce.y,p1[2]-ce.z),e); d=V((0,math.cos(a),math.sin(a)))*r0; G=V((mix(p0[0],p1[0],e),ce.y+d.y,ce.z+d.z)); senta(c,q,{'pega':G,'polegar':DENTRO,'polo':(.5,.5,-1),'clav':(mix(-10,2,e),0)},incl=3); lv.vai(c,-.10 if 0 else .07)
        for g,o,b1,b2 in zip((1,-1),D_,cb,cx): z2=ce-d*.42; o.location=V((g*.36,z2.y,z2.z)); estica(b1,(g*.30,ce.y,ce.z),(g*.30,z2.y,z2.z)); estica(b2,(g*.285,z2.y,z2.z),(g*.40,z2.y,z2.z))
    return f
def um_braco(c,mt,T,P,pose,q,i): # remada de um braço só na polia
    def f(e): pose(e); T.vai(P.vai(c,T.pol,'L'))
    return f
@ex('remada-unilateral-polia',['Remada unilateral na polia sentado'],118,16,0,'Volte devagar até esticar o braço','Puxe até a lateral da barriga, soltando o ar')
def _(c,mt):
    q=V((0,.10,.50)); T=Torre(mt,(0,-1.45),(0,1,0),zp=.62,h=1.7); P=Puxador(mt,'alca'); caixa((0,.02,.375),(.34,.62,.07),mt['estofo'],ch=.025); [cil((0,y,.34),(0,y,.03),.032,mt['ferro']) for y in (-.2,.22)]; cil((0,.25,.03),(0,-1.4,.03),.035,mt['ferro']); [caixa((g*.16,-.845,.30),(.17,.03,.27),mt['placaA'],(18,0,0),ch=.008) for g in (-1,1)]; cil((-.16,-.875,.28),(.16,-.875,.28),.022,mt['ferro']); cil((0,-.875,.28),(0,-.875,.03),.03,mt['ferro'])
    def f(e):
        i=mix(10,-4,e); S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'braco':{'L':{'pega':(mix(.14,.25,e),mix(S.y-.50,S.y-.14,e),mix(S.z-.26,S.z-.34,e)),'polegar':CIMA,'polo':(.3,.6,-.7),'clav':(0,mix(-10,10,e))},'R':{'punho':(.16,-.20,.64),'polo':(1,.5,0),'mao':((0,-1,-.1),(-1,0,0)),'dedos':(10,15,5)}},'perna':{'torn':(.15,-.72,.30),'polo':(.1,-.1,1),'ponta':(.1,-.30,.95),'dorso':(0,.95,.30)}}); T.vai(P.vai(c,T.pol,'L'))
    return f
@ex('remada-ajoelhado',['Remada ajoelhado unilateral'],118,12,0,'Volte devagar até esticar o braço','Puxe o cotovelo até o lado do corpo')
def _(c,mt):
    T=Torre(mt,(.18,-1.15),(0,1,0),zp=1.45); P=Puxador(mt,'alca'); q,pn=ajoelha(c)
    def f(e): S=ombros(c,q,4); c.pose({'pelve':q,'incl':4,'braco':{'L':{'pega':(mix(.20,.27,e),mix(S.y-.56,S.y-.13,e),mix(S.z+.16,S.z-.22,e)),'polegar':(mix(-1,0,e),0,mix(.2,1,e)),'polo':(.3,.5,-.9),'clav':(0,mix(-10,10,e))},**quadrilR(c,q,4)},'perna':pn}); T.vai(P.vai(c,T.pol,'L'))
    return f
class Kettle:
    def __init__(s,mt,lados='L',r=.085): s.k={L:movel() for L in lados}; [s.faz(mt,k,r) for k in s.k.values()]
    def faz(s,mt,k,r):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=24,location=(0,0,-r-.055)); o=bpy.context.object; o.data.materials.append(mt['borracha']); o.parent=k; [setattr(f,'use_smooth',True) for f in o.data.polygons]
        cil((-.055,0,0),(.055,0,0),.0155,mt['aco'],32,0,k); [cil((g*.055,0,0),(g*.065,0,-.075),.0145,mt['aco'],32,0,k) for g in (-1,1)]
    def vai(s,c,incl=0):
        for L,k in s.k.items(): k.location=c.centro[L]; e=c.eixo[L]; k.rotation_euler=(0,0,math.atan2(e.y,e.x))
@ex('remada-kettlebell',['Remada com kettlebell'],58,14,0,'Desça devagar, com as costas retas','Puxe até a cintura, soltando o ar')
def _(c,mt): return remar(c,mt,Kettle(mt,'LR',.075),.20,.25,FRENTE,(.4,.8,.2))
def longa(c,mt,uni): # barra com uma ponta no chão
    pv=V((0,1.15,.05)); b=movel(); b.location=pv; L=2.28; cil((0,0,0),(0,-L,0),.0145,mt['aco'],32,0,b); cil((0,-L+.32,0),(0,-L,0),.025,mt['aco'],32,0,b); d=vazio(); d.parent=b; d.rotation_euler=(0,0,math.pi/2); disco(-(L-.12),.165,.045,d,mt); disco(-(L-.06),.165,.045,d,mt); caixa(pv,(.16,.16,.08),mt['ferro']); gy=-1.05 if 0 else -1.22; pu=None if uni else Puxador(mt,'triangulo'); q=quadril(c,14,24)
    def f(e):
        S=ombros(c,q,50); r=S.y-.0-pv.y; z=mix(S.z-.545 if not uni else S.z-.55,S.z-.26 if not uni else S.z-.28,e); y=S.y+mix(.0,.10,e)*0+.02; br={'pega':(.055,y,z),'polegar':FRENTE,'polo':(.6,.8,.3),'clav':(0,mix(-6,8,e))}
        if uni: br={'L':{'pega':(.0+.02,y,z),'polegar':FRENTE,'polo':(.6,.8,.3)},'R':{'punho':(.20,-.155,.565),'polo':(1,.3,.2),'mao':((-.1,-.7,-.7),(-1,0,0)),'dedos':(20,25,5)}}
        c.pose({'pelve':q,'incl':50,'pesc':-12,'cab':-14,'braco':br,'perna':pe(c,.26 if not uni else .24,polo=(.35,-1,0))}); m=meio(c) if not uni else c.centro['L']; m=V((0,m.y,m.z)); dz=m.z-(.0)-(pv.z); b.rotation_euler=(-math.asin(min(.9,dz/ (V((0,m.y,m.z))-pv).length)),0,0); b.location=pv+V((m.x,0,0)); pu and pu.vai(c,m+V((0,-.3,-.05)))
    return f
@ex('remada-cavalinho',['Remada cavalinho','Remada cavalinho com duas mãos'],48,14,0,'Desça devagar, com as costas retas','Puxe o peso até a barriga, soltando o ar')
def _(c,mt): return longa(c,mt,False)
@ex('remada-barra-longa',['Remada unilateral na barra longa'],48,14,0,'Desça devagar, com as costas retas','Puxe o cotovelo para trás. Depois troque de braço')
def _(c,mt): return longa(c,mt,True)
def lombar(c,mt,q,legs,i0,i1,extra=None,prep=None):
    def f(e): i=mix(i0,i1,e); c.pose({'pelve':q,'incl':i,'lomb':mix(6,-2,e),'braco':{'dirs':((-.25,0,0),(0,0,0))} if 0 else cruz(c,q,i),'perna':legs})
    return f
def cruz(c,q,i): # braços cruzados, cada mão no ombro contrário
    R=Matrix.Rotation(rad(i),3,'X'); S=V(q)+R@V((0,-.022,c.torax)); D=.150 if F else .140
    def br(y,z): w=S+R@V((0,-y,z)); return {'punho':(-.035,w.y,w.z),'polo':tuple(R@V((.9,-.55,-1))),'mao':(tuple(R@V((-1,.42,.30))),tuple(R@V((.3,-.1,1)))),'dedos':(6,10,5)}
    return {'L':br(D,-.115),'R':br(D+.034,-.145)}
@ex('extensao-lombar',['Extensão lombar'],62,12,0,'Desça o tronco com as costas retas','Suba até alinhar com as pernas')
def _(c,mt):
    q=V((0,0,.98)); u=V((0,.70,-.714)); n=V((0,-.714,-.70)); A=q+u*c.perna*.985; caixa(q+u*.235+n*.168,(.40,.26,.08),mt['estofo'],(-45.5,0,0),.03); cil(q+u*.235+n*.19,(0,.0,.03),.035,mt['ferro']); cil((0,-.45,.03),(0,A.y+.1,.03),.035,mt['ferro']); [cil((-.27,y,.03),(.27,y,.03),.03,mt['ferro']) for y in (-.45,A.y+.1)]
    cil((-.22,*(A-n*.105-u*.05)[1:]),(.22,*(A-n*.105-u*.05)[1:]),.045,mt['estofo'],40,.01); pl=A+u*(c.calc+.0175); caixa(pl,(.46,.32,.035),mt['placaA'],(45.5-0,0,0),ch=.008); cil(pl+u*.02,(0,A.y+.1,.03),.03,mt['ferro']); cil((0,*(A-n*.105-u*.05)[1:]),(0,A.y+.1,.1),.02,mt['ferro'])
    return lombar(c,mt,q,{'torn':(.11,A.y,A.z),'polo':tuple(n),'ponta':tuple(n+V((.1,0,0))),'dorso':tuple(-u)},118,45)
@ex('superman',['Superman'],60,20,0,'Desça devagar até quase tocar o chão','Levante braços e pernas juntos e segure')
def _(c,mt):
    def f(e):
        q=V((0,0,.165-(.041*min(1,e*1.5) if F else .020*min(1,e*2)-.005*max(0,2*e-1)))); a=mix(1,13,e); c.pose({'pelve':q,'incl':90,'lomb':-mix(0,9,e),'tor':-mix(0,9,e),'pesc':-mix(6,10,e),'cab':-10,'braco':{'dirs':((.18,-1,mix(-.02,.30,e)),(.02,-1,mix(.02,.34,e))),'mao':((0,-1,mix(.0,.3,e)),(-.95,0,-.1)),'dedos':(6,8,4),'clav':(-12,0)},'perna':{'torn':(.13,c.perna*cos(a)*.99,q.z-.03+c.perna*sen(a)),'polo':(0,0,-1),'ponta':(0,1,-.15),'dorso':(0,-.15,-1)}})
    return f
# ---- terra e parecidos ----
def ate_o_chao(altura,a,b,zb=.207): # altura(x) cai quando x cresce: acha o x que encosta as anilhas no chão
    for _ in range(24): m=(a+b)/2; a,b=(m,b) if altura(m)>zb else (a,m)
    return a
@ex('terra-sumo',['Levantamento terra sumô'],32,12,0,'Desça a barra com as costas retas','Empurre o chão abrindo os joelhos')
def _(c,mt):
    b=barra(mt); x=.18; s0=-.19 if F else -.14; y0=.21 if F else .19
    def alt(d): S=ombros(c,V((0,y0,.60-d)),incl_para(c,V((0,y0,.60-d)),s0)); return S.z-math.sqrt((ALC(c)*.992)**2-(-.145-S.y)**2)
    zq=.60-ate_o_chao(alt,0,.25)
    def f(e):
        q=V((0,mix(y0,.0,e),mix(zq,ALT(c,.94),e))); i=incl_para(c,q,mix(s0,-.02,e)); S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'pesc':-i*.22,'cab':-i*.16,'braco':{'pega':(x,-.145,S.z-math.sqrt((ALC(c)*.992)**2-(-.145-S.y)**2)),'polegar':DENTRO,'polo':(.3,1,0)},'perna':{'torn':(.38,0,c.calc),'polo':(1,-.75,0),'ponta':(.75,-1,0)}}); b.location=meio(c)
    return f
@ex('terra-hexagonal',['Terra com barra hexagonal'],45,16,0,'Desça com as costas retas','Empurre o chão e suba, soltando o ar')
def _(c,mt):
    b=movel(); P_=[(-.33,-.30),(.33,-.30),(.52,0),(.33,.30),(-.33,.30),(-.52,0)]; [cil((*p,0),(*q_,0),.0145,mt['aco'],28,0,b) for p,q_ in zip(P_,P_[1:]+P_[:1])]; [(cil((g*.52,0,0),(g*.86,0,0),.022,mt['aco'],28,0,b),disco(g*.64,.205,.045,b,mt),disco(g*.70,.205,.045,b,mt),cil((g*.33,-.30,0),(g*.33,.30,0),.014,mt['aco'],28,0,b)) for g in (-1,1)]
    k0,s0=(16,-.13) if F else (20,-.08)
    def alt(x): S=ombros(c,quadril(c,k0,x),incl_para(c,quadril(c,k0,x),s0)); return S.z-math.sqrt((ALC(c)*.985)**2-.125**2)
    t0=ate_o_chao(alt,50,100)
    def f(e): q=quadril(c,mix(k0,2,e),mix(t0,3,e)); i=incl_para(c,q,mix(s0,-.02,e)); S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'pesc':-i*.22,'cab':-i*.16,'braco':{'pega':(.33,S.y*.4,S.z-math.sqrt((ALC(c)*.985)**2-.125**2)),'polegar':FRENTE,'polo':(.3,1,0)},'perna':pe(c,.14,polo=(.1,-1,0),ponta=(.15,-1,0))}); m=meio(c); b.location=(0,m.y,m.z)
    return f
@ex('rack-pull',['Rack pull'],22,12,0,'Devolva a barra aos apoios devagar','Estenda o quadril até ficar em pé')
def _(c,mt):
    for g in (-1,1): [cil((g*.60,y,0),(g*.60,y,1.9),.032,mt['ferro']) for y in (-.50,.50)]; cil((g*.60,-.5,.455 if 0 else .43),(g*.60,.5,.43),.02,mt['aco']); cil((g*.60,-.5,.03),(g*.60,.5,.03),.03,mt['ferro']); cil((g*.60,-.5,1.9),(g*.60,.5,1.9),.03,mt['ferro'])
    cil((-.6,.5,1.9),(.6,.5,1.9),.03,mt['ferro']); return terrar(c,mt,(8,34),.47,.28)
@ex('bom-dia',['Bom dia'],60,12,1,'Incline o tronco levando o quadril para trás','Suba contraindo o bumbum, soltando o ar')
def _(c,mt):
    b=barra(mt); des=V((0,.092,.072) if F else (0,.082,.076))
    def f(e):
        q=quadril(c,mix(4,2,e),mix(28,4,e)); i=mix(68,1,e); G=V(q)+Matrix.Rotation(rad(i),3,'X')@(V((0,-.022,c.torax))+des); R=Matrix.Rotation(rad(i),3,'X'); c.pose({'pelve':q,'incl':i,'pesc':-i*.2,'cab':-i*.15,'braco':{'pega':tuple(G+V((.36,0,0))),'polegar':DENTRO,'polo':tuple(R@V((.3,.35,-1)))},'perna':pe(c,.15)}); b.location=G
    return f
@ex('stiff-smith',['Stiff no Smith'],52,12,1,'Leve o quadril para trás até esticar','Suba contraindo o bumbum, soltando o ar')
def _(c,mt):
    yb=-.155; b=smith(mt,yb); 
    def f(e): q=quadril(c,2,mix(27,3,e)); i=mix(70,1,e); S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'pesc':-i*.2,'cab':-i*.15,'braco':{'pega':(.25,yb,S.z-math.sqrt((ALC(c)*.985)**2-(yb-S.y)**2)),'polegar':DENTRO,'polo':(.3,1,0)},'perna':pe(c,.13)}); b.location=meio(c)
    return f
@ex('terra-polia',['Terra na polia'],66,12,0,'Desça com as costas retas','Estenda quadril e joelhos até ficar em pé')
def _(c,mt):
    T=Torre(mt,(0,-.80),(0,1,0),zp=.14,h=1.9); P=Puxador(mt,'reta',.28)
    def f(e): q=quadril(c,mix(14,2,e),mix(62,4,e)); i=incl_para(c,q,mix(-.20 if F else -.15,-.02,e)); S=ombros(c,q,i); y=mix(-.25,-.155,e); c.pose({'pelve':q,'incl':i,'pesc':-i*.22,'cab':-i*.16,'braco':{'pega':(.20,y,S.z-math.sqrt((ALC(c)*.985)**2-(y-S.y)**2)),'polegar':DENTRO,'polo':(.3,1,0)},'perna':pe(c,.13)}); T.vai(P.vai(c,T.pol))
    return f
# ---- barra fixa ----
@ex('barra-fixa-v',['Barra fixa pegada V'],150,6,0,'Desça devagar até esticar os braços','Puxe até o peito chegar perto das mãos')
def _(c,mt): cil((-.06,-.11,2.30),(-.06,.11,2.30),.0155,mt['borracha2']); cil((.06,-.11,2.30),(.06,.11,2.30),.0155,mt['borracha2']); return pendura(c,mt,.06,FRENTE if 0 else (0,1,0),(.6,-.5,-.9),.10)
@ex('barra-fixa-nuca',['Barra fixa pegada aberta atrás'],150,6,0,'Desça devagar até esticar os braços','Suba levando a nuca em direção à barra')
def _(c,mt):
    f0=pendura(c,mt,.44,DENTRO,(.9,0,-.9)); zb=2.30
    def f(e): zo=mix(zb-math.sqrt((ALC(c)*.985)**2-(.44-.209)**2),zb-.17,e); i=mix(0,10,e); q=V((0,mix(.02,-.03,su(e,0,.5)),0)); o=ombros(c,q,i); q.z=zo-o.z; c.pose({'pelve':q,'incl':i,'pesc':mix(0,14,e),'cab':mix(0,8,e),'braco':{'pega':(.44,0,zb),'polegar':DENTRO,'polo':(.9,-.1,-.9),'clav':(mix(-16,0,e),0)},'perna':{'torn':(.07,q.y+.34,q.z-.72),'polo':(.1,-1,0),'ponta':(.05,.3,-1),'dorso':(0,-1,-.3)}})
    return f
@ex('barra-fixa-peso',['Barra fixa com peso'],112,6,0,'Desça devagar até esticar os braços','Suba até o queixo passar da barra')
def _(c,mt):
    f0=pendura(c,mt,.34,DENTRO,(.9,.1,-.6)); d=movel(); disco(.0001,.13,.035,d,mt); k=[vara(.006,mt['cabo']) for _ in 'LR']
    f0(0); bpy.context.view_layer.update(); q=c.H['Pelvis']; o=c.ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=o.to_mesh(); M=o.matrix_world # cinto medido na cintura
    L=[M@v.co-q for v in m.vertices]; h=.095; L=[v for v in L if abs(v.z-h)<.02 and math.hypot(v.x,v.y)<.24]; o.to_mesh_clear(); N=32; r=[max([math.hypot(v.x,v.y+.0) for v in L if abs((math.atan2(v.y,v.x)-2*math.pi*a/N+math.pi)%(2*math.pi)-math.pi)<math.pi/N*1.3],default=0) for a in range(N)]
    I=c.R['Pelvis'].inverted(); pts=[I@V(((r[a]+.006)*math.cos(2*math.pi*a/N),(r[a]+.006)*math.sin(2*math.pi*a/N),h)) for a in range(N)]; cinto=[[vara(.010,mt['borracha2']) for _ in range(3)] for _ in range(N)]
    def f(e):
        f0(e); q=c.H['Pelvis']; R=c.R['Pelvis']; p=q+V((0,-.20,-.50)); d.location=p; W=[q+R@x for x in pts]; u=R@V((0,0,1))
        for a in range(N):
            for s,g in zip(cinto[a],(-.012,0,.012)): A,B=W[a]+u*g,W[(a+1)%N]+u*g; x=(B-A)*.08; estica(s,A-x,B+x)
        for a,x in zip((N*3//4+3,N*3//4-3),k): estica(x,W[a],p+V((0,0,.12)))
    return f
