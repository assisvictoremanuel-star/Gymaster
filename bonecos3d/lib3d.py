import bpy,bmesh,math,os,numpy as np
SEXO=os.environ.get('SEXO','male'); TOPO=(1.165,1.385,.178)
from mathutils import Vector as V, Matrix, Quaternion
import os; B=os.environ.get('B3D',os.path.expanduser('~/b3d'))+'/'
GRUPOS={'chest':[225,226,227,228,229,230],'shoulders':[279,280,281,282,283,284],'frontal':[280,283],'biceps':[295,296,297,298,299,301],'triceps':[304,305,307,308],'forearms':[313,315,319,320,321,322,331,332,334,336,337,338,339,342,343,344],'lats':[216,222,293,294],'traps':[203,204,205,206,207,208],'middle back':[203,205,206,208,287,288,291,292],'lower back':[163,166,169,170],'abdominals':[252,253,256,257],'quadriceps':[426,427,428,430,431,432],'hamstrings':[450,452,454,455,456,457],'glutes':[406,410,405,409],'calves':[472,473,475,476,478,479],'adductors':[436,437,438,441,443,444,445,448],'abductors':[405,409,408,412]}
def nova():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=40; s.cycles.use_denoising=True; s.cycles.max_bounces=5; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w'); s.world=w; w.node_tree.nodes['Background'].inputs[0].default_value=(.0035,.0035,.0037,1); return s
def material(nome,cor,rug=.5,metal=0,emis=0,spec=.5):
    m=bpy.data.materials.new(nome); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*cor,1); b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec
    if emis: b.inputs['Emission Color'].default_value=(*cor,1); b.inputs['Emission Strength'].default_value=emis
    return m
def quadro(a,b):  # base ortonormal com a como primeiro eixo
    a=a.normalized(); c=a.cross(b).normalized(); b2=c.cross(a); return Matrix((a,b2,c)).transposed()
