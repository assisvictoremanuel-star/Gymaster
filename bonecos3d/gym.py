from lib3d import *
import lib3d, json
MUS=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'mus.json'))); EX={}; F=SEXO=='female'; DOR=.095 if F else .071; LX=.15 if F else .10   # distância da coluna ao encosto
rad=math.radians; sen=lambda g:math.sin(rad(g)); cos=lambda g:math.cos(rad(g)); DENTRO,FORA,FRENTE,CIMA=(-1,0,0),(1,0,0),(0,-1,0),(0,0,1)
su=lambda e,a,b:max(0,min(1,(e-a)/(b-a)))
def ex(id,nomes,az,alt=12,comeco=0,volta='',forca='',mus=None,zoom=1,incha=.008):
    def d(f): EX[id]=dict(id=id,nomes=nomes,f=f,az=az,alt=alt,comeco=comeco,volta=volta,forca=forca,mus=mus,zoom=zoom,incha=incha); return f
    return d
# ---- peças móveis ----
def estica(o,a,b): a,b=V(a),V(b); o.location=(a+b)/2; o.rotation_quaternion=(b-a).to_track_quat('Z','Y'); o.scale=(1,1,(b-a).length)
def vara(r,m): return cil((0,0,0),(0,0,1),r,m,20)
def gira(o,eixo): o.rotation_mode='QUATERNION'; o.rotation_quaternion=V((1,0,0)).rotation_difference(V(eixo))
MOVEIS=[]
def movel(): o=vazio(); MOVEIS.append(o); return o
def halter(mt,r=.062,l=.155):
    h=movel(); cil((-.075,0,0),(.075,0,0),.0155,mt['aco'],32,0,h)
    for k in (-1,1): cil((k*.068,0,0),(k*l,0,0),r,mt['borracha'],6,.007,h); cil((k*(l+.0005),0,0),(k*(l+.003),0,0),r*.65,mt['aco'],40,.001,h)
    return h
class Halteres:
    def __init__(s,mt,lados='LR',**k): s.h={L:halter(mt,**k) for L in lados}
    def vai(s,c):
        for L,h in s.h.items(): h.location=c.centro[L]; gira(h,c.eixo[L])
def barra(mt,tipo='olimpica',pesos=((.205,.045),(.15,.035))):
    b=movel(); m,g0=(.98,.755) if tipo=='olimpica' else (.60,.42)
    if tipo=='w':
        pts=[(-.60,0,0),(-.27,0,0),(-.17,0,-.035),(-.06,0,.03),(.06,0,.03),(.17,0,-.035),(.27,0,0),(.60,0,0)]; pts=[(-.60,0,0),(-.24,0,0),(-.13,0,-.045),(0,0,.01),(.13,0,-.045),(.24,0,0),(.60,0,0)]
        for a,z in zip(pts,pts[1:]): cil(a,z,.0135,mt['aco'],24,0,b)
    else: cil((-m,0,0),(m,0,0),.0145,mt['aco'],32,0,b)
    for g in (-1,1):
        x=g0+.02; cil((g*(x-.02),0,0),(g*(x-.005),0,0),.034,mt['aco'],32,.003,b)
        for r,e in pesos: disco(g*(x+e/2),r,e,b,mt); x+=e+.006
        cil((g*x,0,0),(g*(x+.025),0,0),.032,mt['aco'],32,.003,b)
    return b
def meio(c): return (c.centro['L']+c.centro['R'])/2
def pilha(mt,pai,n=14,usa=6,y=0,z0=.085):
    ps=vazio(); ps.parent=pai
    for i in range(n): caixa((0,y,z0+i*.047),(.34,.12,.042),mt['placaA' if i>=n-usa else 'placa'],ch=.005,pai=ps if i>=n-usa else pai)
    return ps,z0+n*.047
