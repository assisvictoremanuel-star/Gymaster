from exs3 import *
DSC,SOB='Desça como se fosse sentar, costas retas','Empurre o chão e suba, soltando o ar'
@ex('agachamento-banco',['Agachamento no banco'],42,10,1,'Desça até tocar o banco de leve','Suba sem relaxar, soltando o ar')
def _(c,mt): q=quadril(c,30,84); z=q.z-.118; caixa((0,q.y+.10,z-.0375),(1.0,.30,.075),mt['estofo'],ch=.025); [(cil((g*.38,q.y+.10,z-.07),(g*.38,q.y+.10,.03),.028,mt['ferro']),cil((g*.38,q.y-.05,.03),(g*.38,q.y+.25,.03),.026,mt['ferro'])) for g in (-1,1)]; return agachar(c,mt,barra(mt),fundo=(30,84))
@ex('agachamento-aberto',['Agachamento base aberta'],30,10,1,'Desça empurrando os joelhos para fora',SOB)
def _(c,mt): return agachar(c,mt,barra(mt),x=.33,ponta=(.7,-1,0),polo=(.9,-1,0),fundo=(24,88),alto=(8,18))
@ex('agachamento-fechado',['Agachamento base fechada'],42,10,1,'Desça controlando, com os pés próximos','Suba empurrando pelos calcanhares')
def _(c,mt): return agachar(c,mt,barra(mt),x=.085,ponta=(.12,-1,0),polo=(.10,-1,0),fundo=(33,84))
@ex('agachamento-sumo',['Agachamento sumô'],26,10,1,'Desça na vertical abrindo os joelhos','Suba apertando o bumbum, soltando o ar')
def _(c,mt):
    g=halter(mt,.07,.15)
    def f(e):
        q=V((0,mix(.13,.0,e),mix(.53,ALT(c,.935),e))); i=mix(20,1,e); S=ombros(c,q,i); y=S.y-.13; z=S.z-math.sqrt((ALC(c)*.96)**2-.13**2-.14**2); c.pose({'pelve':q,'incl':i,'pesc':-i*.25,'cab':-i*.2,'braco':{'dirs':None} if 0 else {'pega':(.05,y,z),'polegar':FRENTE,'polo':(.7,.5,0)},'perna':{'torn':(.36,0,c.calc),'polo':(1,-.75,0),'ponta':(.75,-1,0)}}); m=meio(c); g.location=m+V((0,0,-.09)); gira(g,CIMA)
    return f
@ex('agachamento-hack-barra',['Agachamento hack com barra'],118,12,0,'Desça a barra atrás das pernas','Empurre o chão até ficar em pé')
def _(c,mt):
    b=barra(mt)
    def f(e):
        q=quadril(c,mix(33,3,e),mix(88,5,e)); yb=mix(.16,.235,e); i=incl_para(c,q,mix(.0,.02,e)); S=ombros(c,q,i); z=max(.225,S.z-math.sqrt((ALC(c)*.99)**2-(yb-S.y)**2)); c.pose({'pelve':q,'incl':i,'pesc':-i*.25,'cab':-i*.2,'braco':{'pega':(.27,yb,z),'polegar':DENTRO,'polo':(.4,1,.2)},'perna':pe(c,.13,polo=(.15,-1,0))}); b.location=meio(c)
    return f
@ex('avanco-lateral',['Avanço lateral com barra'],14,10,1,'Desça sobre uma perna, com a outra esticada','Empurre o chão e volte ao meio')
def _(c,mt):
    b=barra(mt); des=V((0,.092,.072) if F else (0,.082,.076)); X=.54
    def f(e):
        zt=c.calc+math.sqrt((c.perna*.99)**2-(X-.10)**2); q=V((mix(.27,0,e),mix(.13,0,e),mix(.56,zt,e))); i=mix(20,2,e); R=Matrix.Rotation(rad(i),3,'X'); G=V(q)+R@(V((0,-.022,c.torax))+des); br=lambda s:{'pega':(.36+s*q.x,G.y+.005,G.z),'polegar':DENTRO,'polo':(.3,.35,-1)}
        c.pose({'pelve':q,'incl':i,'pesc':-i*.25,'cab':-i*.2,'braco':{'L':br(1),'R':br(-1)},'perna':{'torn':(X,0,c.calc),'polo':(.5,-1,0),'ponta':(.35,-1,0)}}); b.location=G
    return f
def subir(c,mt,obj):
    H=.38; yb=-.44; caixa((0,yb,H-.0375),(.80,.34,.075),mt['estofo'],ch=.025); [(cil((g*.30,yb,H-.07),(g*.30,yb,.03),.028,mt['ferro']),cil((g*.30,yb-.15,.03),(g*.30,yb+.15,.03),.026,mt['ferro'])) for g in (-1,1)]; h=Halteres(mt) if obj=='halter' else barra(mt); des=V((0,.092,.072) if F else (0,.082,.076)); s_=lambda x:x*x*(3-2*x); z0=c.calc+c.perna*.985; z1=H+c.calc+c.perna*.995; ya=yb+.045
    def f(e):
        k=s_(su(e,0,.85)); q=V((0,mix(.02,ya+.02,s_(su(e,0,.60))),mix(z0,z1,k))); i=mix(14,2,e)+12*sen(180*su(e,0,.8)); S=ombros(c,q,i); s2=su(e,.14,.92); tr=V((.10,mix(.10,ya,s_(su(s2,.15,1))),mix(c.calc+.035,H+c.calc,s_(su(s2,0,.55)))+.05*sen(180*s2)))
        if obj=='halter': br={'pega':(.33,S.y-.01,S.z-math.sqrt((ALC(c)*.99)**2-.09**2)),'polegar':FRENTE,'polo':(.3,1,0)}
        else: G=V(q)+Matrix.Rotation(rad(i),3,'X')@(V((0,-.022,c.torax))+des); br={'pega':(.36,G.y+.005,G.z),'polegar':DENTRO,'polo':(.3,.35,-1)}
        c.pose({'pelve':q,'incl':i,'pesc':-i*.3,'cab':-i*.2,'braco':br,'perna':{'L':{'torn':(.11,ya,H+c.calc),'polo':(.05,-1,.2),'ponta':(.06,-1,0)},'R':{'torn':tuple(tr),'polo':(.05,-1,.1),'ponta':(.06,-1,mix(-.25,0,s2)-.35*sen(180*s2))}}}); h.vai(c) if obj=='halter' else setattr(h,'location',G)
    return f
