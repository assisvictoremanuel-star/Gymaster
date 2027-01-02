from gym import *
MIOLO=lambda e:math.sin(math.pi*min(1,e*.8+.2))
# ======== PEITO ========
def supinar(c,mt,th,x0,x1,along,alt_,tipo,pol=DENTRO,z=None,polo=(.62,-.72,-.55),yt=-.01,topo=.985):
    q=V((0,0,z or (.503 if not F else .520))); enc,tr=banco(mt,q,th); obj=barra(mt) if tipo=='barra' else Halteres(mt,r=.072,l=.165) if tipo=='halter' else None; ps=[None]
    R=Matrix.Rotation(rad(th),3,'X'); pl=R@V(polo)
    def arm(G): return {'pega':G,'polegar':pol if pol!='cab' else tuple(enc),'polo':tuple(pl),'clav':(2,0)}
    deita(c,q,th,arm((x1,.45,1.0))); S=c.fim['SL'].copy(); top=V((x1,S.y+yt,S.z+math.sqrt((ALC(c)*topo)**2-(x1-S.x)**2))); bot=q+enc*(along*c.torax/.454)+tr*(alt_+(.008 if F else 0)); bot.x=x0
    def f(e):
        g=V((mix(x0,x1,e),mix(bot.y,top.y,e**1.25),mix(bot.z,top.z,e))); deita(c,q,th,arm(g))
        if tipo=='barra': obj.location=meio(c)
        elif obj: obj.vai(c)
    return f,MIOLO,q,enc,tr
def suporte(mt,x,y,z):
    for g in (-1,1): cil((g*x,y,0),(g*x,y,z+.1),.03,mt['ferro']); cil((g*x,y,z),(g*x,y-.065,z),.016,mt['aco']); cil((g*x,y-.065,z-.005),(g*x,y-.065,z+.05),.013,mt['aco'])
    cil((-x,y,.06),(x,y,.06),.026,mt['ferro'])
@ex('supino-inclinado',['Supino inclinado com barra'],35,30,1,'Desça até a parte de cima do peito','Empurre para cima, soltando o ar')
def _(c,mt): r=supinar(c,mt,32,.40,.40,.36,.190,'barra'); suporte(mt,.56,.80,1.12); return r[:2]
@ex('supino-halteres',['Supino reto com halteres'],32,34,1,'Desça até a linha do peito','Empurre e aproxime os halteres')
def _(c,mt): return supinar(c,mt,0,.43,.21,.30,.155,'halter')[:2]
@ex('supino-inclinado-halteres',['Supino inclinado com halteres'],35,28,1,'Desça até a linha do peito','Empurre e aproxime os halteres')
def _(c,mt): return supinar(c,mt,32,.43,.21,.36,.155,'halter')[:2]
@ex('supino-fechado',['Supino fechado'],32,34,1,'Desça com o cotovelo junto do corpo','Empurre até esticar, soltando o ar')
def _(c,mt): r=supinar(c,mt,0,.21,.21,.25,.186,'barra',polo=(.25,-1,-.5)); suporte(mt,.56,.72,.95); return r[:2]
def voar(c,mt,th):
    q=V((0,0,.503 if not F else .520)); enc,tr=banco(mt,q,th); h=Halteres(mt); R=Matrix.Rotation(rad(th),3,'X')
    def f(e):
        a=mix(-4,80,e); d=R@V((cos(a),-.10,sen(a))); d2=R@V((cos(mix(28,92,e)),-.06,sen(mix(28,92,e)))); deita(c,q,th,{'dirs':(d,d2),'polegar':tuple(enc)}); h.vai(c)
    return f
@ex('crucifixo',['Crucifixo com halteres'],30,36,1,'Abra devagar, com o cotovelo um pouco dobrado','Feche como num abraço, soltando o ar')
def _(c,mt): return voar(c,mt,0)
@ex('crucifixo-inclinado',['Crucifixo inclinado com halteres'],32,30,1,'Abra devagar, com o cotovelo um pouco dobrado','Feche como num abraço, soltando o ar')
def _(c,mt): return voar(c,mt,32)
def concha(c,h,posa,d,d2,b,x=.050,vira=0,**mais): # duas mãos por baixo da cabeça do halter, palmas para cima; b = ângulo do halter no plano y-z
    u=V((0,cos(b),sen(b))); ff=V((-.07,sen(b),-cos(b))).normalized(); kk=u.cross(ff); g={'mao':(ff,kk),'dedos':(5,16,6),**mais}
    posa({'dirs':(d,d2),**g}); W,E,S=(c.fim[k+'L'] for k in 'WES'); posa({'punho':(x,W.y,W.z),'polo':E-(S+W)/2,**g})
    m=meio(c); m.x=0; h.location=m+V((0,sen(b),-cos(b)))*.022-u*.087; gira(h,u)
@ex('pullover',['Pullover com halter'],75,20,1,'Leve o halter para trás da cabeça','Puxe de volta até acima do peito')
def _(c,mt):
    q=V((0,0,.503 if not F else .520)); banco(mt,q,0); h=halter(mt,.07,.15)
    def f(e):
        a0=mix(52 if F else 32,87,e); a=mix(20 if F else 6,86,e); d=V((-.13 if F else -.19,cos(a0),sen(a0))); d2=V((-.30 if F else -.37,cos(a-5),sen(a-5))); concha(c,h,lambda g:deita(c,q,0,g),d,d2,mix(86,80,e))
    return f
@ex('flexao',['Flexão de braços'],62,16,1,'Desça com o corpo reto','Empurre o chão, soltando o ar')
def _(c,mt):
    L=c.perna+c.torax
    def f(e):
        t=V((.09,.78,.20)); zo=mix(.235,min(.60,topo_mao(c,.33,.05)),e); a=math.asin((zo-.20)/L); yo=t.y-L*math.cos(a); p=t+V((0,-math.cos(a),math.sin(a)))*c.perna*.998; p.x=0
        c.pose({'pelve':p,'incl':90-math.degrees(a),'pesc':-12,'cab':-14,'braco':{'punho':(.33,-.64 if not F else -.63,MZ),'polo':(.8,.75,.1),'mao':((0,-1,-.12),(-1,0,0)),'dedos':(4,4,5)},'perna':{'torn':tuple(t),'polo':(0,0,-1),'ponta':(0,-.30,-.95),'dorso':(0,-.95,.30)}})
    return f,MIOLO
