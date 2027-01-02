from exs4 import *
PI2=2*math.pi
def pisada(c,p,a,b,st,heel,lift,z0=0): # um passo inteiro: p de 0 a 1, começa com o pé na frente
    p%=1; lf=.135
    def apoio_(u):
        y=mix(a,b,u); be=-12*(1-su(u,0,.18))+heel*su(u,.55,1)**1.25
        return (y+lf*cos(be)+c.calc*.9*sen(be),.012+lf*sen(be)+c.calc*.93*cos(be),be) if be>0 else (y+lf,c.calc+.004-.10*sen(be),be)
    if p<st: y,z,be=apoio_(p/st)
    else: u=(p-st)/(1-st); A,B_=apoio_(1),apoio_(0); k=s_(u); y=mix(A[0],B_[0],k); z=mix(A[1],B_[1],k)+lift*sen(180*u**.75); be=mix(A[2],B_[2],k)+(28 if lift>.15 else 6)*sen(180*u**.8)
    return {'torn':(.085,y,z+z0),'polo':(.05,-1,.1),'ponta':(.06,-cos(be),-sen(be)),'dorso':(0,-sen(be),cos(be))}
def andar(c,correr,z0=0,carga=None):
    a,b,st,heel,lift=(-.34,.20,.40,52,.24) if correr else (-.42,.13,.60,42,.055); trav=(b-a)/st
    def f(e):
        e%=1; w=math.cos(PI2*e); z=(ALT(c,.945)-.022*math.cos(2*PI2*(e-.2)) if correr else ALT(c,.965)-.010*math.cos(2*PI2*e))+z0; A=34 if correr else 20
        def br(s): t=(-4 if correr else 2)+A*s; fo=t+(88 if correr else 18+8*s); return {'dirs':((LX+.02,-sen(t),-cos(t)),(-.16 if correr else .0,-sen(fo),-cos(fo))),'polegar':(0,-cos(fo),sen(fo)),'dedos':(55,65,25)}
        bs=carga(c) if carga else {'L':br(-w),'R':br(w)}
        c.pose({'pelve':(0,0,z),'incl':9 if correr else 3,'giro':(9 if correr else 6)*w*(0 if carga else 1),'pesc':-4 if correr else -1,'braco':bs,'perna':{'L':pisada(c,e,a,b,st,heel,lift,z0),'R':pisada(c,e+.5,a,b,st,heel,lift,z0)}})
    return f,trav
def esteira(c,mt,correr):
    h=.16; f0,trav=andar(c,correr,h+.002); sp=trav/3; n=int(1.35/sp)+1; L=n*sp; y0=-.72; caixa((0,y0+L/2,h-.012),(.50,L,.02),mt['borracha2'],ch=.006); caixa((0,y0+L/2,h-.07),(.46,L-.04,.09),mt['ferro'],ch=.01); [caixa((g*.30,y0+L/2,h-.04),(.10,L+.10,.10),mt['placaA'],ch=.015) for g in (-1,1)]; fx=[movel() for _ in range(n)]; [caixa((0,0,0),(.50,.010,.004),mt['ferro'],ch=.001,pai=x) for x in fx]
    caixa((0,y0-.14,.17),(.70,.30,.30),mt['placaA'],ch=.04)
    for g in (-1,1): cil((g*.33,y0-.12,.1),(g*.33,y0-.02,1.18),.03,mt['ferro']); cil((g*.33,y0-.02,1.12),(g*.33,y0+.42,1.04),.022,mt['borracha2']); cil((g*.33,y0+.42,1.04),(g*.33,y0+.30,.15),.020,mt['ferro'])
    caixa((0,y0-.02,1.24),(.66,.06,.24),mt['placaA'],(-24,0,0),.02); caixa((0,y0+.018,1.25),(.40,.02,.15),mt['borracha'],(-24,0,0),.006)
    def f(e):
        f0(e)
        for i,x in enumerate(fx): x.location=(0,y0+((i*sp+trav*(e%1))%L),h-.001)
    return f,META