class Corpo:
    def __init__(s,cima,sec,inchaco={}):
        bpy.ops.import_scene.gltf(filepath=B+'pac/ecorche-body/package/models/'+SEXO+'_anatomy_mobile.glb'); bpy.data.objects.remove(bpy.data.objects['Icosphere'])
        s.ob=ob=next(o for o in bpy.data.objects if o.type=='MESH' and o.name.endswith('_Anatomy')); s.arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); me=ob.data
        if SEXO=='female':
            k=1.1; me.transform(Matrix.Scale(k,4)); bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
            pts=[(x,x.head*k,x.tail*k) for x in s.arm.data.edit_bones]
            for x,h_,t_ in pts: x.use_connect=False
            for x,h_,t_ in pts: x.head=h_; x.tail=t_
            bpy.ops.object.mode_set(mode='OBJECT')
        me.normals_split_custom_set([(0,0,0)]*len(me.loops)) if False else None
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.to_mesh(me); bm.free()
        if me.attributes.get('custom_normal'): me.attributes.remove(me.attributes['custom_normal'])
        if me.attributes.get('sharp_edge'): me.attributes.remove(me.attributes['sharp_edge'])
        for f in me.polygons: f.use_smooth=True
        n=len(me.vertices); s.n=n; ids=np.zeros(n,np.float32); me.attributes['_MUSCLE'].data.foreach_get('value',ids); e=np.zeros(len(me.edges)*2,np.int32); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); g=np.bincount(e.ravel(),minlength=n).clip(1)
        def suaviza(x,k):
            for _ in range(k): y=np.zeros(n); np.add.at(y,e[:,0],x[e[:,1]]); np.add.at(y,e[:,1],x[e[:,0]]); x=.4*x+.6*y/g
            return x
        masc=lambda l:np.isin(ids,[i for k in l for i in GRUPOS[k]]).astype(float)
        co=np.zeros(n*3,np.float32); me.vertices.foreach_get('co',co); s.co=co.reshape(-1,3).copy(); no=np.zeros(n*3,np.float32); me.vertices.foreach_get('normal',no); s.no=no.reshape(-1,3).copy()
        if SEXO=='female': # no mapa feminino o grande dorsal aparece com o nome de músculos mais fundos
            z_,y_,x_=s.co[:,2],s.co[:,1],abs(s.co[:,0]); ids[np.isin(ids,[163,166,169,170,238,245,222,216,293,294])&(y_>-.005)&(z_>1.115+.0*x_)&(z_<1.40)]=222
            ids[np.isin(ids,[222,216])&(z_<=1.115)]=163
        p=suaviza(masc(cima),5); q=suaviza(masc(sec),4)*(1-p); dif=(ids[e[:,0]]!=ids[e[:,1]]); bo=np.zeros(n); np.maximum.at(bo,e[:,0],dif); np.maximum.at(bo,e[:,1],dif); bo=suaviza(bo,1)
        for nome,x in (('princ',p),('sec',q),('borda',bo)): at=me.attributes.new(nome,'FLOAT','POINT'); at.data.foreach_set('value',x.astype(np.float32))
        at=me.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',s.co.ravel())
        s.bulto={k:suaviza(masc([k]),10)**1.3*v for k,v in inchaco.items()}
        m=material('corpo',(.2,.2,.21),.46); nt=m.node_tree; b=nt.nodes['Principled BSDF']; at=lambda nm:(lambda x:(setattr(x,'attribute_name',nm),x)[1])(nt.nodes.new('ShaderNodeAttribute'))
        def mistura(f,a,c):
            x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; nt.links.new(f,x.inputs[0]); nt.links.new(a,x.inputs[6]) if hasattr(a,'links') else setattr(x.inputs[6],'default_value',(*a,1)); nt.links.new(c,x.inputs[7]) if hasattr(c,'links') else setattr(x.inputs[7],'default_value',(*c,1)); return x
        def conta(op,a,v): x=nt.nodes.new('ShaderNodeMath'); x.operation=op; nt.links.new(a,x.inputs[0]); x.inputs[1].default_value=v; return x.outputs[0]
        def nitido(a): x=nt.nodes.new('ShaderNodeMapRange'); x.interpolation_type='SMOOTHSTEP'; nt.links.new(a,x.inputs[0]); x.inputs[1].default_value=.3; x.inputs[2].default_value=.7; return x.outputs[0]
        P,S,Bo=nitido(at('princ').outputs['Fac']),nitido(at('sec').outputs['Fac']),at('borda').outputs['Fac']
        a=mistura(S,(.2,.2,.21),(.055,.11,.012)); c=mistura(P,a.outputs[2],(.50,.86,.055)); d=mistura(conta('MULTIPLY',Bo,.5),c.outputs[2],(.02,.02,.02)); nt.links.new(d.outputs[2],b.inputs['Base Color'])
        b.inputs['Emission Color'].default_value=(.5,.9,.05,1); s.brilho=nt.nodes.new('ShaderNodeMath'); s.brilho.operation='MULTIPLY'; nt.links.new(P,s.brilho.inputs[0]); nt.links.new(s.brilho.outputs[0],b.inputs['Emission Strength'])
        me.materials.clear(); me.materials.append(m)
        for md in ob.modifiers:
            if md.type=='ARMATURE': md.use_deform_preserve_volume=True
        cs=ob.modifiers.new('cs','CORRECTIVE_SMOOTH'); cs.iterations=6; cs.factor=.4; cs.use_only_smooth=False
        s.J={x.name:x.head_local.copy() for x in s.arm.data.bones}; s.M0={x.name:x.matrix_local.copy() for x in s.arm.data.bones}; s.pai={x.name:x.parent.name if x.parent else None for x in s.arm.data.bones}; s.ordem=[x.name for x in s.arm.data.bones]; s.arma=(s.J['ForeArm_L']-s.J['UpperArm_L']).length+(s.J['Hand_L']-s.J['ForeArm_L']).length; s.perna=(s.J['Shin_L']-s.J['Thigh_L']).length+(s.J['Foot_L']-s.J['Shin_L']).length; s.torax=s.J['UpperArm_L'].z-s.J['Pelvis'].z; s.calc=s.J['Foot_L'].z
    def l(s,a,b): return (s.J[b]-s.J[a])
    def forca(s,c,**k):  # brilho e volume do músculo na contração
        s.brilho.inputs[1].default_value=.02+.28*c; co=s.co.copy()
        for g,x in s.bulto.items(): co+=s.no*(x*k.get(g,c))[:,None]
        s.ob.data.vertices.foreach_set('co',co.astype(np.float32).ravel()); s.ob.data.update()
    def pose(s,p):
        R,H={}, {}; I=Matrix.Identity(3); rot=lambda e,g:Matrix.Rotation(math.radians(g),3,e)
        R['Pelvis']=p.get('base',I)@rot('X',p.get('incl',0))@rot('Z',p.get('rola',0)); H['Pelvis']=V(p['pelve'])
        def filho(n,extra=I): f=s.pai[n]; H[n]=H[f]+R[f]@s.l(f,n); R[n]=extra@R[f]
        X=R['Pelvis']@V((1,0,0)); gira=lambda g:Matrix.Rotation(math.radians(g),3,X)
        Z_,Y_=R['Pelvis']@V((0,0,1)),R['Pelvis']@V((0,1,0)); vira=lambda k:Matrix.Rotation(math.radians(p.get('giro',0)*k),3,Z_)@Matrix.Rotation(math.radians(p.get('lado',0)*k),3,Y_); filho('Spine_Lower',vira(.45)@gira(p.get('lomb',0))); filho('Spine_Upper',vira(.55)@gira(p.get('tor',0))); filho('Neck',gira(p.get('pesc',0))); filho('Head',gira(p.get('cab',0)))
        for L,sg in (('L',1),('R',-1)):
            es=lambda v:V((v[0]*sg,v[1],v[2])); b={**p['braco'],**p['braco'].get(L,{})}; n='Clavicle_'+L; filho(n); cl=b.get('clav',(0,0)); R[n]=Matrix.Rotation(math.radians(cl[0]*sg),3,R['Spine_Upper']@V((0,1,0)))@Matrix.Rotation(math.radians(cl[1]*sg),3,R['Spine_Upper']@V((0,0,1)))@R[n]
            u,f,h='UpperArm_'+L,'ForeArm_'+L,'Hand_'+L; filho(u); S=H[u]; a0,b0=s.l(u,f),s.l(f,h); l1,l2=a0.length,b0.length
            if 'dirs' in b: a,c=es(b['dirs'][0]).normalized(),es(b['dirs'][1]).normalized(); E=S+a*l1; W=E+c*l2
            else:
                if 'pega' in b:
                    G=es(b['pega']); kx=es(b['polegar']).normalized(); W=G; q0=es(b['polo'])
                    for _ in range(6):
                        d=W-S; t=min(d.length,(l1+l2)*.998); d=d.normalized(); x=(l1*l1-l2*l2+t*t)/(2*t); q=(q0-d*q0.dot(d)).normalized(); E=S+d*x+q*math.sqrt(max(0,l1*l1-x*x)); fx=(S+d*t-E).normalized(); fx=(Matrix.Rotation(math.radians(b.get('punhoG',0)*sg),3,kx)@fx); fx=(fx-kx*fx.dot(kx)).normalized(); px=fx.cross(kx)*(1 if L=='L' else -1); W=G-fx*.088-px*.032
                    b['mao']=(es(fx),es(kx)); b['punho']=es(W)
                W=es(b['punho']); d=W-S; t=min(d.length,(l1+l2)*.998); W=S+d.normalized()*t; d=d.normalized(); x=(l1*l1-l2*l2+t*t)/(2*t); q=es(b['polo']); q=(q-d*q.dot(d)).normalized(); E=S+d*x+q*math.sqrt(max(0,l1*l1-x*x)); a,c=(E-S).normalized(),(W-E).normalized()
            b.setdefault('mao',(b['dirs'][1],b['polegar'])) if 'dirs' in b and 'mao' not in b else None
            hi=a.cross(c) if a.cross(c).length>.02 or 'dobra' in b and False else (es(b.get('polo',(0,1,0)))).cross((W-S).normalized()); h0=a0.cross(b0)
            R[u]=quadro(a,hi)@quadro(a0,h0).transposed(); H[f]=E; R[f]=quadro(c,hi)@quadro(b0,h0).transposed(); H[h]=W
            f0=s.l(h,'Fingers_Proximal_'+L); k0=s.l(h,'Thumb_'+L); k0=k0-f0*(k0.dot(f0)/f0.length_squared); ff=es(b['mao'][0]).normalized(); kk=es(b['mao'][1]); kk=kk-ff*kk.dot(ff); R[h]=quadro(ff,kk)@quadro(f0,k0).transposed()
            Q=(R[h]@R[f].transposed()).to_quaternion(); tw=2*math.atan2(V(Q[1:]).dot(c),Q[0]); tw=(tw+math.pi)%(2*math.pi)-math.pi; R[f]=Matrix.Rotation(tw*.55,3,c)@R[f]; 
            pn=ff.cross(kk.normalized())*(1 if L=='L' else -1); cur=ff.cross(pn); g=b.get('dedos',(70,85,25)); s_f='Fingers_Proximal_'+L; filho(s_f); R[s_f]=Matrix.Rotation(math.radians(g[0]),3,cur)@R[h]; d2='Fingers_Distal_'+L; filho(d2); R[d2]=Matrix.Rotation(math.radians(g[1]),3,cur)@R[s_f]; th='Thumb_'+L; filho(th); R[th]=Matrix.Rotation(math.radians(g[2]),3,cur)@Matrix.Rotation(math.radians(-g[2]),3,ff*(1 if L=='L' else -1))@R[h]
            s.centro={**getattr(s,'centro',{}),L:W+ff*.088+pn*.032}; s.eixo={**getattr(s,'eixo',{}),L:kk.normalized()}; s.erro={**getattr(s,'erro',{}),'mao'+L:(s.centro[L]-es(b['pega'])).length if 'pega' in b else 0}
            pe={**p['perna'],**p['perna'].get(L,{})}; t_,c_,o_='Thigh_'+L,'Shin_'+L,'Foot_'+L; filho(t_); S=H[t_]; a0,b0=s.l(t_,c_),s.l(c_,o_); l1,l2=a0.length,b0.length; W=es(pe['torn']); W0=W; d=W-S; t=min(d.length,(l1+l2)*.9985); d=d.normalized(); W=S+d*t; x=(l1*l1-l2*l2+t*t)/(2*t); q=es(pe.get('polo',(.1,-1,0))); q=(q-d*q.dot(d)).normalized(); E=S+d*x+q*math.sqrt(max(0,l1*l1-x*x)); hi=q.cross(d); h0=V((1,0,0))
            R[t_]=quadro(E-S,hi)@quadro(a0,h0).transposed(); H[c_]=E; R[c_]=quadro(W-E,hi)@quadro(b0,h0).transposed(); H[o_]=W; R[o_]=quadro(es(pe.get('ponta',(.22,-1,0))),V(pe.get('dorso',(0,0,1))))@quadro(V((.22*sg,-1,0)),V((0,0,1))).transposed()
            s.erro['pe'+L]=(W-W0).length; s.fim={**getattr(s,'fim',{}),'E'+L:H[f].copy(),'W'+L:H[h].copy(),'S'+L:H[u].copy(),'K'+L:E.copy(),'A'+L:W.copy()}
        mundo={n:Matrix.Translation(H[n])@(R[n]@s.M0[n].to_3x3()).to_4x4() for n in s.ordem}
        for n in s.ordem:
            pb=s.arm.pose.bones[n]; f=s.pai[n]; rel=(mundo[f]@s.M0[f].inverted()@s.M0[n]) if f else s.M0[n]; pb.matrix_basis=rel.inverted()@mundo[n]
        s.H,s.R=H,R; return H
    def ponto(s,osso,desl): return s.H[osso]+s.R[osso]@V(desl)