@ex('supino-maquina',['Supino na máquina','Supino na máquina articulada'],48,16,0,'Volte devagar, sem soltar o peso','Empurre para a frente, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,82,comp=.80,pe=False); pv=V((.40,.02,1.74)); ps,_z=maquina(mt,.42); lv=[vara(.022,mt['placaA']) for _ in 'LR']; ho=[vara(.019,mt['borracha2']) for _ in 'LR']; r=.85
    cil((-.40,pv.y,pv.z),(.40,pv.y,pv.z),.03,mt['ferro']); [cil((g*.20,.42,0),(g*.20,.42,pv.z),.03,mt['ferro']) for g in (-1,1)]; [cil((g*.20,.42,pv.z),(g*.20,pv.y,pv.z),.028,mt['ferro']) for g in (-1,1)]
    def f(e):
        a=mix(12,40,e); G=pv+V((0,-r*sen(a),-r*cos(a))); G.x=.33; senta(c,q,{'pega':G,'polegar':DENTRO,'polo':(.85,.5,-.35)},incl=-6); ps.location=(0,0,mix(0,.26,e))
        for g,l,o in zip((1,-1),lv,ho): estica(l,(g*.40,pv.y,pv.z),(g*.415,G.y,G.z)); estica(o,(g*.24,G.y,G.z),(g*.425,G.y,G.z))
    return f
def maquina(mt,y,x=0,usa=6): # coluna de pesos atrás do aparelho
    b=vazio(); b.location=(x,y+.14,0); h=1.5
    for g in (-1,1): cil((g*.22,0,0),(g*.22,0,h),.026,mt['ferro'],40,0,b); cil((g*.07,0,.05),(g*.07,0,h-.03),.009,mt['aco'],20,0,b)
    caixa((0,0,h),(.52,.09,.06),mt['ferro'],pai=b); caixa((0,0,.03),(.56,.30,.06),mt['ferro'],pai=b); ps,z=pilha(mt,b,usa=usa); cil((0,0,z-.05),(0,0,h),.0035,mt['cabo'],12,0,b); cil((0,-.05,.05),(0,-y-.30,.05),.032,mt['ferro'],40,0,b); return ps,z
@ex('peck-deck',['Peck deck (voador)'],28,22,0,'Abra devagar até sentir o peito esticar','Feche à frente do peito, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,84,comp=.80,pe=False); ps,_z=maquina(mt,.42); zt=1.72; cil((0,.42,0),(0,.42,zt),.035,mt['ferro']); cil((0,.42,zt),(0,-.02,zt),.035,mt['ferro']); cil((-.20,-.02,zt),(.20,-.02,zt),.03,mt['ferro']); v=[(vara(.022,mt['placaA']),vara(.020,mt['placaA']),vara(.02,mt['borracha2'])) for _ in 'LR']; zg=1.0
    def f(e):
        a=mix(97,-14,e); S=V((.20,-.02,zg)); r=ALC(c)*.93; G=S+V((sen(a),-cos(a),0))*r*(.97 if a>60 else 1); G.x=max(G.x,.055); senta(c,q,{'pega':G,'polegar':CIMA,'polo':(.9,.5,-.35)},incl=-4); ps.location=(0,0,mix(0,.3,e))
        for g,(h_,w,m) in zip((1,-1),v): estica(h_,(g*.20,-.02,zt),(g*G.x,G.y,zt)); estica(w,(g*G.x,G.y,zt+.02),(g*G.x,G.y,zg+.09)); estica(m,(g*G.x,G.y,zg+.10),(g*G.x,G.y,zg-.08))
    return f
@ex('crossover',['Crossover na polia'],18,12,0,'Abra devagar, com o cotovelo um pouco dobrado','Junte as mãos à frente, soltando o ar')
def _(c,mt):
    T=[Torre(mt,(g*1.05,.32),(-g,-.25,0),zp=1.95) for g in (1,-1)]; A=[Puxador(mt,'alca') for _ in 'LR']
    def f(e):
        d1=V((mix(.98,.25,e),mix(.0,-.72,e),mix(-.05,-.62,e))); d2=V((mix(.90,-.60,e),mix(-.35,-.72,e),mix(.12,-.68,e))); empe(c,{'dirs':(d1,d2),'polegar':(0,-.6,.8) if 0 else (.2,-.5,.7)},incl=14,f=.95,y=.05,perna={'L':{'torn':(.10,-.22,c.calc)},'R':{'torn':(.13,.26,c.calc+.03),'ponta':(.15,-1,-.15)}},cab=-8)
        for L,t,a in zip('LR',T,A): t.vai(a.vai(c,t.pol,L))
    return f

# ======== COSTAS ========
def alta(mt,y=-.42,zp=2.12): # torre com assento e apoio das coxas
    T=Torre(mt,(0,y-.30),(0,1,0),zp=zp,avanca=.33); caixa((0,.02,.385),(.30,.36,.075),mt['estofo'],ch=.025); cil((0,.0,.35),(0,.0,.03),.035,mt['ferro']); cil((0,.12,.03),(0,y-.30,.03),.035,mt['ferro'])
    cil((-.24,-.27,.668),(.24,-.27,.668),.055,mt['estofo'],40,.01); cil((0,-.27,.683),(0,y-.28,.683),.02,mt['ferro']); return T
def puxada(c,mt,x0,x1,tipo,pol,meia,alvo=(-.155,.30),polo=(.9,.15,-.6),incl=-12):
    q=V((0,0,.515)); T=alta(mt); P=Puxador(mt,tipo,meia); S=ombros(c,q,0)
    def f(e):
        i=mix(-4,incl,e); z0=S.z+math.sqrt((ALC(c)*.985)**2-(x0-.21)**2-.12**2); g=V((mix(x0,x1,e),mix(-.14,-.02+alvo[0],e),mix(z0,S.z-.045,e))); senta(c,q,{'pega':g,'polegar':pol,'polo':polo,'clav':(mix(-14,2,e),0)},incl=i,perna={'torn':(.16,-.36,c.calc),'polo':(.2,-1,1),'ponta':(.25,-1,0)}); T.vai(P.vai(c,T.pol))
    return f
@ex('puxada-frente',['Puxada frente na polia'],142,14,0,'Suba devagar até esticar os braços','Puxe a barra até o peito, soltando o ar')
def _(c,mt): return puxada(c,mt,.45,.40,'reta',DENTRO,.56)
@ex('puxada-fechada',['Puxada fechada','Puxada com triângulo'],142,14,0,'Suba devagar até esticar os braços','Puxe até o peito, soltando o ar')
def _(c,mt): return puxada(c,mt,.055,.06,'triangulo',(0,.15,1) if 0 else (0,1,0),.2,polo=(.6,-.5,-.8))
@ex('puxada-supinada',['Puxada supinada'],142,14,0,'Suba devagar até esticar os braços','Puxe a barra até o peito, soltando o ar')
def _(c,mt): return puxada(c,mt,.20,.20,'reta',FORA,.36,polo=(.25,-.3,-1))
@ex('remada-baixa',['Remada baixa na polia'],118,16,0,'Volte devagar, sem arredondar as costas','Puxe até a barriga, juntando as escápulas')
def _(c,mt):
    q=V((0,.10,.50)); T=Torre(mt,(0,-1.45),(0,1,0),zp=.62,h=1.7); P=Puxador(mt,'triangulo'); caixa((0,.02,.375),(.34,.62,.07),mt['estofo'],ch=.025); [cil((0,y,.34),(0,y,.03),.032,mt['ferro']) for y in (-.2,.22)]; cil((0,.25,.03),(0,-1.4,.03),.035,mt['ferro'])
    [caixa((g*.16,-.845,.30),(.17,.03,.27),mt['placaA'],(18,0,0),ch=.008) for g in (-1,1)]; cil((-.16,-.875,.28),(.16,-.875,.28),.022,mt['ferro']); cil((0,-.875,.28),(0,-.875,.03),.03,mt['ferro'])
    def f(e):
        i=mix(12,-4,e); S=ombros(c,q,i); G=V((.045,mix(S.y-math.sqrt((ALC(c)*.985)**2-.17**2-.28**2),S.y-.20,e),mix(S.z-.28,S.z-.34,e))); c.pose({'pelve':q,'incl':i,'braco':{'pega':G,'polegar':CIMA,'polo':(.25,.5,-.7),'clav':(0,mix(-10,10,e))},'perna':{'torn':(.15,-.72,.30),'polo':(.1,-.1,1),'ponta':(.1,-.30,.95),'dorso':(0,.95,.30)}}); T.vai(P.vai(c,T.pol))
    return f
def remar(c,mt,obj,x0,x1,pol,polo,incl=52,canela=14,coxa=24):
    q=quadril(c,canela,coxa)
    def f(e):
        empe2=lambda G:c.pose({'pelve':q,'incl':incl,'pesc':-12,'cab':-14,'braco':{'pega':G,'polegar':pol,'polo':polo,'clav':(0,mix(-6,8,e))},'perna':pe(c,.16)}); S=ombros(c,q,incl); z0=S.z-math.sqrt((ALC(c)*.985)**2-(x0-.209)**2); enc=(S-V(q)).normalized(); b=V(q)+enc*(c.torax*.42)+V((0,-enc.z,enc.y))*.0; nb=V((0,-enc.z,enc.y)); nb=nb if nb.z<0 else -nb; b=b+nb*.145
        empe2(V((mix(x0,x1,e),mix(S.y-.01,b.y,e**1.2),mix(z0,b.z,e)))); obj.vai(c) if hasattr(obj,'vai') else setattr(obj,'location',meio(c))
    return f
@ex('remada-curvada',['Remada curvada com barra'],52,12,0,'Desça devagar, com as costas retas','Puxe a barra até a barriga, soltando o ar')
def _(c,mt): return remar(c,mt,barra(mt),.30,.33,DENTRO,(.6,.6,.2))
@ex('remada-curvada-supinada',['Remada curvada supinada'],52,12,0,'Desça devagar, com as costas retas','Puxe a barra até a barriga, soltando o ar')
def _(c,mt): return remar(c,mt,barra(mt),.22,.22,FORA,(.25,.8,.2))
@ex('remada-halteres',['Remada curvada com halteres','Remada curvada pegada neutra'],48,12,0,'Desça devagar, com as costas retas','Puxe até a cintura, soltando o ar')
def _(c,mt): return remar(c,mt,Halteres(mt),.22,.25,FRENTE,(.4,.8,.2))
@ex('remada-unilateral',['Remada unilateral com halter'],58,16,0,'Desça devagar até esticar o braço','Puxe até a cintura, com o cotovelo perto do corpo')
def _(c,mt):
    banco(mt,V((0,-.05,.445+DOR)),0); h=Halteres(mt,'L',r=.07,l=.165); incl=80; q=V((.06,.42,.925 if not F else .905))
    def f(e):
        S=ombros(c,q,incl)+V((.215,0,0)); G=V((mix(.27,.37,e),mix(S.y+.01,S.y+.33,e),mix(S.z-ALC(c)*.97,S.z-.22,e))); c.pose({'pelve':q,'incl':incl,'pesc':-14,'cab':-16,'braco':{'L':{'pega':G,'polegar':FRENTE,'polo':(.25,.9,.5)},'R':{'punho':(.12,S.y-.02,.50),'polo':(.5,.6,0),'mao':((0,-1,-.1),(-1,0,0)),'dedos':(4,4,5)}},'perna':{'L':{'torn':(.24,.50,c.calc),'ponta':(.25,-1,0)},'R':{'torn':(.10,.835,.495),'polo':(0,-.5,-1),'ponta':(0,1,-.1),'dorso':(0,-.1,-1)}}}); h.vai(c)
    return f
@ex('barra-fixa',['Barra fixa'],150,6,0,'Desça devagar até esticar os braços','Suba até o queixo passar da barra')
def _(c,mt): return pendura(c,mt,.34,DENTRO,(.9,.1,-.6))
@ex('barra-fixa-supinada',['Barra fixa supinada'],150,6,0,'Desça devagar até esticar os braços','Suba até o queixo passar da barra')
def _(c,mt): return pendura(c,mt,.18,FORA,(.25,-.3,-1))
def pendura(c,mt,x,pol,polo,atras=0):
    zb=2.30; cil((-.72,0,zb),(.72,0,zb),.0165,mt['aco'],32)
    for g in (-1,1): cil((g*.72,0,zb+.02),(g*.72,0,0),.035,mt['ferro']); cil((g*.72,-.5,.03),(g*.72,.5,.03),.035,mt['ferro'])
    def f(e):
        zo=mix(zb-math.sqrt((ALC(c)*.985)**2-(x-.209)**2),zb-.14,e); i=mix(0,-14,e); q=V((0,mix(.02,.13,e)+atras*su(e,.05,.5),0)); o=ombros(c,q,i); q.z=zo-o.z; q.y+=.02-ombros(c,q,i).y*mix(1,.0,e) if 0 else 0
        c.pose({'pelve':q,'incl':i,'pesc':mix(0,-6,e),'braco':{'pega':(x,0,zb),'polegar':pol,'polo':polo,'clav':(mix(-16,0,e),0)},'perna':{'torn':(.07,q.y+.30,q.z-.72),'polo':(.1,-1,0),'ponta':(.05,.3,-1),'dorso':(0,-1,-.3)}})
    return f
@ex('terra',['Levantamento terra'],50,12,0,'Desça a barra rente às pernas, costas retas','Empurre o chão e suba, soltando o ar')
def _(c,mt): return terrar(c,mt,(13 if F else 16,62),.207,.25 if F else .28,adi=-.03 if F else .02)
@ex('terra-romeno',['Terra romeno','Stiff'],62,12,1,'Desça levando o quadril para trás, costas retas','Suba contraindo o bumbum, soltando o ar')
def _(c,mt): return terrar(c,mt,(2,26),None,.25)
@ex('stiff-halteres',['Stiff com halteres'],62,12,1,'Desça levando o quadril para trás, costas retas','Suba contraindo o bumbum, soltando o ar')
def _(c,mt): return terrar(c,mt,(2,26),None,.20,Halteres(mt))
def terrar(c,mt,baixo,zb,x,obj=None,adi=.03):
    b=obj or barra(mt); yb=-.135; alc=math.sqrt((ALC(c)*.992)**2-(x-.209)**2)
    if zb: # a coxa desce até a barra ficar na altura pedida
        a,b_=40,95
        for _ in range(24):
            m=(a+b_)/2; q=quadril(c,baixo[0],m); S=ombros(c,q,incl_para(c,q,yb+adi)); a,b_=(m,b_) if S.z-math.sqrt(max(.02,alc**2-(yb-.02-S.y)**2))>zb else (a,m)
        baixo=(baixo[0],a)
    def est(e):
        k,t=mix(baixo[0],2,e),mix(baixo[1],3,e); q=quadril(c,k,t); i=incl_para(c,q,mix(yb+adi,-.012,e)) if zb else mix(72,1,su(e,0,1)); return q,i
    def f(e):
        if zb: # o joelho estica primeiro e o tronco levanta junto
            lo,hi=0,1
            q,i=est(e)
        else: q,i=est(e)
        S=ombros(c,q,i); y=mix(yb,-.155 if not obj else -.16,e) if zb else (mix(S.y if S.y>-.20 else -.20,-.155,e)); y=yb-.02 if zb else min(y,-.20 if obj else -.15); zz=S.z-math.sqrt(max(.02,alc**2-(y-S.y)**2)); c.pose({'pelve':q,'incl':i,'pesc':-i*.22,'cab':-i*.16,'braco':{'pega':(x,y,zz),'polegar':DENTRO,'polo':(.3,1,0)},'perna':pe(c,.13)}); obj.vai(c) if obj else setattr(b,'location',meio(c))
    return f
@ex('pulldown',['Pulldown com braços estendidos'],70,12,0,'Suba devagar, com os braços quase retos','Puxe a barra até as coxas, soltando o ar')
def _(c,mt):
    T=Torre(mt,(0,-1.0),(0,1,0),zp=2.1); P=Puxador(mt,'reta',.30)
    def f(e):
        a=mix(118,14,e); i=mix(22,10,e); empe(c,{'dirs':((.06,-sen(a),-cos(a)),(.02,-sen(a+9),-cos(a+9))),'polegar':DENTRO},incl=i,f=.985,y=.10); T.vai(P.vai(c,T.pol))
    return f
@ex('remada-maquina',['Remada na máquina'],125,16,0,'Volte devagar até esticar os braços','Puxe juntando as escápulas, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); z=q.z-(.1 if F else .085); caixa((0,.03,z-.0375),(.33,.36,.075),mt['estofo'],ch=.025); cil((0,.02,z-.07),(0,.02,.03),.035,mt['ferro']); caixa((0,-.20,.90),(.24,.07,.30),mt['estofo'],ch=.025); cil((0,-.23,.88),(0,-.62,.88),.028,mt['ferro']); cil((0,-.62,1.5),(0,-.62,0),.035,mt['ferro']); cil((0,.2,.03),(0,-1.0,.03),.035,mt['ferro'])
    b=vazio(); b.location=(0,-1.02,0); ps,zt=pilha(mt,b); [cil((g*.22,-1.02,0),(g*.22,-1.02,1.5),.026,mt['ferro']) for g in (-1,1)]; caixa((0,-1.02,1.5),(.52,.09,.06),mt['ferro']); caixa((0,-1.02,.03),(.56,.3,.06),mt['ferro']); cil((0,-1.02,1.5),(0,-.62,1.5),.03,mt['ferro']); cil((0,-1.02,zt-.05),(0,-1.02,1.5),.0035,mt['cabo'])
    cil((-.30,-.62,1.46),(.30,-.62,1.46),.028,mt['ferro']); lv=[vara(.02,mt['placaA']) for _ in 'LR']; ho=[vara(.018,mt['borracha2']) for _ in 'LR']
    def f(e):
        S=ombros(c,q,0); G=V((.27,mix(S.y-math.sqrt((ALC(c)*.98)**2-.16**2),S.y-.17,e),mix(S.z-.15,S.z-.17,e))); senta(c,q,{'pega':G,'polegar':(-.25,0,1),'polo':(.35,.8,-.5),'clav':(0,mix(-10,10,e))},incl=2); ps.location=(0,0,mix(0,.28,e))
        for g,l,o,L in zip((1,-1),lv,ho,'LR'): k,x=c.centro[L],c.eixo[L]; estica(o,k-x*.07,k+x*.07); estica(l,(g*.30,-.62,1.46),k+x*.075)
    return f

# ======== OMBROS ========
macio=lambda e,a,b:su(e,a,b)**2*(3-2*su(e,a,b))
def desenvolver(c,mt,tipo,sentado=True,x0=.40,x1=.20,polo=(.9,-.35,-.5)):
    if sentado: q=V((0,0,.56)); banco(mt,q,80); i=-9
    else: q=V((0,.0,ALT(c))); i=-3
    obj=Halteres(mt) if tipo=='halter' else barra(mt); S=ombros(c,q,i)
    def f(e):
        zt=S.z+math.sqrt((ALC(c)*.985)**2-(x1-.209)**2); G=V((mix(x0,x1,e),mix(mix(S.y-.145,S.y-.185,macio(e,0,.26)),S.y-.01,macio(e,.46,1)) if tipo=='barra' else mix(S.y-.05,S.y-.01,e),mix(S.z+.09,zt,e))); br={'pega':G,'polegar':DENTRO,'polo':polo if tipo=='halter' else tuple(V((.16,-.24,-1)).lerp(V((.5,-.62,-.5)),macio(e,0,.7))),'clav':(mix(0,-12,e),0)}
        senta(c,q,br,incl=i) if sentado else empe(c,br,incl=i); obj.vai(c) if tipo=='halter' else setattr(obj,'location',meio(c))
    return f
@ex('desenvolvimento-halteres',['Desenvolvimento com halteres','Desenvolvimento sentado com halteres'],28,14,0,'Desça até a altura das orelhas','Empurre para cima, soltando o ar')
def _(c,mt): return desenvolver(c,mt,'halter')
@ex('desenvolvimento-pe',['Desenvolvimento militar em pé'],30,10,0,'Desça até a parte de cima do peito','Empurre para cima, soltando o ar')
def _(c,mt): return desenvolver(c,mt,'barra',False,.34,.34)
@ex('desenvolvimento-barra',['Desenvolvimento com barra'],30,14,0,'Desça até a parte de cima do peito','Empurre para cima, soltando o ar')
def _(c,mt): return desenvolver(c,mt,'barra',True,.35,.35)
@ex('desenvolvimento-pe-halteres',['Desenvolvimento em pé com halteres'],28,10,0,'Desça até a altura das orelhas','Empurre para cima, soltando o ar')
def _(c,mt): return desenvolver(c,mt,'halter',False)
def elevar(c,mt,lado,ang=(10,88),obj=None,incl=2,sentado=False):
    h=obj or Halteres(mt,r=.052,l=.13)
    if sentado: z=.56-(.1 if F else .085); caixa((0,.06,z-.0375),(.34,.42,.075),mt['estofo'],ch=.025); cil((0,.06,z-.07),(0,.06,.03),.035,mt['ferro']); cil((-.22,.06,.03),(.22,.06,.03),.03,mt['ferro']); cil((0,-.16,.03),(0,.28,.03),.03,mt['ferro'])
    def f(e):
        a=mix(ang[0],ang[1],e)
        if lado=='lado': d=(sen(a),-.20,-cos(a)); d2=(sen(a-5),-.32,-cos(a-5)); k=(-cos(a)*.0,-1,0)
        else: d=(.04,-sen(a),-cos(a)); d2=(-.02,-sen(a),-cos(a)); k=DENTRO
        br={'dirs':(d,d2),'polegar':k,'clav':(mix(0,-5,e),0)}; senta(c,V((0,.04,.56)),br,incl=incl) if sentado else empe(c,br,incl=incl); h.vai(c)
    return f
@ex('elevacao-lateral',['Elevação lateral'],20,10,0,'Desça devagar, sem soltar o peso','Suba até a altura dos ombros, soltando o ar')
def _(c,mt): return elevar(c,mt,'lado')
@ex('elevacao-lateral-sentado',['Elevação lateral sentado'],24,12,0,'Desça devagar, sem soltar o peso','Suba até a altura dos ombros, soltando o ar')
def _(c,mt): return elevar(c,mt,'lado',(12,88),sentado=True)
@ex('elevacao-frontal',['Elevação frontal','Elevação frontal dupla'],48,10,0,'Desça devagar, sem balançar','Suba até a altura dos ombros, soltando o ar')
def _(c,mt): return elevar(c,mt,'frente',(14,90))
@ex('crucifixo-inverso',['Crucifixo inverso com halteres'],30,16,0,'Desça devagar, sem balançar','Abra os braços, juntando as escápulas')
def _(c,mt):
    q=quadril(c,12,22); h=Halteres(mt,r=.052,l=.13)
    def f(e):
        a=mix(8,84,e); d=(sen(a),-.06,-cos(a)); d2=(sen(a-14),-.16,-cos(a-14)); c.pose({'pelve':q,'incl':66,'pesc':-14,'cab':-16,'braco':{'dirs':(d,d2),'polegar':FRENTE,'clav':(0,mix(-6,8,e))},'perna':pe(c,.15)}); h.vai(c)
    return f
def encolher(c,mt,obj,x,y):
    def f(e):
        cl=mix(3,-15,e); empe(c,{'dirs':((.05,y*.6,-1),(.05,y,-1)) if x else ((LX,-.02,-1),(LX-.04,-.10,-1)),'polegar':DENTRO if x else FRENTE,'clav':(cl,0)},incl=2); obj.vai(c) if hasattr(obj,'vai') else setattr(obj,'location',meio(c))
    return f
@ex('encolhimento',['Encolhimento de ombros'],152,10,0,'Desça os ombros devagar','Suba os ombros até as orelhas',incha=.006)
def _(c,mt): return encolher(c,mt,Halteres(mt),0,0)
@ex('encolhimento-barra',['Encolhimento com barra'],152,10,0,'Desça os ombros devagar','Suba os ombros até as orelhas',incha=.006)
def _(c,mt): return encolher(c,mt,barra(mt),1,-.27)
@ex('remada-alta',['Remada alta'],30,10,0,'Desça devagar até esticar os braços','Puxe até o peito, com os cotovelos para cima')
def _(c,mt):
    b=barra(mt,'reta',((.11,.03),)); q=V((0,0,ALT(c))); S=ombros(c,q,2)
    def f(e): G=V((.17,mix(-.235,-.20,e),mix(S.z-ALC(c)*(.93 if F else .95),S.z-.10,e))); empe(c,{'pega':G,'polegar':DENTRO,'polo':(1,-.1,mix(.0,.45,e)),'clav':(mix(0,-8,e),0),'punhoG':0},incl=2); b.location=meio(c)
    return f
@ex('face-pull',['Face pull'],62,12,0,'Volte devagar até esticar os braços','Puxe a corda até o rosto, abrindo os cotovelos')
def _(c,mt):
    T=Torre(mt,(0,-1.25),(0,1,0),zp=1.62); P=Puxador(mt,'corda'); q=V((0,.10,ALT(c,.985))); S=ombros(c,q,-3)
    def f(e): G=V((mix(.05,.24,e),mix(S.y-ALC(c)*.95,S.y-.14,e),mix(S.z+.10,S.z+.15,e))); empe(c,{'pega':G,'polegar':(mix(-.1,.25,e),mix(0,.35,e),1),'polo':(1,mix(-.1,.4,e),mix(-.4,.05,e)),'clav':(0,mix(-8,10,e))},incl=-3,f=.985,y=.10); T.vai(P.vai(c,T.pol))
    return f
@ex('elevacao-lateral-polia',['Elevação lateral na polia'],20,10,0,'Desça devagar, controlando o cabo','Suba até a altura do ombro, soltando o ar')
def _(c,mt):
    T=Torre(mt,(-.95,-.34),(1,0,0),zp=.16); P=Puxador(mt,'alca')
    def f(e):
        a=mix(-8,86,e); empe(c,{'L':{'dirs':((sen(max(a,2)),-.22,-cos(a)),(sen(a-6),-.38,-cos(a-6))),'polegar':FRENTE},'R':{'dirs':((.35,.25,-1),(-.62,-.45,-.35)),'mao':((-.5,-.8,-.3),(0,-.3,1)),'dedos':(15,25,10)}},incl=2); T.vai(P.vai(c,T.pol,'L'))
    return f
# ======== BÍCEPS ========
def roscar(c,mt,obj,x,pol,ang=(14,140),abre=(0,0),corpo=None,up=(-.02,-.13)):
    def f(e):
        g=mix(ang[0],ang[1],e); d1=(abre[0],-mix(-up[0],-up[1],e),-1); d2=(x*(1 if e<2 else 1),-sen(g),-cos(g)); br={'dirs':(d1,d2),'polegar':pol}; (corpo or (lambda b:empe(c,b)))(br)
        obj.vai(c) if hasattr(obj,'vai') else setattr(obj,'location',meio(c))
    return f
@ex('rosca-barra',['Rosca direta com barra'],32,8,0,'Desça devagar, sem balançar','Suba com o cotovelo parado, soltando o ar',incha=.013)
def _(c,mt): return roscar(c,mt,barra(mt,'reta',((.13,.04),)),.06,FORA,(20,138),(.06,0))
@ex('rosca-w',['Rosca com barra W'],32,8,0,'Desça devagar, sem balançar','Suba com o cotovelo parado, soltando o ar',incha=.013)
def _(c,mt): return roscar(c,mt,barra(mt,'w',((.13,.04),)),-.06,(.95,0,.30),(22,138),(.06,0))
@ex('rosca-martelo',['Rosca martelo'],30,8,0,'Desça devagar, sem balançar','Suba com os polegares para cima, soltando o ar',incha=.012)
def _(c,mt):
    h=Halteres(mt)
    def f(e): g=mix(10,138,e); d2=V((.05,-sen(g),-cos(g))); empe(c,{'dirs':((LX+.02,-mix(0,.12,e),-1),d2),'polegar':(0,-cos(g),sen(g))}); h.vai(c)
    return f
@ex('rosca-polia',['Rosca na polia'],62,10,0,'Desça devagar, com o cotovelo parado','Suba a barra, soltando o ar',incha=.013)
def _(c,mt):
    T=Torre(mt,(0,-1.05),(0,1,0),zp=.16); P=Puxador(mt,'reta',.25); r=roscar(c,mt,P.o,.03,FORA,(26,138),(.05,0))
    def f(e): r(e); T.vai(P.vai(c,T.pol))
    return f
@ex('rosca-inclinada',['Rosca inclinada'],38,16,0,'Desça devagar até esticar os braços','Suba com o cotovelo parado, soltando o ar',incha=.013)
def _(c,mt):
    q=V((0,0,.52)); banco(mt,q,55); return roscar(c,mt,Halteres(mt),.34 if F else .10,FORA,(4,132),(.30 if F else .16,0),lambda b:deita(c,q,55,b),up=(-.0,-.06))
@ex('rosca-concentrada',['Rosca concentrada'],38,14,0,'Desça devagar até quase esticar','Suba apertando o bíceps, soltando o ar',incha=.013)
def _(c,mt):
    q=V((0,.10,.52)); z=q.z-(.1 if F else .085); caixa((0,.12,z-.0375),(.50,.34,.075),mt['estofo'],ch=.025); [cil((g*.2,.12,z-.07),(g*.2,.12,.03),.028,mt['ferro']) for g in (-1,1)]; h=Halteres(mt,'L')
    def f(e):
        g=mix(12,122 if F else 114,e); c.pose({'pelve':q,'incl':47,'pesc':-6,'cab':4,'braco':{'L':{'dirs':((-.10,mix(-.10,-.14,e),-1),(-.10-.42*sen(g),-sen(g)*.82,-cos(g))),'polegar':(.82,-.42,0)},'R':{'punho':(.27,-.34,.60),'polo':(1,.2,.2),'mao':((-.2,-.9,-.35),(-.9,.2,.2)),'dedos':(20,25,5)}},'perna':{'torn':(.34,-.36,c.calc),'polo':(.5,-1,1),'ponta':(.45,-1,0)}}); h.vai(c)
    return f
@ex('rosca-scott',['Rosca Scott'],48,14,0,'Desça devagar até quase esticar','Suba sem tirar o braço do apoio',incha=.013)
def _(c,mt):
    q=V((0,.02,.56)); z=q.z-(.1 if F else .085); caixa((0,.05,z-.0375),(.34,.34,.075),mt['estofo'],ch=.025); cil((0,.05,z-.07),(0,.05,.03),.035,mt['ferro']); b=barra(mt,'w',((.13,.04),)); i=14; S=ombros(c,q,i); u=V((0,-.72,-.69)).normalized(); nr=V((0,-.69,.72)); p=S+u*.20-nr*.085; caixa(p,(.56,.05,.34),mt['estofo'],(math.degrees(math.atan2(u.z,-u.y))*-1+180 if 0 else -46,0,0),ch=.02) if 0 else None
    o=caixa((0,0,0),(.56,.34,.055),mt['estofo'],ch=.022); o.location=p; o.rotation_euler=(rad(43.8),0,0); cil(p-nr*.03+V((0,-.085,-.07)),(0,p.y-.15,.03),.035,mt['ferro']); cil((0,.2,.03),(0,-.75,.03),.035,mt['ferro']); [cil((-.24,y,.03),(.24,y,.03),.03,mt['ferro']) for y in (.2,-.75)]
    def f(e):
        a=mix(-38,66,e); d2=V((-.06,-cos(a),sen(a))); senta(c,q,{'dirs':((-.04,u.y,u.z),d2),'polegar':(.95,0,.30)},incl=i,perna={'torn':(.24,-.38,c.calc),'polo':(.5,-1,1),'ponta':(.3,-1,0)},pesc=6); b.location=meio(c)
    return f
# ======== TRÍCEPS ========
@ex('triceps-corda',['Tríceps na corda'],78,10,0,'Volte devagar, com o cotovelo parado','Empurre e abra a corda no final',incha=.011)
def _(c,mt):
    T=Torre(mt,(0,-.95),(0,1,0),zp=2.05,avanca=.28); P=Puxador(mt,'corda')
    def f(e): g=mix(108,16,e); d2=V((mix(-.22,.06,e),-sen(g),-cos(g))); empe(c,{'dirs':((.05,-.17,-1),d2),'polegar':(0,mix(0,-.5,e)-.0,1) if e<.2 else (0,-cos(g),sen(g))},incl=6,f=.985,y=.05); T.vai(P.vai(c,T.pol))
    return f
@ex('triceps-testa',['Tríceps testa'],58,24,1,'Desça até perto da testa, cotovelo parado','Estique os braços, soltando o ar',incha=.011)
def _(c,mt):
    q=V((0,0,.503 if not F else .520)); banco(mt,q,0); b=barra(mt,'w',((.13,.04),))
    def f(e): a=mix(-28,84,e); deita(c,q,0,{'dirs':((-.05,.14,1),(-.08,cos(a),sen(a))),'polegar':(-.95,-.0,-.30) if 0 else (-.95,.3*0,0)}); b.location=meio(c)
    return f,MIOLO if 0 else None
@ex('triceps-frances',['Tríceps francês','Tríceps francês sentado com halter'],118,12,0,'Desça o halter atrás da cabeça','Estique os braços para cima, soltando o ar',incha=.011)
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,82,comp=.52); h=halter(mt,.07,.15)
    def f(e):
        g=mix(124,26,e); d=V((-.20,.13 if F else .04,1)); d2=V((-.34,sen(g),cos(g))); concha(c,h,lambda w:senta(c,q,w,incl=-6),d,d2,mix(90,87,e),clav=(-14,0))
    return f
@ex('triceps-coice',['Tríceps coice'],66,12,0,'Volte devagar, com o cotovelo parado','Estique o braço para trás, soltando o ar',incha=.011)
def _(c,mt):
    q=quadril(c,14,26); h=Halteres(mt,r=.05,l=.125)
    def f(e):
        g=mix(-16,88,e); c.pose({'pelve':q,'incl':62,'pesc':-14,'cab':-16,'braco':{'dirs':((.10,.96,-.10),(.02,sen(g),-cos(g))),'polegar':(0,-cos(g),-sen(g))},'perna':pe(c,.15)}); h.vai(c)
    return f
@ex('mergulho-banco',['Mergulho no banco'],48,14,1,'Desça até o cotovelo fazer 90 graus','Empurre até esticar, soltando o ar',incha=.011)
def _(c,mt):
    zt=.445; caixa((0,.30,zt-.0375),(1.10,.30,.075),mt['estofo'],ch=.025); [cil((g*.42,.30,zt-.07),(g*.42,.30,.03),.028,mt['ferro']) for g in (-1,1)]; [cil((g*.42,.12,.03),(g*.42,.48,.03),.026,mt['ferro']) for g in (-1,1)]
    def f(e):
        zo=mix(zt+.13,zt+.50,e); i=mix(4,-4,e); y=mix(.02,.05,e); q=V((0,y,0)); q.z=zo-(ombros(c,q,i).z); c.pose({'pelve':q,'incl':i,'braco':{'punho':(.235,.215,zt+.075),'polo':(.25,1,.2),'mao':((.1,-1,-.35),(-1,-.1,0)),'dedos':(28,40,5),'clav':(mix(-9,2,e),0)},'perna':{'torn':(.13,-.725,.085),'polo':(.1,-.3,1),'ponta':(.15,-.5,.85),'dorso':(0,.85,.5)}})
    return f
@ex('paralelas',['Paralelas (peito)','Paralelas (tríceps)'],40,10,1,'Desça até o cotovelo fazer 90 graus','Empurre até esticar, soltando o ar')
def _(c,mt):
    zb=1.22
    for g in (-1,1):
        cil((g*.29,-.36,zb),(g*.29,.36,zb),.019,mt['aco'],32)
        for y in (-.34,.34): cil((g*.29,y,zb),(g*.33,y,0),.03,mt['ferro'])
        cil((g*.33,-.5,.03),(g*.33,.5,.03),.03,mt['ferro'])
    cil((-.33,.48,.03),(.33,.48,.03),.03,mt['ferro'])
    def f(e):
        i=mix(24,10,e); zo=mix(zb+.17,zb+.50,e); q=V((0,.10,0)); q.z=zo-ombros(c,q,i).z; c.pose({'pelve':q,'incl':i,'pesc':-6,'braco':{'pega':(.29,-.03,zb),'polegar':FRENTE,'polo':(.45,1,.3),'punhoG':0},'perna':{'torn':(.08,q.y+.42,q.z-.55),'polo':(.1,-1,-.3),'ponta':(.05,.9,-.5),'dorso':(0,-.5,-.9)}})
    return f

# ======== PERNAS ========
def agachar(c,mt,obj,fundo=(33,88),x=.17,barra_em='costas',ponta=(.35,-1,0),joelho=None,yb=-.06,alto=(2,4),polo=(.45,-1,0)):
    def f(e):
        k,t=mix(fundo[0],alto[0],e),mix(fundo[1],alto[1],e); q=quadril(c,k,t); des={'costas':V((0,.092,.072) if F else (0,.082,.076)),'frente':V((0,-.135,.02)),'peito':V((0,-.225,-.06)),None:V((0,-.03,-.1))}[barra_em]
        a,b=-8,80
        for _ in range(22):
            m=(a+b)/2; p=V(q)+Matrix.Rotation(rad(m),3,'X')@(V((0,-.022,c.torax))+des); a,b=(m,b) if p.y>(yb+.03*e if barra_em=='costas' else yb) else (a,m)
        i=a; R=Matrix.Rotation(rad(i),3,'X'); G=V(q)+R@(V((0,-.022,c.torax))+des)
        if barra_em=='costas': br={'pega':(.36,G.y+.005,G.z),'polegar':DENTRO,'polo':(.3,.35,-1)}
        elif barra_em=='frente': br={'pega':(.25,G.y-.005,G.z),'polegar':DENTRO,'polo':(.25,-1,-.25),'punhoG':0}
        elif barra_em=='peito': br={'pega':(.055,G.y,G.z),'polegar':CIMA,'polo':(.5,-.2,-1)}
        else: br={'dirs':((.12,-.95,-.30*e-.05),(-.25,-1,.05)),'mao':((-.4,-1,0),(0,0,1)),'dedos':(10,15,8)}
        c.pose({'pelve':q,'incl':i,'pesc':-i*.25,'cab':-i*.2,'braco':br,'perna':pe(c,x,polo=polo,ponta=ponta)})
        if obj=='halter': h.vai(c)
        elif obj=='goblet': m=meio(c); g.location=m+V((0,0,-.07)); gira(g,CIMA)
        elif obj: obj.location=G
    h=Halteres(mt) if obj=='halter' else None; g=halter(mt,.07,.14) if obj=='goblet' else None
    return f
@ex('agachamento',['Agachamento livre','Agachamento profundo com barra'],42,10,1,'Desça como se fosse sentar, costas retas','Empurre o chão e suba, soltando o ar')
def _(c,mt): return agachar(c,mt,barra(mt))
@ex('agachamento-frontal',['Agachamento frontal'],42,10,1,'Desça com o tronco reto','Empurre o chão e suba, soltando o ar')
def _(c,mt): return agachar(c,mt,barra(mt),barra_em='frente',fundo=(36,88))
@ex('agachamento-goblet',['Agachamento goblet'],42,10,1,'Desça com o halter junto do peito','Empurre o chão e suba, soltando o ar')
def _(c,mt): return agachar(c,mt,'goblet',barra_em='peito',fundo=(35,90),x=.19,yb=-.16)
@ex('agachamento-sem-peso',['Agachamento livre sem peso'],42,10,1,'Desça como se fosse sentar, costas retas','Empurre o chão e suba, soltando o ar')
def _(c,mt): return agachar(c,mt,None,barra_em=None,fundo=(33,88),yb=-.03)
@ex('agachamento-halteres',['Agachamento com halteres'],42,10,1,'Desça como se fosse sentar, costas retas','Empurre o chão e suba, soltando o ar')
def _(c,mt):
    h=Halteres(mt)
    def f(e):
        q=quadril(c,mix(32,2,e),mix(82,4,e)); i=mix(30,0,e); S=ombros(c,q,i); z=S.z-math.sqrt((ALC(c)*(.965 if F else .985))**2-.09**2); c.pose({'pelve':q,'incl':i,'pesc':-i*.25,'cab':-i*.2,'braco':{'pega':(.33,S.y-.01,z),'polegar':FRENTE,'polo':(.3,1,0)},'perna':pe(c,.13,polo=(.15,-1,0),ponta=(.2,-1,0))}); h.vai(c)
    return f
def smith(mt,y):
    for g in (-1,1): cil((g*.66,y,0),(g*.66,y,2.1),.02,mt['aco']); cil((g*.72,y+.16,0),(g*.72,y+.16,2.12),.032,mt['ferro']); cil((g*.66,y,2.1),(g*.72,y+.16,2.1),.026,mt['ferro']); cil((g*.72,-.45,.03),(g*.72,y+.45,.03),.03,mt['ferro'])
    cil((-.72,y+.16,2.1),(.72,y+.16,2.1),.032,mt['ferro'])
    b=movel(); cil((-.86,0,0),(.86,0,0),.0145,mt['aco'],32,0,b)
    for g in (-1,1): cil((g*.60,0,0),(g*.70,0,0),.034,mt['ferro'],32,.004,b); disco(g*.775,.205,.045,b,mt); disco(g*.827,.15,.035,b,mt)
    return b
@ex('agachamento-smith',['Agachamento no Smith'],42,10,1,'Desça com os pés um pouco à frente','Empurre o chão e suba, soltando o ar')
def _(c,mt):
    yb=.10; b=smith(mt,yb); des=V((0,.092,.072) if F else (0,.082,.076))
    def f(e):
        q=quadril(c,mix(14,-4,e),mix(86,8,e)); i=6
        for _ in range(3): R=Matrix.Rotation(rad(i),3,'X'); G=V(q)+R@(V((0,-.022,c.torax))+des); i+=math.degrees((G.y-yb)/c.torax)
        R=Matrix.Rotation(rad(i),3,'X'); G=V(q)+R@(V((0,-.022,c.torax))+des); c.pose({'pelve':q,'incl':i,'pesc':-i*.3,'cab':-i*.2,'braco':{'pega':(.36,G.y+.005,G.z),'polegar':DENTRO,'polo':(.3,.35,-1)},'perna':pe(c,.16,polo=(.4,-1,0),ponta=(.3,-1,0))}); b.location=G
    return f
def afundar(c,mt,obj,yf=-.40,yt=.46,banco_=False):
    h=Halteres(mt) if obj=='halter' else barra(mt) if obj=='barra' else smith(mt,.02+.043+(.015 if F else 0)) if obj=='smith' else None
    if banco_: caixa((0,.70,.395),(.62,.30,.075),mt['estofo'],ch=.025); [cil((g*.22,.70,.36),(g*.22,.70,.03),.028,mt['ferro']) for g in (-1,1)]; [cil((g*.22,.55,.03),(g*.22,.85,.03),.026,mt['ferro']) for g in (-1,1)]
    def f(e):
        alt=mix(.50 if banco_ else .55,(.77 if F else .79) if banco_ else (.825 if F else .845),e); q=V((0,mix(.02,.02,e),alt)); i=8 if banco_ else 3; S=ombros(c,q,i)
        tr={'torn':(.11,.665,.50),'polo':(.05,-.6,-1),'ponta':(0,.85,-.5),'dorso':(0,-.5,-.85)} if banco_ else {'torn':(.11,yt,.205),'polo':(.05,-.6,-1),'ponta':(0,-.42,-.9),'dorso':(0,-.9,.42)}
        if obj=='halter': br={'pega':(.32,S.y-.01,S.z-math.sqrt((ALC(c)*.99)**2-.08**2)),'polegar':FRENTE,'polo':(.3,1,0)}
        elif obj in ('barra','smith'): G=V(q)+Matrix.Rotation(rad(i),3,'X')@V((0,.068 if F else .053,c.torax-.03)); br={'pega':(.36,G.y+.005,G.z),'polegar':DENTRO,'polo':(.3,.35,-1)}; h.location=G
        else: br={'punho':(.19,S.y-.06,S.z-.42),'polo':(1,.6,0),'mao':((-.4,-.3,-1),(0,-1,0)),'dedos':(15,20,8)}
        c.pose({'pelve':q,'incl':i,'braco':br,'perna':{'L':{'torn':(.11,yf-(.08 if banco_ else 0),c.calc),'polo':(.05,-1,.3),'ponta':(.08,-1,0)},'R':tr}})
        if obj=='halter': h.vai(c)
    return f
@ex('afundo',['Afundo','Passada'],50,10,1,'Desça até o joelho de trás quase tocar o chão','Empurre com o pé da frente, soltando o ar')
def _(c,mt): return afundar(c,mt,'halter')
@ex('afundo-barra',['Afundo com barra','Passada com barra'],50,10,1,'Desça até o joelho de trás quase tocar o chão','Empurre com o pé da frente, soltando o ar')
def _(c,mt): return afundar(c,mt,'barra')
@ex('passada-sem-peso',['Passada andando sem peso'],50,10,1,'Desça até o joelho de trás quase tocar o chão','Empurre com o pé da frente, soltando o ar')
def _(c,mt): return afundar(c,mt,None)
@ex('bulgaro',['Agachamento búlgaro'],52,10,1,'Desça com o peso na perna da frente','Empurre com o pé da frente, soltando o ar')
def _(c,mt): return afundar(c,mt,'halter',banco_=True)
def cadeira(mt,q,th=78,comp=.66):
    z=q.z-(.1 if F else .085); banco(mt,q,th,comp=comp,pe=False,assento=False); caixa((0,q.y-.14,z-.0375),(.40,.42,.075),mt['estofo'],ch=.025)
    for y in (q.y-.22,q.y+.16): [cil((g*.20,y,z-.07),(g*.20,y,.03),.028,mt['ferro']) for g in (-1,1)]
    for g in (-1,1): cil((g*.20,q.y-.42,.03),(g*.20,q.y+.48,.03),.028,mt['ferro']); cil((g*.25,q.y-.10,z+.05),(g*.25,q.y+.06,z+.05),.016,mt['borracha2']); cil((g*.25,q.y-.02,z+.05),(g*.25,q.y-.02,z-.07),.013,mt['ferro'])
    cil((0,q.y+.20,.10),(0,q.y+.20,z-.05),.026,mt['ferro']); return z
SEGURA=lambda q,z:{'pega':(.25,q.y-.03,z+.05),'polegar':FRENTE,'polo':(.5,1,0)}
def perna_cadeira(c,mt,a0,a1,frente,uni=False):
    q=V((0,0,.62)); z=cadeira(mt,q); ps,_z=maquina(mt,.50); lc=(c.J['Shin_L']-c.J['Thigh_L']).length; lp=(c.J['Foot_L']-c.J['Shin_L']).length; jo=q+V((0,-lc*.995,.035)); lev=vara(.022,mt['placaA']); rol=movel(); cil((-.20,0,0),(.20,0,0),.048,mt['estofo'],40,.01,rol)
    cil((-.30,jo.y,jo.z),(-.22,jo.y,jo.z),.05,mt['ferro'],40,.005); cil((-.27,jo.y,jo.z),(-.20,q.y-.28,z-.05),.022,mt['ferro'])
    if not frente: cil((-.20,jo.y+.16,jo.z+.125),(.20,jo.y+.16,jo.z+.125),.05,mt['estofo'],40,.01); cil((-.27,jo.y+.16,jo.z+.125),(-.27,jo.y,jo.z),.018,mt['ferro']); cil((-.27,jo.y+.16,jo.z+.125),(-.18,jo.y+.16,jo.z+.125),.015,mt['ferro'])
    def f(e):
        a=mix(a0,a1,e); d=V((0,-sen(a),-cos(a))); n=V((0,-cos(a),sen(a))); T=jo+d*lp; pl={'torn':(.13,T.y,T.z),'polo':(.05,-.35,1),'ponta':tuple(n*.9+d*(.5 if frente else .25)+V((.1,0,0))),'dorso':tuple(-d*.9+n*.5)}; senta(c,q,SEGURA(q,z),incl=-11,perna={'L':pl,'R':{'torn':(.13,jo.y+lp*.36,jo.z-lp*.93),'polo':(.05,-.35,1),'ponta':(.1,-.9,-.40),'dorso':(0,-.4,.9)}} if uni else pl); rol.location=T-d*.045+n*((.092 if frente else -.088)); estica(lev,(-.27,jo.y,jo.z),(-.27,rol.location.y,rol.location.z)); ps.location=(0,0,mix(0,.3,e))
    cil((-.28,0,0),(-.19,0,0),.014,mt['ferro'],20,0,rol); return f
@ex('extensora',['Cadeira extensora'],52,14,0,'Desça devagar, sem soltar o peso','Estique os joelhos, soltando o ar')
def _(c,mt): return perna_cadeira(c,mt,-8,82,True)
@ex('flexora-sentado',['Cadeira flexora'],52,14,0,'Volte devagar até quase esticar','Dobre os joelhos puxando para baixo')
def _(c,mt): return perna_cadeira(c,mt,80,-18,False)
@ex('mesa-flexora',['Mesa flexora'],58,20,0,'Desça devagar até quase esticar','Dobre os joelhos trazendo o rolo ao bumbum')
def _(c,mt):
    zt=.62; q=V((0,0,zt+.115)); lc=(c.J['Shin_L']-c.J['Thigh_L']).length; lp=(c.J['Foot_L']-c.J['Shin_L']).length; caixa((0,-.19,zt-.0375),(.44,1.16,.075),mt['estofo'],ch=.025); caixa((0,-.19,zt-.09),(.30,1.0,.03),mt['ferro'],ch=.006)
    for y in (-.62,.28): [cil((g*.16,y,zt-.1),(g*.16,y,.03),.028,mt['ferro']) for g in (-1,1)]; cil((-.28,y,.03),(.28,y,.03),.028,mt['ferro'])
    b=vazio(); b.location=(0,-.95,0); ps,z=pilha(mt,b); [cil((g*.22,-.95,0),(g*.22,-.95,1.3),.026,mt['ferro']) for g in (-1,1)]; caixa((0,-.95,1.3),(.52,.09,.06),mt['ferro']); caixa((0,-.95,.03),(.56,.3,.06),mt['ferro']); cil((0,-.95,z-.05),(0,-.95,1.3),.0035,mt['cabo']); cil((0,-.95,.03),(0,.3,.03),.03,mt['ferro'])
    jo=q+V((0,lc*.995,-.02)); lev=vara(.022,mt['placaA']); rol=movel(); cil((-.20,0,0),(.20,0,0),.048,mt['estofo'],40,.01,rol); cil((-.28,0,0),(-.19,0,0),.014,mt['ferro'],20,0,rol); cil((-.30,jo.y,jo.z),(-.22,jo.y,jo.z),.05,mt['ferro'],40,.005); cil((-.27,jo.y,jo.z),(-.16,.28,zt-.1),.022,mt['ferro'])
    for g in (-1,1): cil((g*.24,-.62,zt-.06),(g*.24,-.76,zt-.06),.017,mt['borracha2']); cil((g*.24,-.64,zt-.06),(g*.16,-.60,zt-.08),.014,mt['ferro'])
    def f(e):
        a=mix(4,112,e); d=V((0,cos(a),sen(a))); n=V((0,-sen(a),cos(a))); T=jo+d*lp; c.pose({'pelve':q,'incl':88,'pesc':-8,'cab':-10,'braco':{'pega':(.24,-.70,zt-.06),'polegar':(0,-1,0),'polo':(1,.1,-.25)},'perna':{'torn':(.12,T.y,T.z),'polo':(.05,0,-1),'ponta':tuple(-n*.75+d*.55),'dorso':tuple(-d*.75-n*.55)}}); rol.location=T-d*.03+n*.088; estica(lev,(-.27,jo.y,jo.z),(-.27,rol.location.y,rol.location.z)); ps.location=(0,0,mix(0,.3,e))
    return f
@ex('hack',['Agachamento hack'],52,12,1,'Desça até o joelho fazer 90 graus','Empurre a plataforma, soltando o ar')
def _(c,mt):
    an=58; u=V((0,cos(an),sen(an))); n=V((0,-sen(an),cos(an))); base=V((0,-.02,.30)); tr=base-u*.0
    for g in (-1,1):
        a=base-n*.24+V((g*.34,0,0)); t_=a+u*1.55; cil(a,t_,.03,mt['ferro']); cil(t_,(g*.34,t_.y+.02,0),.03,mt['ferro']); cil((g*.34,-.5,.03),(g*.34,t_.y+.1,.03),.03,mt['ferro'])
    pl=V((0,-.27,.17)); caixa(pl,(.66,.52,.035),mt['placaA'],(-(90-an)-0,0,0),ch=.008); cil((-.34,-.45,.05),(.34,-.45,.05),.03,mt['ferro']); [cil((g*.28,-.27,.15),(g*.34,-.27,.03),.025,mt['ferro']) for g in (-1,1)]
    fx=Matrix.Rotation(rad(-(90-an)),3,'X'); np_=fx@V((0,0,1)); fr=fx@V((0,-1,0)); T=pl+np_*(.0175+c.calc)-fr*.05
    car=movel(); car.rotation_euler=(rad(an),0,0) # y local = u, z local = n
    caixa((0,.34,0),(.40,.80,.07),mt['estofo'],ch=.025,pai=car); caixa((0,.34,-.06),(.50,.84,.04),mt['ferro'],ch=.006,pai=car); caixa((0,.80,.0),(.24,.16,.07),mt['estofo'],ch=.02,pai=car)
    for g in (-1,1): caixa((g*.17,.575,.14),(.11,.07,.24),mt['estofo'],ch=.025,pai=car); cil((g*.27,.69,.0),(g*.27,.69,.27),.014,mt['ferro'],20,0,car); cil((g*.2,.66,-.10),(g*.60,.66,-.10),.022,mt['aco'],30,0,car); disco(g*.43,.20,.045,car,mt); disco(g*.48,.20,.045,car,mt)
    L=c.perna
    def f(e):
        d=mix(.50,L*.985,e); lat=.115; k=T+np_*0; q=T+u*math.sqrt(d*d-lat**2)-n*lat*0+(-n)*lat; q.x=0; car.location=q-n*(DOR+.035); c.pose({'pelve':q,'incl':-(90-an),'braco':{'pega':tuple(q+u*.69+n*(.175-DOR)+V((.27,0,0))),'polegar':tuple(n),'polo':(.9,-.5,-.8)},'perna':{'torn':(.15,T.y,T.z),'polo':(.35,-1,.35),'ponta':tuple(fr+V((.25,0,0))),'dorso':tuple(np_)}})
    return f
# ======== GLÚTEOS ========
def quadril_cima(c,mt,obj,apoio=True,uni=False):
    zb=.42 if apoio else .0; b=barra(mt) if obj else None
    if apoio: caixa((0,.20,zb-.0375),(1.15,.32,.075),mt['estofo'],ch=.025); [cil((g*.42,.20,zb-.07),(g*.42,.20,.03),.028,mt['ferro']) for g in (-1,1)]; [cil((g*.42,.04,.03),(g*.42,.36,.03),.026,mt['ferro']) for g in (-1,1)]
    anc=V((0,.06,zb+.02)) if apoio else V((0,.0,.0)); k=c.torax*.80 if apoio else c.torax*.92; dd=DOR+.0
    def f(e):
        th=mix(38,-1,e) if apoio else mix(0,-29,e) # inclinação: ombros acima (+) ou abaixo (-) do quadril
        enc,tr=V((0,cos(th),sen(th))),V((0,-sen(th),cos(th)))
        q=anc+tr*(dd+(.012 if apoio else (.05 if F else .05)+(.055 if F else .03)*e))-enc*k; lat=.34
        pn={'torn':(.16,(-.84 if apoio else -.72) if apoio else q.y*0-.79,c.calc),'polo':(.15,-.4,1),'ponta':(.2,-1,0)}
        if b: G=q+tr*.155-enc*.03; b.location=G; br={'pega':(.33,G.y,G.z),'polegar':DENTRO,'polo':(1,.2,-.2)}
        else: br={'dirs':((.35,-.95,-.10 if e<2 else 0),(.12,-1,0)),'mao':((0,-1,-.02),(-1,0,0)),'dedos':(4,4,5)}
        if b is None: S=ombros(c,q,-90+th); br={'punho':(.34,S.y-.47,.055),'polo':(1,0,.2),'mao':((0,-1,-.1),(-1,0,0)),'dedos':(4,4,5)}
        pr=dict(pn)
        if uni: R_=c.J; h_=q+V((-.1,0,0)); dd_=(enc*-1); pr['R']={'torn':tuple(V((.13,q.y,q.z))+V((0,-cos(mix(20,29,e)),sen(mix(20,29,e))))*c.perna*.97),'polo':(0,-.3,1),'ponta':(.05,-.5,.85),'dorso':(0,.85,.5)}
        c.pose({'pelve':q,'incl':-90+th,'pesc':mix(10,32,e) if apoio else mix(0,20,e),'cab':mix(6,18,e) if apoio else mix(0,8,e),'braco':br,'perna':pr})
    return f
@ex('elevacao-pelvica',['Elevação pélvica'],70,12,0,'Desça o quadril devagar','Suba o quadril apertando o bumbum')
def _(c,mt): return quadril_cima(c,mt,True)
@ex('ponte',['Ponte de glúteo no chão'],70,16,0,'Desça o quadril devagar','Suba o quadril apertando o bumbum')
def _(c,mt): return quadril_cima(c,mt,False,False)
@ex('ponte-unilateral',['Ponte unilateral'],70,16,0,'Desça o quadril devagar','Suba o quadril apertando o bumbum')
def _(c,mt): return quadril_cima(c,mt,False,False,True)
def coxas(c,mt,a0,a1,fora):
    q=V((0,0,.58)); z=cadeira(mt,q); ps,_z=maquina(mt,.50); lc=(c.J['Shin_L']-c.J['Thigh_L']).length; lp=(c.J['Foot_L']-c.J['Shin_L']).length; P=[movel() for _ in 'LR']; B=[vara(.02,mt['placaA']) for _ in 'LR']; A=[vara(.016,mt['borracha2']) for _ in 'LR']
    for g,p in zip((1,-1),P): caixa((g*(.078 if fora else -.078),.0,.0),(.05,.22,.16),mt['estofo'],ch=.02,pai=p)
    cil((-.12,q.y-.34,z-.11),(.12,q.y-.34,z-.11),.03,mt['ferro'])
    def f(e):
        a=mix(a0,a1,e); J=V((.108+lc*sen(a),-lc*cos(a),q.z+.015)); T=V((J.x+.02,J.y-.02,J.z-lp*.985)); senta(c,q,SEGURA(q,z),incl=-11,perna={'torn':tuple(T),'polo':(sen(a),-cos(a),.9),'ponta':(sen(a)*.8+.05,-1,.02)}); ps.location=(0,0,mix(0,.26,e))
        for g,p,b,l in zip((1,-1),P,B,A): k=V((g*(J.x-.10*sen(a)),J.y+.10*cos(a),J.z)); p.location=k; p.rotation_euler=(0,0,-g*rad(a)); estica(b,(g*.10,q.y-.34,z-.11),(k.x+g*(.12 if fora else -.12)*cos(a),k.y,z-.11)); estica(l,(k.x+g*(.12 if fora else -.12)*cos(a),k.y,z-.13),(k.x+g*(.105 if fora else -.105)*cos(a),k.y,k.z+.03))
    return f
@ex('abdutora',['Cadeira abdutora'],68,20,0,'Feche devagar, sem soltar o peso','Abra as pernas, soltando o ar')
def _(c,mt): return coxas(c,mt,3,36,True)
@ex('adutora',['Cadeira adutora'],22,20,0,'Abra devagar, sem soltar o peso','Feche as pernas, soltando o ar')
def _(c,mt): return coxas(c,mt,38,6,False)
@ex('gluteo-polia',['Glúteo na polia'],68,10,0,'Volte a perna devagar','Leve a perna para trás, apertando o bumbum')
def _(c,mt):
    T=Torre(mt,(0,-.70 if F else -.76),(0,1,0),zp=.16,h=1.9); tz=movel(); cil((0,0,-.03),(0,0,.03),.052,mt['estofo'],40,.01,tz)
    def f(e):
        a=mix(-12,38,e); i=mix(14,24,e); q=V((0,-.06,ALT(c,.99)+.0)); t=q+V((0,sen(a),-cos(a)))*c.perna*.985; S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'pesc':-6,'cab':-8,'braco':{'pega':(.235,-.665 if F else -.725,1.10),'polegar':CIMA,'polo':(.5,.2,-1)},'perna':{'R':{'torn':(.11,-.06,c.calc)},'L':{'torn':(.12,t.y,t.z),'polo':(.05,-1,0),'ponta':(.05,-cos(a),-sen(a)),'dorso':(0,-sen(a),cos(a))},'polo':(.05,-1,0),'ponta':(.15,-1,0)}})
        A=c.fim['AL']; d=V((0,sen(a),-cos(a))); tz.location=A-d*.05; tz.rotation_euler=(rad(a),0,0); T.vai(tz.location+V((0,-.055,0)))
    return f