@ex('esteira',['Esteira'],58,10,0,'Passada natural, sem bater o pé','Olhe para a frente, com o corpo solto')
def _(c,mt): return esteira(c,mt,True)
@ex('caminhada-esteira',['Caminhada na esteira'],58,10,0,'Postura reta, ombros soltos','Caminhe em ritmo firme')
def _(c,mt): return esteira(c,mt,False)
@ex('fazendeiro',['Caminhada do fazendeiro'],40,10,0,'Peito aberto e ombros firmes','Caminhe com passos curtos')
def _(c,mt):
    h=Halteres(mt,r=.085,l=.17); f0,_t=andar(c,False,0,lambda c:{'dirs':((LX+.07,-.0,-1),(LX+.05,-.05,-1)),'polegar':FRENTE}); return (lambda e:(f0(e),h.vai(c))[0]),META
def pedal(c,C,r,e,be,x=.11,deitado=False):
    t=PI2*e; bo=V((x,C[1]-r*math.sin(t),C[2]+r*math.cos(t)))
    if deitado: pt=V((0,-sen(18),cos(18))); ds=V((0,cos(18),sen(18)))
    else: pt=V((0,-cos(be),-sen(be))); ds=V((0,-sen(be),cos(be)))
    k=bo+ds*.022-pt*.125+ds*c.calc*.92; return bo,{'torn':tuple(k),'polo':(.05,-1,.3) if not deitado else (.05,-.1,1),'ponta':tuple(pt+V((.05,0,0))),'dorso':tuple(ds)}
def bike(c,mt,deitado):
    r=.165; HB=-.50 if F else -.55
    if deitado: q=V((0,.40,.56)); C=V((0,q.y-.775+r-.10,.46)); z=q.z-(.1 if F else .085); caixa((0,q.y+.0,z-.035),(.36,.34,.07),mt['estofo'],ch=.025); enc=V((0,sen(28),cos(28))); tr=V((0,-cos(28),sen(28))); p=q+enc*.34-tr*(DOR+.0375); caixa(p,(.34,.075,.50),mt['estofo'],(-28,0,0),.025); cil((0,q.y,z-.07),(0,q.y,.10),.04,mt['ferro']); cil(p-tr*.04,(0,q.y+.12,z-.05),.025,mt['ferro']); [(cil((g*.24,q.y-.06,z+.02),(g*.24,q.y+.10,z+.02),.017,mt['borracha2']),cil((g*.24,q.y+.02,z+.02),(g*.15,q.y+.02,z-.05),.014,mt['ferro'])) for g in (-1,1)]; cil((0,q.y+.35,.09),(0,C.y-.25,.09),.045,mt['ferro']); [cil((-.26,y,.03),(.26,y,.03),.03,mt['ferro']) for y in (q.y+.35,C.y-.25)]; caixa((0,C.y-.02,C.z-.14),(.09,.50,.46),mt['placaA'],ch=.05); cil((0,C.y-.16,C.z+.05),(0,C.y-.02,1.10),.026,mt['ferro']); caixa((0,C.y-.0,1.12),(.26,.04,.17),mt['borracha'],(-20,0,0),.015)
    else:
        q=V((0,.17,1.03)); C=V((0,-.10,.36)); z=q.z-(.095 if F else .08); caixa((0,q.y+.03,z-.03),(.20,.25,.06),mt['estofo'],ch=.028); cil((0,q.y+.02,z-.05),(0,q.y-.06,.45),.024,mt['aco']); cil((0,q.y-.05,.62),(0,C.y+.03,C.z),.035,mt['ferro']); cil((0,C.y,C.z),(0,-.62,.60),.035,mt['ferro']); cil((0,q.y-.05,.60),(0,-.60,.78),.035,mt['ferro']); cil((0,-.66,.30),(0,-.55,1.12),.032,mt['ferro']); cil((-.20,HB,1.13),(.20,HB,1.13),.017,mt['borracha2']); [cil((g*.20,HB,1.13),(g*.20,HB-.16,1.16),.017,mt['borracha2']) for g in (-1,1)]; caixa((0,-.62,1.24),(.20,.035,.13),mt['borracha'],(-25,0,0),.012); cil((0,-.66,.30),(0,-.72,.03),.03,mt['ferro']); cil((0,C.y,C.z),(0,.36,.03),.03,mt['ferro']); cil((0,-.72,.05),(0,.36,.05),.03,mt['ferro']); [cil((-.24,y,.03),(.24,y,.03),.03,mt['ferro']) for y in (-.72,.36)]; w=movel(); w.location=(0,-.50,.34); disco(.0001,.23,.03,w,mt)
    br=[vara(.013,mt['aco']) for _ in 'LR']; pd=[movel() for _ in 'LR']; [caixa((0,0,0),(.10,.09,.022),mt['borracha2'],ch=.006,pai=o) for o in pd]; cil((-.065,C.y,C.z),(.065,C.y,C.z),.03,mt['aco'])
    def f(e):
        P={}
        for g,L,a,o,d in zip((1,-1),'LR',br,pd,(0,.5)):
            be=14+10*math.sin(PI2*(e+d)+2.4); bo,P[L]=pedal(c,C,r,e+d,be,deitado=deitado); m=V((g*bo.x,bo.y,bo.z)); o.location=m; o.rotation_euler=(rad(be),0,0) if not deitado else (rad(-72),0,0); estica(a,(g*.062,C.y,C.z),(g*.062,bo.y,bo.z))
        if deitado: c.pose({'pelve':q,'incl':-28,'pesc':10,'cab':6,'braco':{'pega':(.24,q.y+.0,q.z-(.1 if F else .085)+.02),'polegar':FRENTE,'polo':(.6,1,0)},'perna':P})
        else: c.pose({'pelve':q,'incl':34,'pesc':-14,'cab':-10,'braco':{'pega':(.20,HB-.06,1.14),'polegar':(0,-.97,.18),'polo':(.6,.3,-1)},'perna':P})
    return f,META