@ex('subida-banco',['Subida no banco'],58,10,0,'Desça devagar, controlando','Suba empurrando com o pé de cima')
def _(c,mt): return subir(c,mt,'halter')
@ex('subida-banco-barra',['Subida no banco com barra'],58,10,0,'Desça devagar, controlando','Suba empurrando com o pé de cima')
def _(c,mt): return subir(c,mt,'barra')
@ex('afundo-smith',['Afundo no Smith'],50,10,1,'Desça até o joelho de trás quase tocar o chão','Empurre com o pé da frente, soltando o ar')
def _(c,mt): return afundar(c,mt,'smith')
@ex('agachamento-kettlebells',['Agachamento com kettlebells'],36,10,1,'Desça com o peito alto',SOB)
def _(c,mt):
    h=KettleAlto(mt,'LR',.072); f0=agachar(c,mt,None,barra_em='frente',fundo=(36,88)); return lambda e:(f0(e),h.vai(c))[0]
@ex('extensora-unilateral',['Cadeira extensora unilateral'],52,14,0,'Desça devagar, sem soltar o peso','Estique um joelho, depois troque de perna')
def _(c,mt): return perna_cadeira(c,mt,-8,82,True,True)
@ex('flexora-pe',['Flexora em pé'],62,10,0,'Desça devagar até quase esticar','Leve o calcanhar até o bumbum')
def _(c,mt):
    lc=(c.J['Shin_L']-c.J['Thigh_L']).length; lp=(c.J['Foot_L']-c.J['Shin_L']).length; q=V((0,0,ALT(c))); ps,_z=maquina(mt,-.90); S=ombros(c,q,14); jo=V((0,-.01,q.z-lc+.035)); lev=vara(.022,mt['placaA']); rol=movel(); cil((-.02,0,0),(.24,0,0),.048,mt['estofo'],40,.01,rol); cil((.23,0,0),(.30,0,0),.014,mt['ferro'],20,0,rol); cil((.24,jo.y,jo.z),(.32,jo.y,jo.z),.05,mt['ferro'],40,.005)
    caixa((0,-.183,q.z-.13),(.42,.07,.26),mt['estofo'],ch=.025); cil((0,-.2,q.z-.13),(0,-.62,q.z-.13),.03,mt['ferro']); cil((0,-.62,0),(0,-.62,1.12),.035,mt['ferro']); cil((-.28,-.62,1.12),(.28,-.62,1.12),.018,mt['borracha2']); cil((.30,jo.y,jo.z),(.30,-.62,jo.z),.024,mt['ferro']); cil((.30,-.62,jo.z),(0,-.62,jo.z),.024,mt['ferro']); cil((0,-.9,.03),(0,-.3,.03),.03,mt['ferro']); cil((-.3,-.42,.03),(.3,-.42,.03),.03,mt['ferro'])
    def f(e):
        a=mix(10,108,e); d=V((0,sen(a),-cos(a))); n=V((0,cos(a),sen(a))); T=jo+d*lp; c.pose({'pelve':q,'incl':14,'pesc':-6,'cab':-6,'braco':{'pega':(.22,-.62,1.12),'polegar':DENTRO,'polo':(.6,.3,-1)},'perna':{'L':{'torn':(.11,T.y,T.z),'polo':(.0,-1,0),'ponta':tuple(-n*.95+d*.16),'dorso':tuple(-d*.95-n*.16)},'R':{'torn':(.11,0,c.calc),'ponta':(.15,-1,0)}}}); rol.location=V((.0,T.y,T.z))-d*.03+n*.088; estica(lev,(.28,jo.y,jo.z),(.28,rol.location.y,rol.location.z)); ps.location=(0,0,.28*e)
    return f
def bola(mt,r=.27): 
    o=movel(); bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=96,ring_count=48); m=bpy.context.object; m.data.materials.append(mt['ferro']); m.parent=o; [setattr(f,'use_smooth',True) for f in m.data.polygons]; PECAS.append((m,'b',(r,))); return o
def na_bola(c,mt,modo): # ombros no chão, calcanhares na bola
    r=.27; o=bola(mt,r); dd=DOR+.080
    def f(e):
        if modo=='ponte': th=mix(-1,-31,e); yb=-c.torax*.92-c.perna*(.765 if F else .80); lt=1
        else: th=mix(-24,-30,e); yb=-c.torax*.92-mix(c.perna*.82,c.perna*.48,e)
        enc,tr=V((0,cos(th),sen(th))),V((0,-sen(th),cos(th))); q=tr*(dd+(.055 if F else .03)*(1 if modo!='ponte' else e))-enc*c.torax*.92; o.location=(0,yb-.02,r); S=ombros(c,q,-90+th); T=V((.11,yb,2*r+.058)); a=mix(-10,20,e) if modo!='ponte' else 0
        c.pose({'pelve':q,'incl':-90+th,'pesc':mix(4,20,e) if modo=='ponte' else 20,'cab':8,'braco':{'punho':(.36,S.y-.45,MZ),'polo':(1,0,.2),'mao':((.15,-1,-.1),(-1,0,0)),'dedos':(4,4,5)},'perna':{'torn':tuple(T),'polo':(.05,-.2,1),'ponta':(.1,-.45,.9),'dorso':(0,.9,.45)}})
    return f
@ex('flexora-bola',['Flexora na bola'],62,14,0,'Estique as pernas devagar, quadril no alto','Puxe a bola em direção ao bumbum')
def _(c,mt): return na_bola(c,mt,'flexora')
@ex('ponte-bola',['Ponte com bola'],62,14,0,'Desça o quadril devagar','Suba o quadril até alinhar o corpo')
def _(c,mt): # costas na bola, pés no chão
    r=.26; o=bola(mt,r); o.location=(0,.16,r); k=c.torax*.80
    def f(e):
        th=mix(30,-1,e); enc,tr=V((0,cos(th),sen(th))),V((0,-sen(th),cos(th))); q=V((0,.16,r))+tr*(r-.022+DOR)-enc*k
        c.pose({'pelve':q,'incl':-90+th,'pesc':mix(8,24,e),'cab':mix(6,14,e),'braco':cruz(c,q,-90+th),'perna':{'torn':(.16,-.70,c.calc),'polo':(.15,-.4,1),'ponta':(.2,-1,0)}})
    return f