# ======== PANTURRILHA ========
def ponta_pe(c,e,x=.11,zb=.13,y=0,sobe=48): # pé na borda do apoio: calcanhar desce e sobe; devolve o tornozelo
    a=mix(-16,sobe,e); lf=.135; bola=V((x,y,zb+.012)); return bola+V((0,lf*cos(a)+ .0,lf*sen(a)))+V((0,c.calc*sen(a)*.9,c.calc*cos(a)*.9)),{'ponta':(.06,-cos(a),-sen(a)),'dorso':(0,-sen(a),cos(a))}
@ex('panturrilha-pe',['Panturrilha em pé'],58,10,0,'Desça o calcanhar até esticar','Suba na ponta dos pés e segure')
def _(c,mt):
    caixa((0,-.10,.065),(.50,.22,.13),mt['placaA'],ch=.01); ps,_z=maquina(mt,-.95); car=movel(); [caixa((g*.155,.015,0),(.12,.22,.07),mt['estofo'],ch=.025,pai=car) for g in (-1,1)]; [cil((g*.155,-.10,0),(g*.155,-.50,.0),.02,mt['ferro'],30,0,car) for g in (-1,1)]; cil((-.155,-.50,0),(.155,-.50,0),.024,mt['ferro'],30,0,car); caixa((0,-.50,0),(.14,.12,.16),mt['ferro'],ch=.01,pai=car); cil((0,-.50,0),(0,-.50,2.05),.03,mt['aco']); cil((0,-.50,2.05),(0,-.81,1.5),.026,mt['ferro']); [cil((g*.155,-.30,0),(g*.155,-.30,-.13),.014,mt['borracha2'],20,0,car) for g in (-1,1)]
    def f(e):
        T,k=ponta_pe(c,e); q=V((0,.10,T.z+c.perna*.992)); S=ombros(c,q,4); car.location=(0,S.y,S.z+(.135 if not F else .125)); G=car.location+V((0,-.30,-.075)); c.pose({'pelve':q,'incl':4,'braco':{'pega':(.155,G.y,G.z),'polegar':CIMA,'polo':(1,-.3,-.8)},'perna':{'torn':tuple(T),'polo':(.05,-1,0),**k}}); ps.location=(0,0,mix(0,.13,e))
    return f