class Torre:  # torre de polia; frente = direção para onde a polia aponta; zp = altura da polia
    def __init__(s,mt,pos,frente=(0,1,0),zp=2.05,h=2.25,avanca=.20,usa=6):
        s.b=b=vazio(); b.location=(*pos[:2],0); fr=V(frente).normalized(); b.rotation_euler=(0,0,math.atan2(-fr.x,fr.y)); m=mt
        for g in (-1,1): cil((g*.24,0,0),(g*.24,0,h),.03,m['ferro'],40,0,b); cil((g*.07,0,.05),(g*.07,0,h-.05),.009,m['aco'],20,0,b)
        caixa((0,0,h),(.58,.10,.07),m['ferro'],pai=b); caixa((0,0,.03),(.60,.34,.06),m['ferro'],pai=b); caixa((0,avanca/2+.03,zp),(.07,avanca,.05),m['ferro'],pai=b); caixa((0,.05,zp),(.5,.05,.09),m['ferro'],pai=b)
        s.ps,s.topo=pilha(mt,b,usa=usa); cil((-.014,avanca+.03,zp),(.014,avanca+.03,zp),.045,m['borracha2'],48,.004,b); cil((-.017,avanca+.03,zp),(.017,avanca+.03,zp),.015,m['aco'],32,0,b)
        s.pol=V((pos[0],pos[1],zp))+fr*(avanca+.03); s.cabo=vara(.0035,m['cabo']); s.c2=vara(.0035,m['cabo']); s.c2.parent=b; s.h=h; s.l0=None
    def vai(s,p):
        p=V(p); estica(s.cabo,p,s.pol); l=(p-s.pol).length; s.l0=l if s.l0 is None else s.l0; d=max(0,l-s.l0)*.8; s.ps.location=(0,0,d); estica(s.c2,(0,0,s.topo-.03+d),(0,0,s.h-.03))
class Puxador: # pegadores: reta, corda, triangulo, alca
    def __init__(s,mt,tipo,meia=.25): 
        s.t=tipo; s.o=movel(); s.v=[]
        if tipo=='reta':
            cil((-meia,0,0),(meia,0,0),.014,mt['aco'],32,.004,s.o)
            for g in (-1,1): cil((g*(meia-.03),0,0),(g*(meia+.005),0,0),.019,mt['borracha2'],24,.004,s.o)
        elif tipo=='corda': s.v=[vara(.0125,mt['estofo']) for _ in 'LR']; s.n=[vara(.021,mt['borracha2']) for _ in 'LR']
        elif tipo=='alca': s.v=[vara(.006,mt['estofo']) for _ in range(2)]; s.n=[vara(.016,mt['borracha2'])]
        elif tipo=='triangulo': s.v=[vara(.008,mt['aco']) for _ in range(4)]; s.n=[vara(.015,mt['borracha2']) for _ in range(2)]
    def vai(s,c,pol,lado='L'):
        pol=V(pol)
        if s.t=='reta': m=meio(c); s.o.location=m; return m+(pol-m).normalized()*.02
        if s.t=='corda':
            m=meio(c); a=m+(pol-m).normalized()*getattr(s,'comp',.17)
            for v,n,L in zip(s.v,s.n,'LR'): k=c.centro[L]; e=c.eixo[L]; estica(v,a,k-e*.05); estica(n,k-e*.085,k-e*.05) if (a-(k-e)).length<(a-(k+e)).length and 0 else estica(n,k-(a-k).normalized()*.085,k-(a-k).normalized()*.045); estica(v,a,k-(a-k).normalized()*.05)
            return a
        if s.t=='alca':
            k,e=c.centro[lado],c.eixo[lado]; a=k+(pol-k).normalized()*.14
            for v,g in zip(s.v,(-1,1)): estica(v,a,k+e*.06*g)
            estica(s.n[0],k-e*.062,k+e*.062); return a
        if s.t=='triangulo':
            m=meio(c); a=m+(pol-m).normalized()*.15
            for i,L in enumerate('LR'): k,e=c.centro[L],c.eixo[L]; estica(s.n[i],k-e*.065,k+e*.065); estica(s.v[2*i],a,k-e*.06); estica(s.v[2*i+1],a,k+e*.06)
            return a
# ---- bancos ----
def banco(mt,quadril,th,largo=.29,assento=True,comp=.84,pe=True):
    h=V(quadril); enc,tr=V((0,cos(th),sen(th))),V((0,-sen(th),cos(th)))
    if th<1:
        z=h.z-DOR-.0375; caixa((0,.17,z),(largo,1.22,.075),mt['estofo'],ch=.025); caixa((0,.17,z-.05),(largo*.75,1.1,.03),mt['ferro'],ch=.006); ys=(-.28,.62)
        for y in ys: cil((0,y,z-.05),(0,y,.03),.028,mt['ferro']); cil((-.24,y,.03),(.24,y,.03),.026,mt['ferro'])
        return enc,tr
    p=h+enc*(comp/2-.02)-tr*(DOR+.0375); caixa(p,(largo,comp,.075),mt['estofo'],(th,0,0),.025); caixa(p-tr*.05,(largo*.7,comp*.9,.03),mt['ferro'],(th,0,0),.006)
    zs=h.z-(.100 if F else .085); 
    if assento: caixa((0,h.y-.13,zs-.0375),(largo+.04,.34,.075),mt['estofo'],ch=.025)
    if pe:
        cil((0,h.y-.10,zs-.07),(0,h.y-.10,.03),.03,mt['ferro']); q=h+enc*.5-tr*(DOR+.10); cil(q,(0,q.y+.02,.03),.026,mt['ferro']); cil((0,h.y-.25,.03),(0,q.y+.1,.03),.03,mt['ferro'])
        for y in (h.y-.25,q.y+.1): cil((-.24,y,.03),(.24,y,.03),.026,mt['ferro'])
    return enc,tr