@ex('ponte-barra',['Ponte de glúteo com barra'],58,14,0,'Desça o quadril devagar','Suba o quadril apertando o bumbum')
def _(c,mt): return quadril_cima(c,mt,True,False)
@ex('pull-through',['Pull through na polia'],66,12,0,'Leve o quadril para trás, costas retas','Volte até ficar ereto, apertando o bumbum')
def _(c,mt):
    T=Torre(mt,(0,1.25),(0,-1,0),zp=.18,h=1.9); P=Puxador(mt,'corda')
    def f(e):
        q=quadril(c,mix(8,6,e),mix(36,14,e)); i=mix(64,0,e); S=ombros(c,q,i); y=mix(.0,-.185,e); z=S.z-math.sqrt(max(.01,(ALC(c)*(.925 if F else .95))**2-(y-S.y)**2-.154**2)); c.pose({'pelve':q,'incl':i,'pesc':-i*.22,'cab':-i*.16,'braco':{'pega':(.055,y,z),'polegar':mixv((0,.75,-.6),(0,.2,-1),e),'polo':(.5,.6,-.2)},'perna':{'torn':(.27,0,c.calc),'polo':(.5,-1,0),'ponta':(.4,-1,0)}}); T.vai(P.vai(c,T.pol))
    return f
@ex('leg-smith',['Leg press no Smith'],58,14,0,'Desça os joelhos devagar até o peito','Empurre a barra, sem travar os joelhos')
def _(c,mt):
    q=V((0,-.03,DEIT+.040)); b=smith(mt,.0)
    def f(e):
        T=V((.13,-.045,mix(.56,q.z+c.perna*.975,e))); S=ombros(c,q,-90); b.location=(0,0,T.z+c.calc+.012); c.pose({'pelve':q,'incl':-90,'pesc':5,'cab':4,'braco':{'punho':(.34,S.y-.46,MZ),'polo':(1,0,.2),'mao':((0,-1,-.08),(-1,0,0)),'dedos':(4,4,5)},'perna':{'torn':tuple(T),'polo':(.25,1,-.1),'ponta':(.08,1,0),'dorso':(0,0,-1)}})
    return f
@ex('nordica',['Flexora nórdica'],66,12,1,'Desça o tronco devagar, com o corpo reto','Volte puxando com a parte de trás da coxa')
def _(c,mt):
    lc=(c.J['Shin_L']-c.J['Thigh_L']).length; K=V((0,.10,.055)); y=K.y+.33; cil((-.30,y,.165),(.30,y,.165),.05,mt['estofo'],40,.01); [(cil((g*.32,y,.165),(g*.32,y,.03),.026,mt['ferro']),cil((g*.32,y-.25,.03),(g*.32,y+.3,.03),.026,mt['ferro'])) for g in (-1,1)]; cil((-.34,y,.165),(.34,y,.165),.018,mt['ferro']); cil((-.32,y+.3,.03),(.32,y+.3,.03),.026,mt['ferro'])
    def f(e):
        a=mix(50,2,e); q=K+V((0,0,.062*sen(a)))+V((0,-sen(a),cos(a)))*lc*.995; k=1-e; c.pose({'pelve':q,'incl':a*.96,'pesc':-a*.2,'cab':-a*.12,'braco':{'dirs':((.16,mix(-.30,-.95,k),mix(-1,-.75,k)),(.0,mix(-1,-.95,k),mix(.35,-.35,k))),'mao':((0,mix(-.5,-1,k),mix(1,.35,k)),(-1,0,0)),'dedos':(6,8,5)},'perna':{'torn':(.12,K.y+.40,.055),'polo':(.0,-1,-.3),'ponta':(0,1,-.12),'dorso':(0,-.12,-1)}})
    return f,lambda e:1-.6*e
@ex('extensao-reversa',['Extensão reversa'],58,14,0,'Desça as pernas devagar','Suba as pernas até a linha do corpo')
def _(c,mt):
    zt=.92; q=V((0,.02,zt+.136)); caixa((0,-.33,zt-.0475),(.40,.72,.075),mt['estofo'],ch=.025); caixa((0,-.33,zt-.09),(.30,.62,.03),mt['ferro'],ch=.006); [(cil((g*.16,y,zt-.1),(g*.24,y+(.02 if y>-.3 else -.06),.03),.03,mt['ferro'])) for g in (-1,1) for y in (-.10,-.58)]; [cil((g*.24,-.72,.03),(g*.24,.0,.03),.03,mt['ferro']) for g in (-1,1)]; cil((-.24,-.64,.03),(.24,-.64,.03),.03,mt['ferro']); [(cil((g*.27,-.48,zt-.07),(g*.27,-.62,zt-.07),.017,mt['borracha2']),cil((g*.27,-.50,zt-.07),(g*.14,-.48,zt-.09),.014,mt['ferro'])) for g in (-1,1)]
    def f(e): a=mix(-72,2,e); t=q+V((0,cos(a),sen(a)))*c.perna*.985; c.pose({'pelve':q,'incl':89,'pesc':-8,'cab':-10,'braco':{'pega':(.27,-.55,zt-.07),'polegar':(0,-1,0),'polo':(1,.1,-.25)},'perna':{'torn':(.09,t.y,t.z),'polo':(.02,sen(a)*1.0 if a<-20 else 0,-1) if 0 else (.02,-sen(-a),-cos(a)),'ponta':(0,cos(a-28),sen(a-28)),'dorso':(0,sen(a-28),-cos(a-28))}})
    return f
@ex('gluteo-maquina',['Glúteo na máquina'],66,10,0,'Volte a perna devagar','Empurre a perna para trás, apertando o bumbum')
def _(c,mt):
    ps,_z=maquina(mt,-1.05); YM=-.69 if F else -.74; yq=-.06; zq=ALT(c,.99); lev=vara(.022,mt['placaA']); rol=movel(); cil((-.0,0,0),(.24,0,0),.046,mt['estofo'],40,.01,rol); cil((.23,0,0),(.30,0,0),.014,mt['ferro'],20,0,rol); cil((.25,yq,zq),(.33,yq,zq),.05,mt['ferro'],40,.005); cil((.31,yq,zq),(.31,YM,zq),.024,mt['ferro']); cil((.31,YM,zq),(-.31,YM,zq),.024,mt['ferro']); [cil((g*.31,YM,0),(g*.31,YM,1.12),.03,mt['ferro']) for g in (-1,1)]; cil((-.31,YM,1.12),(.31,YM,1.12),.018,mt['borracha2']); cil((-.31,-1.0,.03),(-.31,-.2,.03),.03,mt['ferro']); cil((.31,-1.0,.03),(.31,-.2,.03),.03,mt['ferro'])
    def f(e):
        a=mix(-16,38,e); i=mix(14,24,e); q=V((0,yq,zq)); d=V((0,sen(a),-cos(a))); n=V((0,cos(a),sen(a))); t=q+d*c.perna*.985; c.pose({'pelve':q,'incl':i,'pesc':-6,'cab':-8,'braco':{'pega':(.22,YM,1.12),'polegar':DENTRO,'polo':(.6,.2,-1)},'perna':{'R':{'torn':(.11,yq,c.calc),'polo':(.05,-1,0),'ponta':(.15,-1,0)},'L':{'torn':(.12,t.y,t.z),'polo':(.05,-1,0),'ponta':(.05,-cos(a),-sen(a)),'dorso':(0,-sen(a),cos(a))}}}); A=c.fim['AL']; rol.location=V((0,A.y,A.z))-d*.05+n*.088; estica(lev,(.28,yq,zq),(.28,rol.location.y,rol.location.z)); ps.location=(0,0,.26*e)
    return f