@ex('panturrilha-sentado',['Panturrilha sentado'],52,14,0,'Desça o calcanhar até esticar','Suba na ponta dos pés e segure')
def _(c,mt):
    q=V((0,.10,.60)); z=q.z-(.1 if F else .085); caixa((0,.10,z-.0375),(.34,.34,.075),mt['estofo'],ch=.025); cil((0,.12,z-.07),(0,.12,.03),.035,mt['ferro']); cil((0,.35,.03),(0,-.85,.03),.035,mt['ferro']); [cil((-.26,y,.03),(.26,y,.03),.03,mt['ferro']) for y in (.35,-.85)]; yb=-.46; caixa((0,yb-.10,.105),(.46,.16,.05),mt['placaA'],ch=.01); cil((0,yb-.10,.09),(0,yb-.10,.03),.03,mt['ferro'])
    car=movel(); [caixa((g*.13,0,0),(.17,.15,.08),mt['estofo'],ch=.025,pai=car) for g in (-1,1)]; cil((-.20,0,.045),(.20,0,.045),.02,mt['ferro'],30,0,car); al=vara(.026,mt['placaA']); pv=V((0,-.85,.50)); cil((0,-.85,.03),pv,.03,mt['ferro']); di=movel(); cil((-.20,0,0),(.20,0,0),.022,mt['aco'],30,0,di); [disco(g*.13,.13,.035,di,mt) for g in (-1,1)]; bt=vara(.02,mt['ferro']); ho=movel(); cil((-.17,0,0),(.17,0,0),.016,mt['borracha2'],30,0,ho)
    def f(e):
        T,k=ponta_pe(c,e,x=.13,zb=.13,y=yb-.03,sobe=38); c.pose({'pelve':q,'incl':4,'braco':NEUTRO(),'perna':{'torn':tuple(T),'polo':(.05,-.5,1),**k}}); K=c.fim['KL']; car.location=(0,K.y+.085,K.z+.115); H=V(car.location)+V((0,-.03,.17)); ho.location=H; estica(bt,V(car.location)+V((0,0,.04)),H); estica(al,pv,V(car.location)+V((0,0,.05))); di.location=(pv+V(car.location))/2+V((0,0,.03))+V((0,-.06,0)); c.pose({'pelve':q,'incl':8,'braco':{'pega':(.11,H.y,H.z),'polegar':DENTRO,'polo':(.8,.5,-.6)},'perna':{'torn':tuple(T),'polo':(.05,-.5,1),**k}})
    return f