# ---------- objetos ----------
PECAS=[]
def cil(a,b,r,m,lados=40,chanfro=0,pai=None):
    a,b=V(a),V(b); bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(b-a).length,vertices=lados,location=(a+b)/2); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(b-a).to_track_quat('Z','Y'); o.data.materials.append(m)
    for f in o.data.polygons: f.use_smooth=len(f.vertices)==4
    if chanfro: q=o.modifiers.new('b','BEVEL'); q.width=chanfro; q.segments=3; q.limit_method='ANGLE'
    o.parent=pai; PECAS.append((o,'c',(r,(b-a).length/2))); return o
def caixa(c,t,m,rot=(0,0,0),ch=.01,pai=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=[math.radians(x) for x in rot]); o=bpy.context.object; o.scale=t; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m); q=o.modifiers.new('b','BEVEL'); q.width=ch; q.segments=4
    for f in o.data.polygons: f.use_smooth=True
    w=o.modifiers.new('w','WEIGHTED_NORMAL'); o.parent=pai; PECAS.append((o,'x',tuple(x/2 for x in t))); return o
def vazio(): o=bpy.data.objects.new('v',None); bpy.context.scene.collection.objects.link(o); return o
def disco(x,r,e,pai,mt): # anilha com eixo em X
    cil((x-e/2,0,0),(x+e/2,0,0),r,mt['borracha'],72,.008,pai); cil((x-e/2-.001,0,0),(x+e/2+.001,0,0),r*.72,mt['borracha2'],72,.003,pai); cil((x-e/2-.003,0,0),(x+e/2+.003,0,0),r*.24,mt['aco'],48,.003,pai)
    bpy.ops.mesh.primitive_torus_add(major_radius=r*.97,minor_radius=.0035,major_segments=96,minor_segments=10,location=(x+(e/2 if x>0 else -e/2),0,0),rotation=(0,math.pi/2,0)); o=bpy.context.object; o.data.materials.append(mt['aco']); o.parent=pai