@ex('aducao-polia',['Adução na polia'],14,10,0,'Volte a perna devagar','Cruze a perna na frente da outra')
def _(c,mt):
    T=Torre(mt,(1.15,-.06),(-1,0,0),zp=.16,h=1.9); tz=movel(); cil((0,0,-.03),(0,0,.03),.052,mt['estofo'],40,.01,tz); q=V((-.02,0,ALT(c,.985)))
    def f(e):
        a=mix(27,-13,e); y=mix(-.05,-.15,e); h=q+V((.10,0,0)); d=V((sen(a),y/.8,-cos(a))).normalized(); t=h+d*c.perna*.975; c.pose({'pelve':q,'incl':2,'braco':quadrilR(c,(0,0,q.z),2)['R'],'perna':{'L':{'torn':(t.x,t.y,t.z),'polo':(.05,-1,0),'ponta':(.1,-1,.05)},'R':{'torn':(.10,0,c.calc),'ponta':(.15,-1,0)}}}); A=c.fim['AL']; tz.location=A-d*.05; tz.rotation_euler=(0,-rad(a),0); T.vai(tz.location+V((.055,0,0)))
    return f
def quatro(c,zq=None): lc=(c.J['Shin_L']-c.J['Thigh_L']).length; return V((0,.22,.055+lc*.985)),lc
@ex('coice',['Coice sem peso'],66,12,0,'Volte o joelho devagar','Estique a perna para trás e para cima')
def _(c,mt):
    q,lc=quatro(c); L=c.torax
    zs=MZ+(c.arma)*.985; th=math.degrees(math.asin(max(-1,min(1,(zs-q.z)/L)))) # ombro mais alto que o quadril
    def f(e):
        i=90-th; S=ombros(c,q,i); k=su(e,0,1); a=mix(-88,6,k); K=q+V((0,cos(a),sen(a)))*lc; fl=mix(92,4,k); b=a+0; d=V((0,cos(a+fl),sen(a+fl))) if 0 else V((0,cos(a+fl*.99),sen(a+fl*.99))); T=K+d*lc*1.0
        c.pose({'pelve':q,'incl':i,'pesc':-10,'cab':-12,'braco':{'punho':(.19,S.y,MZ),'polo':(.3,1,0),'mao':((0,-1,-.12),(-1,0,0)),'dedos':(4,4,5)},'perna':{'R':{'torn':(.11,q.y+.40,.055),'polo':(.0,-1,-.3),'ponta':(0,1,-.12),'dorso':(0,-.12,-1)},'L':{'torn':(.11,T.y,max(.055,T.z)),'polo':tuple(V((0,-.25,-1)) if k>.2 else V((0,-1,-.4))),'ponta':(0,d.y+.3,d.z-.5*k-.1),'dorso':(0,-.3,-1)}}})
    return f
# ======== PANTURRILHA ========
SP,DP='Suba na ponta dos pés e segure','Desça o calcanhar até esticar'
def pant_barra(c,mt,sm):
    caixa((0,-.10,.05),(.56,.22,.10),mt['placaA'],ch=.01); des=V((0,.092,.072) if F else (0,.082,.076)); q0=V((0,.10,0)); G0=q0+Matrix.Rotation(rad(5),3,'X')@(V((0,-.022,c.torax))+des); b=smith(mt,G0.y) if sm else barra(mt)
    def f(e): T,k=ponta_pe(c,e,zb=.10); q=V((0,.10,T.z+c.perna*.992)); G=V(q)+Matrix.Rotation(rad(5),3,'X')@(V((0,-.022,c.torax))+des); c.pose({'pelve':q,'incl':5,'braco':{'pega':(.36,G.y+.005,G.z),'polegar':DENTRO,'polo':(.3,.35,-1)},'perna':{'torn':tuple(T),'polo':(.05,-1,0),**k}}); b.location=G
    return f
@ex('panturrilha-smith',['Panturrilha no Smith'],50,10,0,DP,SP)
def _(c,mt): return pant_barra(c,mt,True)
@ex('panturrilha-barra',['Panturrilha em pé com barra'],50,10,0,DP,SP)
def _(c,mt): return pant_barra(c,mt,False)
@ex('panturrilha-burrinho',['Panturrilha burrinho'],60,12,0,DP,SP)
def _(c,mt):
    caixa((0,-.10,.05),(.56,.22,.10),mt['placaA'],ch=.01); zb=.94; yb=-.70; caixa((0,yb,zb-.0375),(.70,.26,.075),mt['estofo'],ch=.025); [(cil((g*.27,yb,zb-.07),(g*.27,yb,.03),.03,mt['ferro']),cil((g*.27,yb-.25,.03),(g*.27,yb+.2,.03),.03,mt['ferro'])) for g in (-1,1)]; cil((-.27,yb-.2,.03),(.27,yb-.2,.03),.03,mt['ferro']); d=movel(); disco(.0001,.17,.045,d,mt); gira(d,CIMA)
    def f(e):
        T,k=ponta_pe(c,e,zb=.10); q=V((0,.13,T.z+c.perna*.985)); i=70; S=ombros(c,q,i); c.pose({'pelve':q,'incl':i,'pesc':-10,'cab':-12,'braco':{'dirs':((.0,-.55,-1),(-.25,-1,(zb+.035-(S.z-.28*.87))/.27)),'mao':((-.3,-1,-.05),(-.5,0,1)),'dedos':(70,80,30)} if 0 else {'punho':(.17,yb+.02,zb+.055),'polo':(.7,.2,-1),'mao':((-.15,-1,-.1),(-1,0,0)),'dedos':(6,8,5)},'perna':{'torn':tuple(T),'polo':(.05,-1,0),**k}}); R=c.R['Pelvis']; d.location=c.H['Pelvis']+R@V((0,.130 if F else .112,.13)); gira(d,R@V((0,1,0)))
    return f