@ex('panturrilha-halter',['Panturrilha com halter'],52,8,0,'Desça o calcanhar até esticar','Suba na ponta dos pés e segure')
def _(c,mt):
    caixa((0,-.10,.05),(.56,.22,.10),mt['placaA'],ch=.01); h=Halteres(mt)
    def f(e): T,k=ponta_pe(c,e,zb=.10); q=V((0,.10,T.z+c.perna*.992)); c.pose({'pelve':q,'incl':4,'braco':{'dirs':((LX+.02,0,-1),(LX-.02,-.08,-1)),'polegar':FRENTE},'perna':{'torn':tuple(T),'polo':(.05,-1,0),**k}}); h.vai(c)
    return f
# ======== ABDÔMEN ========
GB=float(os.environ.get('GB',30)) if 'GB' in os.environ else 30
DEIT=.132 if F else .116
def chao_abd(c,lomb,tor,pesc,q=None,pernas=None,maos='nuca',incl=-90,**k):
    q=q or V((0,0,DEIT+.012)); pn=pernas or {'torn':(.15,-.50,c.calc),'polo':(.1,-.4,1),'ponta':(.15,-1,0)}; base={'pelve':q,'incl':incl,'lomb':lomb,'tor':tor,'pesc':pesc,'cab':pesc*.4,'perna':pn,**k}
    c.pose({**base,'braco':NEUTRO()}); H=c.H['Head']+c.R['Head']@V((0,.045,.045)); cab=c.R['Head']; lat=cab@V((0,.02,.0))
    def br(g): # g=1 esquerdo, -1 direito: tudo preso à cabeça, que pode estar girada
        w=lambda v:(lambda r:(r.x*g,r.y,r.z))(cab@V((v[0]*g,v[1],v[2]))); h=H+cab@V((.135*g,.02,-.02)); return {'punho':(h.x*g,h.y,h.z),'polo':w((1,-.25,.35)),'mao':(w((-.95,.28,.22)),w((0,-.2,-1)))}
    for _ in range(2): c.pose({**base,'braco':{**br(1),'L':br(1),'R':br(-1),'dedos':(14,18,5)}})