@ex('bicicleta',['Bicicleta'],62,10,0,'Joelho quase reto no ponto mais baixo','Pedale em ritmo constante')
def _(c,mt): return bike(c,mt,False)
@ex('bicicleta-reclinada',['Bicicleta reclinada'],62,12,0,'Costas apoiadas no encosto','Pedale em ritmo constante')
def _(c,mt): return bike(c,mt,True)
@ex('eliptico',['Elíptico'],56,10,0,'Pé inteiro na plataforma','Movimento contínuo, usando também os braços')
def _(c,mt):
    X=.13; pv=V((0,-.50,.90)); W=V((0,.78,.36)); q0=V((0,.02,1.02)); pl=[movel() for _ in 'LR']; [caixa((0,0,0),(.13,.36,.035),mt['borracha2'],ch=.012,pai=o) for o in pl]; lv=[vara(.022,mt['placaA']) for _ in 'LR']; l2=[vara(.022,mt['placaA']) for _ in 'LR']; hb=[vara(.018,mt['borracha2']) for _ in 'LR']; vg=[vara(.024,mt['ferro']) for _ in 'LR']; v2=[vara(.024,mt['ferro']) for _ in 'LR']; cr=[vara(.016,mt['aco']) for _ in 'LR']; w=movel(); w.location=W; disco(.0001,.27,.05,w,mt); cil((-.20,W.y,W.z),(.20,W.y,W.z),.025,mt['aco']); [cil((g*.07,W.y,W.z),(g*.07,W.y+.05,.03),.028,mt['ferro']) for g in (-1,1)]
    cil((-.30,pv.y,pv.z),(.30,pv.y,pv.z),.028,mt['ferro']); cil((0,pv.y-.10,pv.z+.30),(0,pv.y-.16,.03),.035,mt['ferro']); cil((0,pv.y-.16,.03),(0,W.y+.2,.03),.03,mt['ferro']); [cil((-.28,y,.03),(.28,y,.03),.03,mt['ferro']) for y in (pv.y-.16,W.y+.2)]; cil((0,pv.y-.13,pv.z),(0,pv.y,pv.z),.028,mt["ferro"]); caixa((0,pv.y-.10,pv.z+.36),(.24,.04,.16),mt['borracha'],(-22,0,0),.014)
    def f(e):
        P,B_={},{}
        for i,(g,L) in enumerate(zip((1,-1),'LR')):
            t=PI2*(e+.5*i); y=.0-.19*math.sin(t); z=.25+.085*math.cos(t); pl[i].location=(g*X,y-.03,z); be=10+8*math.sin(t+.8); pl[i].rotation_euler=(rad(be*.5),0,0); P[L]={'torn':(X,y+.06,z+.022+c.calc+.012),'polo':(.05,-1,.1),'ponta':(.05,-cos(be*.5),-sen(be*.5)),'dorso':(0,-sen(be*.5),cos(be*.5))}
            pin=V((g*.16,W.y-.17*math.sin(t),W.z+.10*math.cos(t)-.02)); a=math.asin(max(-.6,min(.6,(y-.22-pv.y)/.66))) ; an=.95*a; bt=pv+V((g*.25,.66*math.sin(an),-.66*math.cos(an))); estica(lv[i],pin,bt+V((-g*.06,0,0))); estica(cr[i],(g*.16,W.y,W.z),pin); tp=pv+V((g*.25,-.30*math.sin(an-.40),.30*math.cos(an-.40))); estica(vg[i],bt,V((tp.x,pv.y,pv.z))); estica(v2[i],V((tp.x,pv.y,pv.z)),tp); fr=pv+V((g*.25,-.44*math.sin(an-.40),.44*math.cos(an-.40))); estica(hb[i],tp,fr+V((0,0,.05)))
            d_=(fr-tp).normalized(); B_[L]={'pega':(.25,fr.y,fr.z-.03),'polegar':(0,d_.y,d_.z),'polo':(.7,.3,-1)}
            estica(l2[i],(g*X,y+.10,z-.03),pin)
        c.pose({'pelve':q0,'incl':5,'giro':5*math.sin(PI2*e),'pesc':-2,'braco':B_,'perna':P})
    return f,META