def pant_sent(c,mt,modo):
    q=V((0,.10,.585)); z=q.z-(.1 if F else .085); caixa((0,.16,z-.0375),(.90,.32,.075),mt['estofo'],ch=.025); [(cil((g*.34,.16,z-.07),(g*.34,.16,.03),.028,mt['ferro']),cil((g*.34,.0,.03),(g*.34,.33,.03),.026,mt['ferro'])) for g in (-1,1)]; yb=-.40; caixa((0 if modo=='barra' else .13,yb-.10,.05),(.50 if modo=='barra' else .22,.20,.10),mt['placaA'],ch=.01); b=barra(mt) if modo=='barra' else halter(mt)
    if modo=='barra': cil((-.24,0,0),(.24,0,0),.036,mt['estofo'],40,.01,b)
    def f(e):
        T,k=ponta_pe(c,e,x=.13,zb=.10,y=yb-.03,sobe=36); pn={'torn':tuple(T),'polo':(.05,-.5,1),**k}; pr=pn if modo=='barra' else {'L':pn,'R':{'torn':(.15,yb-.02,c.calc),'polo':(.1,-.5,1),'ponta':(.15,-1,0)}}; c.pose({'pelve':q,'incl':8,'braco':NEUTRO(),'perna':pr}); K=c.fim['KL']; h=.105 if modo=='barra' else .130; G=V((0 if modo=='barra' else K.x,K.y+.10,K.z+h)); b.location=G
        br={'pega':(.33,G.y,G.z),'polegar':DENTRO,'polo':(1,.6,-.2)} if modo=='barra' else {'L':{'pega':(G.x,G.y,G.z),'polegar':DENTRO,'polo':(1,.6,-.2)},'R':{'punho':(.17,-.13,K.z+.09 if 0 else .70),'polo':(1,.5,0),'mao':((0,-1,-.15),(-1,0,0)),'dedos':(10,15,5)}}; c.pose({'pelve':q,'incl':12,'pesc':4,'cab':6,'braco':br,'perna':pr})
    return f
@ex('panturrilha-sentado-barra',['Panturrilha sentado com barra'],46,14,0,DP,SP)
def _(c,mt): return pant_sent(c,mt,'barra')
@ex('panturrilha-sentado-unilateral',['Panturrilha sentado unilateral'],46,14,0,DP,'Suba na ponta do pé, depois troque de perna')
def _(c,mt): return pant_sent(c,mt,'halter')
def leg45(c,mt,x,modo): # leg press 45 graus
    ax,pr=V((0,-.7071,.7071)),V((0,.7071,.7071)); hip=V((0,.30,.50)); P=lambda a,b,x=0:hip+ax*a+pr*b+V((x,0,0)); enc=V((0,sen(52),cos(52))); tr=V((0,-enc.z,enc.y)); r=(-52,0,0); rc=.165+(.022 if F else 0); caixa(hip+enc*.36-tr*rc,(.46,.075,.86),mt['estofo'],r,.025); caixa(hip+enc*.36-tr*(rc+.05),(.36,.03,.8),mt['ferro'],r,.005); caixa(hip+V((0,-.10,-.175-(.015 if F else 0))),(.46,.34,.07),mt['estofo'],(14,0,0),.025)
    for g in (-1,1):
        X=g*.36; cil(P(.05,-.34,X),P(1.42,-.34,X),.03,mt['ferro']); b=P(1.38,-.34,X); cil(b,(X,b.y-.02,0),.03,mt['ferro']); cil((X,b.y-.02,.03),(X,hip.y+.62,.03),.028,mt['ferro']); z=hip+enc*.7-tr*.22; cil((X,hip.y+.62,.03),(X,z.y,z.z),.026,mt['ferro']); cil((X,z.y,z.z),(0,z.y,z.z),.022,mt['ferro']); cil((g*.29,hip.y-.02,hip.z-.02),(g*.29,hip.y-.16,hip.z+.02),.016,mt['borracha2']); cil((g*.29,hip.y-.02,hip.z-.02),(g*.29,hip.y-.02,hip.z-.19),.013,mt['ferro'])
    cr=movel(); cr.rotation_euler=(rad(45),0,0); caixa((0,0,.018),(.62,.56,.03),mt['placaA'],ch=.008,pai=cr); [caixa((0,y,.001),(.56,.006,.008),mt['ferro'],ch=.001,pai=cr) for y in np.linspace(-.22,.22,9)]
    for g in (-1,1): caixa((g*.25,-.06,.13),(.04,.40,.2),mt['ferro'],pai=cr); caixa((g*.36,-.33,.16),(.07,.075,.34),mt['placaA'],pai=cr); cil((g*.20,-.20,.16),(g*.66,-.20,.16),.024,mt['aco'],32,.003,cr); [disco(g*w,.2,.045,cr2,mt) for w in (.47,.525) for cr2 in [filho_(cr)]]
    BR={'punho':(.30,hip.y-.005,hip.z+.055),'polo':(.7,.8,-.2),'mao':((0,-.75,-.66),(-.3,-.5,.8)),'dedos':(78,88,38)}
    def f(e):
        if modo=='leg': s=mix(.605,c.perna*.965,e); A=hip+ax*s+pr*.055; pt,ds=pr,-ax; cr.location=A+ax*(c.calc-.003)+pr*.02
        else:
            a=mix(-18,34,e); lf=.135; s=c.perna*.955; A=hip+ax*s+pr*.02; pt=pr*cos(a)+ax*sen(a); ds=-ax*cos(a)+pr*sen(a); bola_=A+pt*lf-ds*c.calc*.95; cr.location=bola_+ax*.008+pr*.24
        c.pose({'pelve':hip,'incl':-52,'lomb':4,'tor':5,'pesc':10,'cab':8,'braco':BR,'perna':{'torn':(x,A.y,A.z),'polo':(.45 if x>.1 else .08,.7,.7),'ponta':tuple(pt+V((.12 if x>.1 else .03,0,0))),'dorso':tuple(ds)}})
    return f