@ex('abdominal',['Abdominal reto'],66,18,0,'Desça devagar, sem puxar o pescoço','Suba o tronco apertando a barriga')
def _(c,mt): return lambda e: chao_abd(c,mix(0,24,e),mix(0,16,e),mix(2,12,e))
@ex('abdominal-infra',['Abdominal infra','Elevação de pernas'],66,18,0,'Desça as pernas devagar, sem tocar o chão','Suba as pernas apertando a barriga')
def _(c,mt):
    def f(e):
        a=mix(9,86,e); q=V((0,0,DEIT+(.002 if F else .010))); t=q+V((0,-cos(a),sen(a)))*c.perna*.985; S=ombros(c,q,-90); c.pose({'pelve':q,'incl':-90,'pesc':5,'cab':4,'braco':{'punho':(.30,S.y-.48,.05),'polo':(1,0,.2),'mao':((0,-1,-.08),(-1,0,0)),'dedos':(4,4,5)},'perna':{'torn':(.10,t.y,t.z),'polo':(.02,sen(a),cos(a)),'ponta':(.05,-cos(a),sen(a)),'dorso':(0,sen(a),cos(a))}})
    return f
@ex('abdominal-bicicleta',['Abdominal bicicleta'],58,22,0,'Troque de lado sem pressa','Leve o cotovelo ao joelho contrário')
def _(c,mt):
    def f(e):
        def p(k): # k=1 perna dobrada, 0 esticada
            a=mix(20,76,k); d=mix(c.perna*.97,c.perna*.60,k); t=V((0,0,DEIT))+V((0,-cos(mix(18,42,k)),sen(mix(18,42,k))))*d; return {'torn':(.11,t.y,t.z),'polo':(.05,.35,1),'ponta':(.05,-.9,.35),'dorso':(0,.35,.9)}
        chao_abd(c,20,14,10,pernas={'L':p(e),'R':p(1-e)},giro=mix(-1,1,e)*GB)
    return f,lambda e:1