@ex('escada',['Escada'],56,12,0,'Pise com o pé inteiro','Suba em ritmo constante, tronco reto')
def _(c,mt):
    h,d=.18,.23; a,zt=-.25,.60; N=range(-4,5); st=[movel() for _ in N]; [caixa((0,0,-.02),(.50,d+.02,.04),mt['placaA'],ch=.008,pai=o) for o in st]; [caixa((0,-d/2+.01,-.10),(.48,.02,h),mt['ferro'],ch=.004,pai=o) for o in st]; caixa((0,-1.02,.62),(.62,.52,1.24),mt['ferro'],ch=.04); q=V((0,.02,zt-.6*2*h+c.calc+c.perna*.972)); zr=q.z+.02
    for g in (-1,1): cil((g*.34,-.80,zr+.06),(g*.34,.02,zr),.020,mt['borracha2']); cil((g*.34,.02,zr),(g*.34,.16,.03),.026,mt['ferro']); cil((g*.34,.30,.03),(g*.34,-1.2,.03),.03,mt['ferro']); cil((g*.29,-.78,.03+.99),(g*.29,.44,.03),.026,mt['ferro'])
    caixa((0,-.86,1.42),(.36,.05,.24),mt['borracha'],(-20,0,0),.02); cil((0,-.95,1.2),(0,-.88,1.36),.03,mt['ferro'])
    def pn(p):
        p%=1; S_=.60; pos=lambda u:(a+2*d*u,zt-2*h*u)
        if p<S_: y,z=pos(p); be=26*su(p/S_,.80,1)
        else: u=(p-S_)/(1-S_); A=pos(S_); k=s_(u); y=mix(A[0],a,s_(su(u,.25,1))); z=mix(A[1],zt,s_(su(u,0,.72)))+.05*sen(180*u); be=mix(26,0,k)+14*sen(180*u)
        return {'torn':(.10,y+.04+.03*sen(be),z+c.calc+.006+.135*sen(be)*.9),'polo':(.05,-1,.1),'ponta':(.05,-cos(be),-sen(be)),'dorso':(0,-sen(be),cos(be))}
    def f(e):
        e%=1
        for i,o in zip(N,st): o.location=(0,a-.045+2*d*e-i*d,zt-2*h*e+i*h)
        c.pose({'pelve':q+V((0,0,.012*math.cos(2*PI2*e))),'incl':8,'pesc':-4,'braco':{'pega':(.34,-.30,zr+.022),'polegar':(0,-1,.07),'polo':(.6,1,-.3)},'perna':{'L':pn(e),'R':pn(e+.5)}})
    return f,META