def materiais(): return {'aco':material('aco',(.75,.75,.77),.22,1),'ferro':material('ferro',(.085,.085,.092),.42,.35),'borracha':material('bo',(.028,.028,.03),.5),'borracha2':material('bo2',(.05,.05,.053),.6),'estofo':material('es',(.045,.045,.05),.55),'cabo':material('ca',(.8,.8,.82),.3,.6),'chao':material('ch',(.0075,.0075,.008),.62,0,0,.25),'placa':material('pl',(.06,.06,.066),.4,.5),'placaA':material('pa',(.42,.42,.45),.35,.7)}
def luz(p,e,t,alvo=(0,0,1),cor=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=cor; o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=p; o.rotation_euler=(V(alvo)-V(p)).to_track_quat('-Z','Y').to_euler(); return o
def camera(p,alvo,lente=70):
    s=bpy.context.scene; c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(c); s.camera=c; c.data.lens=lente; c.location=p; c.rotation_euler=(V(alvo)-V(p)).to_track_quat('-Z','Y').to_euler(); return c
def estudio(mt,alvo,lado=1): # lado: de onde a câmera olha
    bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.data.materials.append(mt['chao']); a=V(alvo)
    luz(a+V((2.2*lado,-1.6,2.2)),125,1.6,a); luz(a+V((-2.4*lado,1.5,1.7)),150,1.0,a); luz(a+V((1.2*lado,2.6,1.5)),90,.9,a); luz(a+V((0,0,3.2)),60,1.6,a)
mix=lambda a,b,t:a+(b-a)*t