@ex('abdominal-polia',['Abdominal na corda ajoelhado','Abdominal na polia'],62,12,0,'Suba devagar, sem mexer o quadril','Enrole o tronco para baixo, soltando o ar')
def _(c,mt):
    T=Torre(mt,(0,-1.35),(0,1,0),zp=1.9); P=Puxador(mt,'corda'); lc=(c.J['Shin_L']-c.J['Thigh_L']).length; q=V((0,.22,.055+lc*.97))
    def f(e):
        b={'pelve':q,'incl':mix(14,42,e),'lomb':mix(2,26,e),'tor':mix(2,20,e),'pesc':mix(4,8,e),'cab':mix(0,2,e),'perna':{'torn':(.12,.22+.40,.055),'polo':(.05,-1,-.35),'ponta':(0,1,-.12),'dorso':(0,-.12,-1)}}; c.pose({**b,'braco':NEUTRO()}); R=c.R['Head']; H=c.H['Head']+R@V((0,mix(-.135,-.150,e),mix(.06,.21,e))); c.pose({**b,'braco':{'pega':tuple(H+V((.12,0,0))),'polegar':tuple(R@V((0,-.25,1))),'polo':tuple(R@V((.45,-.9,-.8)))}}); T.vai(P.vai(c,T.pol))
    return f