@ex('remo',['Remo'],66,12,0,'Estique os braços, incline e dobre os joelhos','Empurre com as pernas, depois puxe à barriga')
def _(c,mt):
    fy,fz=-.80,.33; zq=.53; zs=zq-(.1 if F else .085); cil((0,-1.05,.33),(0,.62,.29),.035,mt['ferro']); [cil((-.26,y,.03),(.26,y,.03),.03,mt['ferro']) for y in (-1.2,.55)]; cil((0,.55,.03),(0,.55,.29),.03,mt['ferro']); cil((0,-1.2,.03),(0,-1.1,.33),.03,mt['ferro']); w=movel(); w.location=(0,-1.22,.42); disco(.0001,.27,.09,w,mt); [(caixa((g*.12,fy-.075,fz-.015),(.11,.03,.27),mt['placaA'],(38,0,0),.01)) for g in (-1,1)]; cil((-.14,fy-.05,.33),(.14,fy-.05,.33),.02,mt['ferro']); se=movel(); caixa((0,0,zs-.03),(.30,.24,.06),mt['estofo'],ch=.025,pai=se); caixa((0,0,zs-.085),(.10,.18,.06),mt['ferro'],ch=.01,pai=se); P=Puxador(mt,'reta',.25); cb=vara(.005,mt['aco'])
    def f(e):
        l,b,a=s_(su(e,0,.68)),s_(su(e,.30,.88)),s_(su(e,.58,1)); q=V((0,mix(fy+.44,fy+c.perna*.95,l),zq)); i=mix(26,-20,b); S=ombros(c,q,i); se.location=(0,q.y+.01,0); zh=mix(S.z-.26,S.z-.27,a); R=mix(ALC(c)*.97,.30,a); y=S.y-math.sqrt(max(.01,R*R-(S.z-zh)**2)) if a<.01 else mix(S.y-math.sqrt((ALC(c)*.97)**2-.26**2),S.y-.13,a)
        be=mix(-38,-60,l); c.pose({'pelve':q,'incl':i,'pesc':-i*.3,'cab':0,'braco':{'pega':(.17,y,zh),'polegar':DENTRO,'polo':(.5,.9,-.5)},'perna':{'torn':(.12,fy,fz+.02),'polo':(.05,-.2,1),'ponta':(.08,-cos(52),sen(52)),'dorso':(0,sen(52),cos(52))}}); P.vai(c,(0,-1.1,.55)); estica(cb,meio(c),(0,-1.12,.58))
    return f
@ex('pular-corda',['Pular corda'],30,8,0,'Gire a corda com os punhos','Salte baixo, na ponta dos pés',zoom=.80)
def _(c,mt):
    n=18; sg=[vara(.005,mt['aco']) for _ in range(n)]; cb=[vara(.014,mt['borracha2']) for _ in 'LR']; mv=movel()
    def f(e):
        e%=1; ph=PI2*e; j=max(0,-math.cos(ph-.15)); dz=.075*j**.8; be=mix(16,34,j); q=V((0,0,ALT(c,.955)+dz+.02)); T=V((.07,.135*cos(be)+c.calc*.9*sen(be)-.13,.012+.135*sen(be)+c.calc*.92*cos(be)+dz)); wy,wz=-.02*math.sin(ph),.02*math.cos(ph)
        c.pose({'pelve':q,'incl':4,'pesc':-2,'braco':{'dirs':((.30,.05,-1),(.45,-.95+wy*3,-.30+wz*3)),'polegar':(.80,-.42,.1)},'perna':{'torn':tuple(T),'polo':(.05,-1,0),'ponta':(.05,-cos(be),-sen(be)),'dorso':(0,-sen(be),cos(be))}})
        A,Z=c.centro['L'],c.centro['R']; d=V((0,-math.sin(ph),math.cos(ph))); m=(A+Z)/2; r=m.z-.018; pts=[]
        for k in range(n+1): t=math.pi*k/n; x=mix(A.x+.05,.50,math.sin(t))*math.cos(t) if 0 else (A.x+.06)*math.cos(t)*(1+.35*math.sin(t)); pts.append(V((x,m.y,m.z))+d*(r if d.z<0 else r)*math.sin(t)**.72)
        for s,a,b in zip(sg,pts,pts[1:]): estica(s,a,b)
        for o,k,g in zip(cb,(A,Z),(1,-1)): estica(o,k-V((g*.06,-.03,0)),k+V((g*.075,-.035,0)))
    return f,META