def caixote(mt,c,t): return caixa(c,t,mt['estofo'],ch=.02)
# ---- corpo ----
ALT=lambda c,f=.995:c.calc+c.perna*f
def pe(c,x=.145,y=0,**k): return {'torn':(x,y,c.calc),'ponta':(.25,-1,0),**k}
def empe(c,braco,incl=0,f=.995,y=0,perna=None,**k): c.pose({'pelve':(0,y,ALT(c,f)),'incl':incl,'braco':braco,'perna':perna or pe(c),**k})
def quadril(c,canela,coxa,y=0): # quadril a partir do tornozelo: canela à frente, coxa para trás
    l2=(c.J['Foot_L']-c.J['Shin_L']).length; l1=(c.J['Shin_L']-c.J['Thigh_L']).length; return V((0,y-l2*sen(canela)+l1*sen(coxa),c.calc+l2*cos(canela)+l1*cos(coxa)))
def ombros(c,p,incl): return V(p)+Matrix.Rotation(rad(incl),3,'X')@V((0,-.022,c.torax))
def incl_para(c,p,y,a=0,b=95): # inclinação do tronco que deixa o ombro na linha y
    for _ in range(24): m=(a+b)/2; a,b=(m,b) if ombros(c,p,m).y>y else (a,m)
    return a
MZ=.049 if F else .056   # altura do pulso com a palma da mão no chão
def topo_mao(c,x,dy=0): return MZ+math.sqrt(max(.04,(c.arma*.993)**2-(x-(.155 if F else .175))**2-dy**2)) # ombro mais alto com o braço esticado e a mão no chão
ALC=lambda c:c.arma+(.073 if F else .088)   # alcance até o centro da pegada
def pende(c,x,y,f=.992): # mãos penduradas a partir do ombro atual
    S=c.fim['SL']; return V((x,y,S.z-math.sqrt(max(.01,(ALC(c)*f)**2-(x-S.x)**2-(y-S.y)**2))))
def deita(c,q,th,braco,perna=None,**k): c.pose({'pelve':q,'incl':-90+th,'lomb':4 if th<40 else 0,'tor':4 if th<40 else 0,'pesc':-6 if th<40 else 0,'cab':-6 if th<40 else 0,'braco':braco,'perna':perna or {'torn':(.24,q[1]-.40,c.calc),'polo':(.25,-.5,1),'ponta':(.3,-1,0)},**k})
def senta(c,q,braco,incl=0,perna=None,**k): c.pose({'pelve':q,'incl':incl,'braco':braco,'perna':perna or {'torn':(.17,q[1]-.44,c.calc),'polo':(.2,-1,1),'ponta':(.25,-1,0)},**k})
NEUTRO=lambda:{'dirs':((LX,0,-1),(.06,-.12,-1)),'polegar':FRENTE}
# ---- montagem ----
PES_SOLTOS='abdominal-infra abdominal-bicicleta abdominal-canivete barra-fixa barra-fixa-peso barra-fixa-supinada barra-fixa-v barra-fixa-nuca dead-bug mesa-flexora ponte-unilateral elevacao-joelhos-barra coice extensao-reversa crucifixo-inverso-unilateral'.split() # pés no ar
DEITADOS='abdominal abdominal-bicicleta abdominal-obliquo abdominal-peso abdominal-infra abdominal-completo abdominal-canivete toque-calcanhar dead-bug supino-chao rosca-deitado-polia leg-smith ponte ponte-unilateral ponte-barra'.split()
def encosta(c,q0,ciclo): # costas e quadril apoiados no chão: mede a folga ao longo do movimento e desce o corpo
    nome={g.index:g.name for g in c.ob.vertex_groups}; A=('Pelvis','Spine_Lower','Spine_Upper','Thigh_L','Thigh_R'); d=np.array([bool(len(v.groups)) and nome[max(v.groups,key=lambda g:g.weight).group] in A for v in c.ob.data.vertices]); E=np.linspace(0,1,13); F=[]
    for e in E: lib3d.FASE[0]=(1-math.cos(2*math.pi*e))/2 if ciclo else float(e); c.baixa=0; q0(float(e)); F.append(float(malha(c)[:len(d)][d][:,2].min())+.004)
    k=np.polyfit(E,F,4); print('folga',[round(f*100,1) for f in F],flush=True)
    def f(e): c.baixa=float(np.polyval(k,e%1 if ciclo else e)); q0(e)
    return f