def filho_(p): d=vazio(); d.parent=p; d.location=(0,-.20,.16); return d
@ex('leg-juntos',['Leg press pés juntos'],82,14,0,'Desça devagar até 90 graus no joelho','Empurre sem travar os joelhos')
def _(c,mt): return leg45(c,mt,.075,'leg')
@ex('panturrilha-leg',['Panturrilha no leg press','Panturrilha na máquina de pernas'],82,14,0,'Volte devagar até esticar a panturrilha','Empurre com a ponta dos pés')
def _(c,mt): return leg45(c,mt,.12,'pant')
# ======== ABDÔMEN ========
@ex('abdominal-maquina',['Abdominal na máquina'],54,14,0,'Volte devagar, sem soltar o peso','Curve o tronco para a frente, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); banco(mt,q,84,comp=.50,pe=False); ps,_z=maquina(mt,.44); pv=V((0,.05,.84)); lv=[vara(.022,mt['placaA']) for _ in 'LR']; ho=[vara(.018,mt['borracha2']) for _ in 'LR']; [(cil((g*.48,pv.y,pv.z),(g*.48,pv.y,.03),.028,mt['ferro']),cil((g*.45,pv.y,pv.z),(g*.51,pv.y,pv.z),.05,mt['ferro'],40,.005)) for g in (-1,1)]; cil((-.48,pv.y,.03),(.48,pv.y,.03),.028,mt['ferro'])
    def f(e):
        b=dict(incl=mix(-4,8,e),lomb=mix(0,20,e),tor=mix(0,18,e),pesc=mix(0,10,e),cab=4); senta(c,q,NEUTRO(),**b); R=c.R['Spine_Upper']; H=c.H['Neck']; G=H+R@V((.285,-.20,.05)); senta(c,q,{'pega':tuple(G),'polegar':tuple(R@V((0,-.25,1))),'polo':tuple(R@V((.7,-.5,-1)))},**b); ps.location=(0,0,.24*e)
        for g,L,l,o in zip((1,-1),'LR',lv,ho): k,x=c.centro[L],c.eixo[L]; estica(o,k-x*.065,k+x*.065); estica(l,(g*.48,pv.y,pv.z),k-x*.065)
    return f
s_=lambda x:x*x*(3-2*x)
@ex('abdominal-obliquo',['Abdominal oblíquo','Abdominal cruzado'],50,24,0,'Desça devagar e troque de lado','Leve o cotovelo na direção do joelho contrário')
def _(c,mt):
    def f(e): e%=1; h=(e*2)%1; u=s_(1-abs(2*h-1)); g=(1 if e<.5 else -1)*u; chao_abd(c,20*u,14*u,2+10*u,giro=34*g)
    return f,lambda e:s_(1-abs(2*((e*2)%1)-1))
EX['abdominal-obliquo']['ciclo']=5
@ex('abdominal-completo',['Abdominal completo'],66,16,0,'Desça devagar, controlando','Suba o tronco até perto dos joelhos')
def _(c,mt): return lambda e: chao_abd(c,mix(0,12,e),mix(0,12,e),mix(2,8,e),incl=mix(-90,-32,e**1.15),q=V((0,0,DEIT+.012-.012*e)),pernas={'torn':(.13,-.52,c.calc),'polo':(.1,-.4,1),'ponta':(.15,-1,0)})
@ex('abdominal-canivete',['Abdominal completo com pernas dobradas'],62,16,0,'Desça devagar, esticando o corpo','Suba o tronco e os joelhos juntos')
def _(c,mt):
    def f(e):
        q=V((0,0,mix(DEIT-(.012 if F else .021),.123 if F else .084,e)-(0 if F else .008)*math.sin(math.pi*e))); i=mix(-90,-42,e); t=q+V((0,-mix(c.perna*.975,.50,e),mix(.05,.30,e))); c.pose({'pelve':q,'incl':i,'lomb':mix(0,10,e),'tor':mix(0,10,e),'pesc':mix(4,8,e),'cab':4,'braco':{'dirs':((mix(.10,.05,e),mix(.98,-.95,e),mix(-.02,.0,e)+.9*sen(180*e)),(mix(-.1,-.0,e),mix(1,-1,e),mix(.02,.05,e)+.9*sen(180*e))),'mao':((0,mix(1,-1,e),.05+.9*sen(180*e)),(-1 if 0 else -.9,0,.3)),'dedos':(6,8,4),'clav':(mix(-12,0,e),0)},'perna':{'torn':(.10,t.y,t.z),'polo':(.05,-.2,1),'ponta':(.05,-.9,mix(.55,.25,e)),'dorso':(0,.45,.9)}})
    return f
@ex('abdominal-declinado',['Abdominal declinado'],66,16,0,'Desça devagar, sem soltar o corpo','Suba o tronco, soltando o ar')
def _(c,mt): q=V((0,0,.60)); pn=decl(mt,q,-15); return lambda e: chao_abd(c,mix(0,14,e),mix(0,12,e),mix(2,8,e),q=q,incl=mix(-105,-62,e),pernas=pn)
@ex('abdominal-bola',['Abdominal na bola'],66,12,0,'Desça devagar, esticando sobre a bola','Curve o tronco para cima, soltando o ar')
def _(c,mt):
    o=bola(mt,.27); o.location=(0,.10,.27); q=V((0,-.10,.27+.335 if not F else .27+.35)); pn={'torn':(.17,-.60,c.calc),'polo':(.1,-.4,1),'ponta':(.15,-1,0)}; return lambda e: chao_abd(c,mix(-14,14,e),mix(-10,18,e),mix(0,12,e),q=q,incl=-86,pernas=pn)
@ex('abdominal-peso',['Abdominal com peso'],66,18,0,'Desça devagar, com o peso no peito','Suba o tronco apertando a barriga')
def _(c,mt):
    d=movel(); disco(.0001,.125,.035,d,mt)
    def f(e):
        q=V((0,0,DEIT+.012)); b={'pelve':q,'incl':-90,'lomb':mix(0,24,e),'tor':mix(0,16,e),'pesc':mix(2,12,e),'cab':mix(1,5,e),'perna':{'torn':(.15,-.50,c.calc),'polo':(.1,-.4,1),'ponta':(.15,-1,0)}}; c.pose({**b,'braco':NEUTRO()}); R=c.R['Spine_Upper']; P0=c.H['Neck']+R@V((0,-.165 if not F else -.185,-.10)); d.location=P0; gira(d,R@V((0,1,0))); k=P0+R@V((.145,-.0,-.075)); c.pose({**b,'braco':{'punho':tuple(k),'polo':tuple(R@V((1,.1,-.6))),'mao':(tuple(R@V((-.12,-.05,1))),tuple(R@V((-.3,-1,0)))),'dedos':(18,30,8)}})
    return f
@ex('toque-calcanhar',['Toque no calcanhar'],40,34,0,'Incline para um lado','Incline para o outro lado, tocando o calcanhar')
def _(c,mt):
    def f(e):
        g=mix(-1,1,s_(e)); q=V((0,0,DEIT+.012)); b={'pelve':q,'incl':-90,'lomb':16,'tor':12,'pesc':8,'cab':4,'lado':24*g,'perna':{'torn':(.16,-.40,c.calc),'polo':(.1,-.4,1),'ponta':(.15,-1,0)}}; c.pose({**b,'braco':NEUTRO()})
        def br(L,s): S=c.fim['S'+L]; return {'dirs':((.16,-1,(.10-S.z)*1.2),(.06,-1,.0)),'mao':((-.05,-1,-.02),(-1,0,0)),'dedos':(5,6,4)}
        c.pose({**b,'braco':{'L':br('L',1),'R':br('R',-1)}})
    return f,lambda e:.55+.45*abs(2*e-1)
def rolar(c,mt,obj):
    lc=(c.J['Shin_L']-c.J['Thigh_L']).length; K=V((0,.30,.055)); pn={'torn':(.12,K.y+.40,.055),'polo':(.0,-1,-.3),'ponta':(0,1,-.12),'dorso':(0,-.12,-1)}
    if obj=='barra': b=barra(mt); r=.207; x=.24
    else: b=movel(); r=.09; x=.13; cil((-.19,0,0),(.19,0,0),.016,mt['aco'],32,.003,b); [cil((g*.055,0,0),(g*.19,0,0),.02,mt['borracha2'],32,.004,b) for g in (-1,1)]; disco(-.018,r,.03,b,mt); disco(.018,r,.03,b,mt)
    def f(e):
        a=mix(46 if obj!='barra' else 42,8,e); q=K+V((0,0,.062*sen(a)))+V((0,-sen(a),cos(a)))*lc*.99; i=mix(80,62,e); S=ombros(c,q,i); y=S.y-math.sqrt(max(.0001,(ALC(c)*.985)**2-(S.z-r)**2-(x-.209)**2)); c.pose({'pelve':q,'incl':i,'lomb':mix(0,8,e),'tor':mix(0,10,e),'pesc':-6,'cab':-6,'braco':NEUTRO(),'perna':pn}); S=c.fim['SL']; y=S.y-math.sqrt(max(.0001,(ALC(c)*.98)**2-(S.z-r)**2-(x-S.x)**2)); c.pose({'pelve':q,'incl':i,'lomb':mix(0,8,e),'tor':mix(0,10,e),'pesc':-6,'cab':-6,'braco':{'pega':(x,y,r),'polegar':DENTRO,'polo':(.8,.4,.2)},'perna':pn}); b.location=(0,y,r); b.rotation_euler=(y/r,0,0)
    return f,lambda e:1-.5*e
@ex('rolinho',['Rolinho abdominal'],66,12,1,'Role para a frente sem arquear as costas','Volte puxando com a barriga')
def _(c,mt): return rolar(c,mt,'roda')
@ex('rolinho-barra',['Rolinho com barra'],60,12,1,'Role para a frente sem arquear as costas','Volte puxando com a barriga')
def _(c,mt): return rolar(c,mt,'barra')
def prancha_alta(c,zp=0,zo=.60): L=c.perna+c.torax; t=V((.09,.78,zp+.20)); a=math.asin((zo-t.z)/L); p=t+V((0,-math.cos(a),math.sin(a)))*c.perna*.998; p.x=0; return t,math.degrees(a),p
PE_CHAO={'polo':(0,0,-1),'ponta':(0,-.30,-.95),'dorso':(0,-.95,.30)}
@ex('escalador',['Escalador'],66,12,0,'Troque de perna sem subir o quadril','Traga o joelho até o peito')
def _(c,mt):
    def f(e):
        e%=1; t,a,p=prancha_alta(c,zo=min(.60,topo_mao(c,.22,.02))-.0); p.z+=.0; S=ombros(c,p,90-a); u=s_(1-abs(2*((e*2)%1)-1)); k=(u,0) if e<.5 else (0,u)
        def pn(k): return {**PE_CHAO,'torn':(.10,mix(t.y,p.y-.02,k),mix(t.z,.26,k)+.06*sen(180*k)),'polo':(mix(0,.05,k),mix(0,-1,k),mix(-1,-.15,k)),'ponta':(0,mix(-.30,-.2,k),-.95)}
        c.pose({'pelve':p,'incl':90-a,'pesc':-12,'cab':-14,'braco':{'punho':(.22,S.y+.01,MZ),'polo':(.5,1,.1),'mao':((0,-1,-.12),(-1,0,0)),'dedos':(4,4,5)},'perna':{'L':pn(k[0]),'R':pn(k[1])}})
    return f,META
EX['escalador']['ciclo']=1.5
@ex('recolhimento-bola',['Recolhimento de pernas na bola'],64,12,0,'Estique as pernas devagar','Puxe os joelhos até o peito')
def _(c,mt):
    o=bola(mt,.27)
    def f(e):
        yh=-.55; q=V((0,mix(.12,-.08,e),mix(.66,.80,e))); S0=V((0,yh+mix(.0,-.03,e),MZ+c.arma*.985)); d=S0-q; i=math.degrees(math.atan2(-d.y,d.z)); q=S0-d.normalized()*c.torax; i=math.degrees(math.atan2(-d.y,d.z)); S=ombros(c,q,i); yb=mix(q.y+.70,q.y+.40,e); o.location=(0,yb,.27); T=V((.09,mix(q.y+c.perna*.985,q.y+.26,e),mix(.625,.585,e))); c.pose({'pelve':q,'incl':i,'pesc':-12,'cab':-10,'braco':{'punho':(.20,yh+.02,MZ),'polo':(.5,1,.1),'mao':((0,-1,-.12),(-1,0,0)),'dedos':(4,4,5)},'perna':{'torn':tuple(T),'polo':(.0,-1,-.6),'ponta':(0,1,-.25),'dorso':(0,-.25,-1)}})
    return f
@ex('dead-bug',['Dead bug'],58,20,0,'Volte ao meio e troque de lado','Estique um braço e a perna contrária')
def _(c,mt):
    def f(e):
        e%=1; u=s_(1-abs(2*((e*2)%1)-1)); q=V((0,0,DEIT-(.011 if F else .019))); br=lambda k:{'dirs':((.02,mix(-.05,.97,k),mix(1,.10,k)),(-.05,mix(-.05,1,k),mix(1,.08,k))),'mao':((0,mix(-.05,1,k),mix(1,.08,k)),(-1,0,0)) if 0 else ((0,mix(-.05,1,k),mix(1,.08,k)),(-.95,0,.1)),'dedos':(6,8,4),'clav':(mix(0,-12,k),0)}
        def pn(k): lc=.41; K=q+V((0,-sen(mix(4,82,k)),cos(mix(4,82,k))))*lc; T=K+V((0,-1,mix(.02,.06,k)))*.39; return {'torn':(.10,T.y,T.z),'polo':(.02,-.1,1),'ponta':(.05,-.6,.8),'dorso':(0,.8,.6)}
        a,b_=(u,0) if e<.5 else (0,u); c.pose({'pelve':q,'incl':-90,'pesc':5,'cab':4,'braco':{'L':br(a),'R':br(b_)},'perna':{'R':pn(a),'L':pn(b_)}})
    return f,META
EX['dead-bug']['ciclo']=5.5
def duas(c,mt,corpo,caminho,T): # as duas mãos na mesma manopla
    P=Puxador(mt,'alca')
    def f(e): G=caminho(e); corpo(e,{'L':{'pega':(G.x+.0,G.y,G.z+.042),'polegar':CIMA,'polo':(.7,.3,-1)},'R':{'pega':(-G.x+.0,G.y-.012,G.z-.042),'polegar':CIMA,'polo':(.7,.3,-1)}}); T.vai(P.vai(c,T.pol,'L'))
    return f
@ex('pallof',['Pallof press'],22,10,0,'Traga as mãos de volta ao peito','Estique os braços sem deixar o corpo girar')
def _(c,mt):
    q=V((0,0,ALT(c,.965))); S=ombros(c,q,2); T=Torre(mt,(1.15,-.25),(-1,0,0),zp=S.z-.12); return duas(c,mt,lambda e,b:c.pose({'pelve':q,'incl':2,'braco':b,'perna':{'torn':(.20,0,c.calc),'polo':(.3,-1,0),'ponta':(.25,-1,0)}}),lambda e:V((0,S.y-mix(.20,ALC(c)*.86,e),S.z-mix(.16,.12,e))),T),lambda e:.5+.5*e
def torcer(c,mt,cima):
    q=V((0,0,ALT(c,.95))); S=ombros(c,q,4); T=Torre(mt,(1.25,-.30),(-1,0,0),zp=1.85 if cima else .20)
    def corpo(e,b): g=mix(34,-34,s_(e)); c.pose({'pelve':q,'incl':4,'giro':g,'pesc':0,'braco':b,'perna':{'torn':(.24,0,c.calc),'polo':(.35,-1,0),'ponta':(.3,-1,0)}})
    def cam(e): a=mix(46,-46,s_(e)); r=.50; z=mix(.16,-.42,e) if cima else mix(-.42,.16,e); r=math.sqrt(max(.01,(.46 if F else .48)**2-z*z)); return V((r*sen(a),S.y-r*cos(a),S.z+z))
    return duas(c,mt,corpo,cam,T)
@ex('rotacao-polia',['Rotação na polia'],14,12,0,'Volte devagar, controlando o giro','Puxe em diagonal para baixo, girando o tronco')
def _(c,mt): return torcer(c,mt,True)
@ex('rotacao-baixo-cima',['Rotação de baixo para cima'],14,12,0,'Volte devagar, controlando o giro','Leve em diagonal para cima, girando o tronco')
def _(c,mt): return torcer(c,mt,False)
@ex('abdominal-sentado-polia',['Abdominal sentado na polia'],62,12,0,'Volte devagar, sem mexer o quadril','Curve o tronco para a frente, soltando o ar')
def _(c,mt):
    q=V((0,0,.56)); z=.56-(.1 if F else .085); caixa((0,.03,z-.0375),(.40,.38,.075),mt['estofo'],ch=.025); [(cil((g*.15,.03,z-.07),(g*.15,.03,.03),.028,mt['ferro']),cil((g*.15,-.18,.03),(g*.15,.24,.03),.026,mt['ferro'])) for g in (-1,1)]; T=Torre(mt,(0,1.05),(0,-1,0),zp=2.0); P=Puxador(mt,'corda'); P.comp=.42
    def f(e):
        b=dict(incl=mix(0,14,e),lomb=mix(0,24,e),tor=mix(0,18,e),pesc=mix(4,14,e),cab=mix(0,8,e)); senta(c,q,NEUTRO(),**b); R=c.R['Head']; H=c.H['Head']+R@V((0,-.135,-.075)); senta(c,q,{'pega':tuple(H+V((.105,0,0))),'polegar':tuple(R@V((0,.5,1))),'polo':tuple(R@V((.35,-.25,-1)))},**b); T.vai(P.vai(c,T.pol))
    return f
@ex('flexao-lateral',['Flexão lateral com halter'],14,10,0,'Incline devagar para o lado do halter','Suba usando a lateral da barriga')
def _(c,mt):
    h=Halteres(mt,'L')
    def f(e):
        g=mix(24,-10,e); b={'pelve':(0,0,ALT(c,.985)),'incl':2,'lado':g,'perna':{'torn':(.15,0,c.calc),'polo':(.2,-1,0),'ponta':(.25,-1,0)}}; c.pose({**b,'braco':NEUTRO()}); H=c.H['Head']+c.R['Head']@V((0,.045,.045)); R=c.R['Head']; k=H+R@V((-.125,.02,-.02)); pr=R@V((-1,-.15,.25)); ma=R@V((.95,.28,.22)); th=R@V((0,-.2,-1)); es=lambda v:(-v.x,v.y,v.z); c.pose({**b,'braco':{'L':{'dirs':((LX+.06,-.0,-1),(LX+.02,-.06,-1)),'polegar':FRENTE},'R':{'punho':es(k),'polo':es(pr),'mao':(es(ma),es(th)),'dedos':(14,18,5)}}}); h.vai(c)
    return f
@ex('prancha-lateral',['Prancha lateral'],16,12,0,'Desça o quadril devagar','Suba o quadril até o corpo ficar reto')
def _(c,mt):
    u=(c.J['ForeArm_R']-c.J['UpperArm_R']).length; zs=.053+u*.99; Fp=V((.72,0,.109)); est={}
    def f(e):
        zq=mix(.226,.366 if not F else .371,s_(e)); ph=math.asin((zq-Fp.z)/(c.perna*.94)); q=V((Fp.x-c.perna*.94*math.cos(ph),0,zq)); pn={'L':{'torn':(Fp.x,-.03,Fp.z+.055),'polo':(0,-1,.1),'ponta':(.15,-1,0),'dorso':(-1,-.15,.1)},'R':{'torn':(-Fp.x,.03,Fp.z-.058),'polo':(0,-1,.1),'ponta':(-.15,-1,0),'dorso':(-1,-.15,.1)}}; th=20
        for _ in range(9):
            ba=Matrix.Rotation(rad(-90+th),3,'Y'); b={'pelve':q,'base':ba,'perna':pn,'lado':0}; c.pose({**b,'braco':{'L':{'punho':(.05,-.05,zq+.16),'polo':(0,.3,1),'mao':((1,-.2,-.5),(0,-1,0))},'R':NEUTRO()}}); er=zs-c.fim['SR'].z; th+=math.degrees(er/c.torax)*.9
        S=c.fim['SR']; c.pose({**b,'braco':{'L':{'punho':(q.x-.02,-.10,zq+.185),'polo':(-.4,.2,1),'mao':((.7,.1,-.55),(.3,-1,0)),'dedos':(18,24,6)},'R':{'dirs':((.02,0,-1),(.10,-1,-.02)),'mao':((.1,-1,-.02),(-1,0,0.05)),'dedos':(6,8,5)}}})
    return f,lambda e:.55+.45*e