@ex('elevacao-joelhos-barra',['Elevação de pernas no banco'],60,14,0,'Desça as pernas devagar','Suba as pernas apertando a barriga')
def _(c,mt):
    q=V((0,-.28,.503 if not F else .520)); banco(mt,V((0,0,q.z)),0)
    def f(e):
        a=mix(-4,82,e); d=c.perna*.985; t=q+V((0,-cos(a),sen(a)))*d; S=ombros(c,q,-90); deita(c,q,0,{'pega':(.165,S.y-.42,q.z-DOR-.04),'polegar':(0,1,0),'polo':(1,0,.1)},{'torn':(.10,t.y,t.z),'polo':(.02,sen(a),cos(a)),'ponta':(.05,-cos(a),sen(a)),'dorso':(0,sen(a),cos(a))})
    return f
@ex('prancha',['Prancha'],66,14,0,'Corpo reto, sem deixar o quadril cair','Aperte a barriga e continue respirando')
def _(c,mt):
    L=c.perna+c.torax
    def f(e):
        zo=.35+.006*e; t=V((.08,.78,.20)); a=math.asin((zo-.20)/L); p=t+V((0,-math.cos(a),math.sin(a)))*c.perna*.998; p.x=0; p.z+=.010*e; S=ombros(c,p,90-math.degrees(a)); u=(c.J['ForeArm_L']-c.J['UpperArm_L']).length; E=V((.215,S.y-.01,.055)); 
        c.pose({'pelve':p,'incl':90-math.degrees(a),'pesc':-8,'cab':-12,'braco':{'dirs':((.02,mix(-.06,-.05,e),-1),(-.22,-1,.055)),'mao':((-.2,-1,.03),(-.15,0,1)),'dedos':(70,80,30)},'perna':{'torn':tuple(t),'polo':(0,0,-1),'ponta':(0,-.30,-.95),'dorso':(0,-.95,.30)}})
    return f,lambda e:.6+.4*e
@ex('giro-russo',['Giro russo'],30,20,0,'Gire devagar para um lado','Gire para o outro lado, soltando o ar')
def _(c,mt):
    an=movel(); disco(.0001,.11,.035,an,mt)
    def f(e):
        g=mix(-1,1,e); q=V((0,.05,DEIT+.005)); b={'pelve':q,'incl':-38,'lomb':8,'tor':8,'pesc':6,'giro':40*g,'perna':{'torn':(.10,-.60,c.calc),'polo':(.05,-.3,1),'ponta':(.1,-1,0)}}; c.pose({**b,'braco':NEUTRO()}); R=c.R['Spine_Upper']
        G=c.H['Neck']+R@V((.06*g,-.40 if F else -.44,-.17)); l=R@V((.118,0,0)); pg=R@V((-.1,-.3,1)); po=R@V((.7,.2,-1)); es=lambda v,s:(v.x*s,v.y,v.z)
        m=R@V((-.1,-.3,1)),R@V((.1,-.3,1)); o=R@V((.7,.2,-1)),R@V((-.7,.2,-1)); A,B=G+l,G-l; c.pose({**b,'braco':{'L':{'pega':es(A,1),'polegar':es(m[0],1),'polo':es(o[0],1)},'R':{'pega':es(B,-1),'polegar':es(m[1],-1),'polo':es(o[1],-1)}}}); an.location=G; gira(an,R@V((0,1,0)))
    return f,lambda e:.55+.45*abs(2*e-1)