def monta(id):
    x=EX[id]; PECAS.clear(); MOVEIS.clear(); s=nova(); p,q_=x['mus'] or MUS[x['nomes'][0]]; c=Corpo(p,q_,{k:x['incha'] for k in p}); c.solto=26 if id in PES_SOLTOS else 0; mt=materiais(); r=x['f'](c,mt); q0,curva=r if isinstance(r,tuple) else (r,None)
    if id in DEITADOS: q0=encosta(c,q0,x.get('ciclo'))
    def q(e): lib3d.FASE[0]=(1-math.cos(2*math.pi*e))/2 if x.get('ciclo') else e; q0(e); k=curva(e) if curva else e; c.forca(mix(.15,1,k))
    return s,c,mt,q
def malha(c): bpy.context.view_layer.update(); d=c.ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); x=np.zeros(len(d.data.vertices)*3,np.float32); d.data.vertices.foreach_get('co',x); return x.reshape(-1,3)
def confere(c,q):
    av=[]
    for e in (0,.25,.5,.75,1):
        q(e); m=malha(c); 
        if m[:,2].min()<-.012: av.append(f'{e}: corpo {-m[:,2].min()*100:.1f} cm abaixo do chao')
        for k,v in c.erro.items():
            if v>.008: av.append(f'{e}: {k} longe {v*100:.1f} cm')
        cen=[np.array(c.centro[L]) for L in 'LR']; longe=np.minimum(*[np.linalg.norm(m-k,axis=1) for k in cen])>.125
        for o,t,d in PECAS:
            M=np.array(o.matrix_world.inverted()); l=m@M[:3,:3].T+M[:3,3]; sc=o.matrix_world.to_scale()
            if t=='c': f=np.minimum(d[0]-np.hypot(l[:,0],l[:,1]),(d[1]-abs(l[:,2]))*sc[2])
            elif t=='b': f=d[0]-np.linalg.norm(l,axis=1)
            else: f=np.min(np.array(d)-abs(l),axis=1)
            f=np.where(longe,f,-1); i=int(f.argmax()); mm=o.data.materials[0].name; lim=.03 if mm.startswith('es') else .012
            if f[i]>lim: r=c.co[i]; av.append(f"{e}: {mm}{'cil' if t=='c' else 'cx'} em {[round(float(x),2) for x in (o.matrix_world.translation)]} entra {f[i]*100:.1f} cm (corpo repouso {[round(float(x),2) for x in r]})")
    return av
def enquadra(c,q,x,s):
    a,h=rad(x['az']),rad(x['alt']); u=V((math.sin(a)*math.cos(h),-math.cos(a)*math.cos(h),math.sin(h))); di=V((math.cos(a),math.sin(a),0)); cima=u.cross(di); P=[]
    for e in (0,.25,.5,.75,1):
        q(e); P.append(malha(c)[::23])
        for o,t,d in PECAS:
            if o.parent in MOVEIS: w=[o.matrix_world@V(k) for k in o.bound_box]; P.append(np.array(w))
    P=np.concatenate(P); X,Y,Z=P@np.array(di),P@np.array(cima),P@np.array(u); T=.257*.90; cx,cy=(X.min()+X.max())/2,(Y.min()+Y.max())/2
    for _ in range(12): # acha distância e centro com perspectiva
        d=max(((abs(X-cx))/T+Z).max(),((abs(Y-cy))/T+Z).max())/x['zoom']; px,py=(X-cx)/(d-Z),(Y-cy)/(d-Z); cx+=(px.min()+px.max())/2*(d-Z.mean()); cy+=(py.min()+py.max())/2*(d-Z.mean())
    al=di*cx+cima*cy; cam=camera(al+u*d,al,70); return al,d
def estudio2(mt,alvo,az):
    bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(mt['chao']); a=V(alvo); a.z=max(.6,min(a.z,1)); p=lambda g,r,z:a+V((math.sin(rad(az+g))*r,-math.cos(rad(az+g))*r,z))
    luz(p(22,2.72,2.2),125,1.6,a); luz(p(-155,2.83,1.7),150,1.0,a); luz(p(122,2.86,1.5),90,.9,a); luz(a+V((0,0,3.2)),60,1.6,a)