@ex('corda-naval',['Corda naval'],52,14,0,'Joelhos dobrados e coluna reta','Faça ondas rápidas, um braço de cada vez')
def _(c,mt):
    n=26; L0=1.75; sg={L:[vara(.019,mt['borracha2']) for _ in range(n)] for L in 'LR'}; caixa((0,-.55-L0-.06,.07),(.16,.10,.14),mt['ferro'],ch=.01); q=quadril(c,20,50); i=28; S=ombros(c,q,i)
    def f(e):
        e%=1; B_={}; A=.13
        for L,s in (('L',0),('R',math.pi)): z=S.z-.32+A*math.sin(PI2*e+s); B_[L]={'pega':(.20,S.y-(.245 if F else .29),z),'polegar':mixv((0,.1,1),(0,.9,.3),0) if 0 else (-.2,.35,1),'polo':(.6,.7,-.8)}
        c.pose({'pelve':q,'incl':i,'pesc':-10,'cab':-6,'braco':B_,'perna':pe(c,.20,polo=(.3,-1,0))})
        for g,L,s in ((1,'L',0),(-1,'R',math.pi)):
            H=c.centro[L]; e_=c.eixo[L]; pts=[H+V((0,.02,.07))]; 
            for k in range(n):
                u=k/(n-1); base=mix(H.z-A*math.sin(PI2*e+s),.03,su(u,0,.55)**.8); amp=A*(1-u)**.8*(1+.5*math.sin(math.pi*u)); z=base+amp*math.sin(PI2*(e-1.7*u)+s)+.10*(1-abs(1-2*min(1,u*1.4)))*0; pts.append(V((mix(H.x,g*.05,u),mix(H.y-.02,-.55-L0,u),max(.02,z))))
            for o,a,b in zip(sg[L],pts,pts[1:]): estica(o,a,b)
    return f,META
# ---- os quatro primeiros ----
@ex('supino',['Supino reto com barra'],32,30,1,'Desça devagar até o peito','Empurre para cima, soltando o ar')
def _(c,mt): r=supinar(c,mt,0,.395,.395,.28,.186,'barra'); suporte(mt,.56,.72,.95); return r[:2]
@ex('rosca',['Rosca simultânea com halteres'],30,8,0,'Desça devagar, sem balançar','Suba com o cotovelo parado, soltando o ar',incha=.013)
def _(c,mt): return roscas(c,mt,'gira')
@ex('triceps',['Tríceps na polia com barra'],66,10,0,'Volte devagar, com o cotovelo parado','Empurre até esticar, soltando o ar',incha=.011)
def _(c,mt): return empurrar(c,mt,Puxador(mt,'reta',.24),DENTRO,-.10,-.02,g1=18)
@ex('leg',['Leg press'],82,14,1,'Desça até o joelho fazer 90 graus','Empurre sem travar o joelho, soltando o ar')
def _(c,mt): return leg45(c,mt,.17,'leg')
for i_,t_ in {'esteira':.75,'caminhada-esteira':1.15,'fazendeiro':1.2,'bicicleta':1.1,'bicicleta-reclinada':1.1,'eliptico':1.5,'escada':1.7,'pular-corda':.72,'corda-naval':.8}.items(): EX[i_]['ciclo']=t_
