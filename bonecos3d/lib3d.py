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
# Contornos do tronco, desenhados à mão em (distância do meio, altura), iguais dos dois lados
F_=SEXO=='female'
CURVA_PEITO=[(0,1.276),(.03,1.268),(.06,1.258),(.095,1.256),(.125,1.266),(.15,1.287),(.18,1.315),(.25,1.345)] if F_ else [(0,1.284),(.035,1.273),(.075,1.262),(.115,1.262),(.15,1.277),(.18,1.302),(.21,1.328),(.27,1.345)]
CURVA_BARRIGA=[(0,.955),(.03,.958),(.07,.985),(.12,1.02),(.3,1.10)]
CONTORNO={'trapezio':[(-.05,1.50),(0,1.50),(.06,1.47),(.13,1.44),(.118,1.405),(.085,1.35),(.045,1.28),(0,1.228),(-.05,1.228)],
 'meio':[(-.05,1.435),(.05,1.437),(.10,1.425),(.135,1.395),(.142,1.36),(.125,1.328),(.085,1.305),(.045,1.27),(0,1.228),(-.05,1.228)],
 'dorsal':[(-.05,1.30),(.05,1.30),(.13,1.345),(.19,1.37),(.21,1.33),(.19,1.25),(.155,1.17),(.115,1.10),(.075,1.085),(.05,1.12),(0,1.165),(-.05,1.165)],
 'lombar':[(-.05,1.20),(0,1.20),(.03,1.19),(.062,1.14),(.085,1.08),(.07,1.045),(.035,1.0),(0,.968),(-.05,.968)]}
def dentro(x,z,P): # distância com sinal até o contorno: positiva do lado de dentro
    d=np.full(len(x),9.); c=np.zeros(len(x),bool)
    for (x0,z0),(x1,z1) in zip(P,P[1:]+P[:1]):
        u=np.clip(((x-x0)*(x1-x0)+(z-z0)*(z1-z0))/((x1-x0)**2+(z1-z0)**2),0,1); d=np.minimum(d,np.hypot(x-x0-u*(x1-x0),z-z0-u*(z1-z0))); c^=((z0>z)!=(z1>z))&(x<(x1-x0)*(z-z0)/((z1-z0) or 1e-9)+x0)
    return np.where(c,d,-d)
degrau=lambda v,w: np.clip(.5+v/(2*w),0,1)
FASE=[None] # ponto do movimento (0 a 1), para respirar e acompanhar o esforço
DEDOS=[[(.097,.0265),(.188,.043)],[(.100,.003),(.2007,-.003)],[(.096,-.019),(.187,-.042)],[(.086,-.038),(.1475,-.0605)]]
POLEGAR=[(.027,.036),(.062,.058),(.085,.0715),(.108,.085)]
class Corpo:
    solto=0 # com o pé no ar, quanto o tornozelo pode esticar (graus; 0 = sem limite)
    def __init__(s,cima,sec,inchaco={}):
        bpy.ops.import_scene.gltf(filepath=B+'pac/ecorche-body/package/models/'+SEXO+'_anatomy_mobile.glb'); bpy.data.objects.remove(bpy.data.objects['Icosphere'])
        s.ob=ob=next(o for o in bpy.data.objects if o.type=='MESH' and o.name.endswith('_Anatomy')); s.arm=next(o for o in bpy.data.objects if o.type=='ARMATURE'); me=ob.data
        if SEXO=='female':
            k=1.1; me.transform(Matrix.Scale(k,4)); bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
            pts=[(x,x.head*k,x.tail*k) for x in s.arm.data.edit_bones]
            for x,h_,t_ in pts: x.use_connect=False
            for x,h_,t_ in pts: x.head=h_; x.tail=t_
            bpy.ops.object.mode_set(mode='OBJECT')
        bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bm.to_mesh(me); bm.free()
        if me.attributes.get('custom_normal'): me.attributes.remove(me.attributes['custom_normal'])
        if me.attributes.get('sharp_edge'): me.attributes.remove(me.attributes['sharp_edge'])
        for f in me.polygons: f.use_smooth=True
        bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT'); eb=s.arm.data.edit_bones
        for L in 'LR':
            for novo,base in (('GiroBraco_','UpperArm_'),('GiroPunho_','ForeArm_')): x=eb.new(novo+L); o=eb[base+L]; x.head,x.tail,x.roll,x.parent=o.head.copy(),o.tail.copy(),o.roll,o.parent
        bpy.ops.object.mode_set(mode='OBJECT')
        for L in 'LR': ob.vertex_groups.new(name='GiroBraco_'+L); ob.vertex_groups.new(name='GiroPunho_'+L)
        n=len(me.vertices); co=np.zeros(n*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3).astype(float); bs=s.arm.data.bones; s.mao={}; novos=[]
        for L in 'LR':
            W,f,k=(np.array(bs[x+L].head_local) for x in ('Hand_','Fingers_Proximal_','Thumb_')); f=f-W; lf=np.linalg.norm(f); f/=lf; k=k-W; k-=f*(k@f); k/=np.linalg.norm(k); P=np.cross(f,k)*(1 if L=='L' else -1); z=lf/.11337
            loc=np.stack([(co-W)@f,(co-W)@k,(co-W)@P],1)/z; mm=(loc[:,0]>-.03)&(loc[:,0]<.25)&(abs(loc[:,1])<.12)&(abs(loc[:,2])<.09)&(co[:,0]*(1 if L=='L' else -1)>.3)
            def centro(x,y,r=.010): q=mm&(np.hypot(loc[:,0]-x,loc[:,1]-y)<r); return np.array((x,y,(loc[q,2].min()+loc[q,2].max())/2))
            Js=[]
            for (a_,c_) in DEDOS: a_,c_=np.array(a_),np.array(c_); Js.append([centro(*(a_+(c_-a_)*u)) for u in (0,.47,.75,.97)])
            Js.append([centro(*POLEGAR[0]),centro(*POLEGAR[1]),centro(*POLEGAR[2],.007),centro(*POLEGAR[3],.007)]); q=mm&(abs(loc[:,1])<.022)&(abs(loc[:,0]-.085)<.008); palma=np.percentile(loc[q,2],97)
            s.mao[L]=dict(z=z,J=Js,loc=loc,mm=mm,x=.088*z,p=(palma+.0125)*z); glob=lambda v:W+(f*v[0]+k*v[1]+P*v[2])*z
            for j,jj in enumerate(Js):
                for h in range(3): novos.append((f'Dedo{j}{h}_{L}',glob(jj[h]),glob(jj[h+1]),'Hand_'+L if h==0 else f'Dedo{j}{h-1}_{L}')); ob.vertex_groups.new(name=f'Dedo{j}{h}_{L}')
        bpy.ops.object.mode_set(mode='EDIT')
        for nm,a_,c_,pp in novos: x=s.arm.data.edit_bones.new(nm); x.head,x.tail=V(a_),V(c_); x.parent=s.arm.data.edit_bones[pp]
        bpy.ops.object.mode_set(mode='OBJECT')
        n=len(me.vertices); s.n=n; ids=np.zeros(n,np.float32); me.attributes['_MUSCLE'].data.foreach_get('value',ids); e=np.zeros(len(me.edges)*2,np.int32); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); g=np.bincount(e.ravel(),minlength=n).clip(1)
        def suaviza(x,k):
            for _ in range(k): y=np.zeros(n); np.add.at(y,e[:,0],x[e[:,1]]); np.add.at(y,e[:,1],x[e[:,0]]); x=.4*x+.6*y/g
            return x
        co=np.zeros(n*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3).astype(float); nomes=[g.name for g in ob.vertex_groups]; PE=np.zeros((n,len(nomes)))
        for v in me.vertices:
            for g_ in v.groups: PE[v.index,g_.group]=g_.weight
        PE/=PE.sum(1,keepdims=True).clip(1e-6); gi=nomes.index; soma=lambda *l:sum(PE[:,i] for i,nm in enumerate(nomes) if nm.startswith(l))
        cab=soma('Head'); dedo=np.clip(suaviza(soma('Hand','Finger','Thumb'),6)*1.5,0,1); pe_=np.clip(suaviza(soma('Foot'),4),0,1)
        couro=np.clip((co[:,2]-np.where(co[:,1]<-.10,1.735,np.where(co[:,1]<-.03,1.70,1.60)))/.03,0,1)*(cab>.5)*np.clip((.072-abs(co[:,0]))/.006+(co[:,2]>1.70)*9,0,1); couro=suaviza(couro,4)
        def macia(k): return np.stack([suaviza(co[:,i],k) for i in range(3)],1)
        m1=macia(4); m2=macia(16); corpo=(1-np.clip(cab*1.3,0,1))*(1-dedo)*(1-pe_); corpo=suaviza(corpo,5)
        co=co+(m1-co)*(.75*corpo)[:,None]+(m2-co)*(.95*couro*(1-corpo))[:,None]; co=co+(macia(3)-co)*(suaviza((abs(co[:,0])<.18)*(co[:,2]>1.235)*(co[:,2]<1.385)*(co[:,1]<-.05)*1.,3)*corpo)[:,None]
        if SEXO=='female':
            for sg in (1,-1): # seio sem detalhe: uma superfície lisa ajustada à volta
                f_=(co[:,0]*sg>.05)&(co[:,0]*sg<.17)&(co[:,2]>1.24)&(co[:,2]<1.39)&(co[:,1]<-.05); i_=np.nonzero(f_)[0]; ap=co[i_[np.argmin(co[i_,1])]].copy(); r_=np.hypot(co[:,0]-ap[0],co[:,2]-ap[2]); dx,dz=(co[:,0]-ap[0])/.05,(co[:,2]-ap[2])/.05
                A_=np.stack([np.ones(n),dx,dz,dx*dx,dx*dz,dz*dz],1); an=(co[:,1]<-.05)&(r_>.022)&(r_<.046); k_=np.linalg.lstsq(A_[an],co[an,1],rcond=None)[0]; w_=np.clip((.040-r_)/.022,0,1); w_=w_*w_*(3-2*w_)*(co[:,1]<-.05); co[:,1]+=(A_@k_-co[:,1])*w_
        me.vertices.foreach_set('co',co.astype(np.float32).ravel()); me.update(); s.costela=suaviza(soma('Spine_Upper')*np.clip((co[:,2]-1.13)/.12,0,1)*np.clip((1.45-co[:,2])/.08,0,1)*np.clip((.02-co[:,1])/.08,0,1),12)
        def difunde(P_,k):
            for _ in range(k): P_=np.stack([.4*P_[:,i]+.6*(np.bincount(e[:,0],P_[e[:,1],i],n)+np.bincount(e[:,1],P_[e[:,0],i],n))/g if P_[:,i].any() else P_[:,i] for i in range(P_.shape[1])],1)
            return P_
        junta=suaviza((soma('UpperArm','Clavicle','Thigh','Spine','Pelvis','Neck')>.5).astype(float),6)[:,None]; PM=difunde(PE,10); PG=difunde(PM,26); PN=PM*(1-junta)+PG*junta; PE=PE*dedo[:,None]+PN*(1-dedo[:,None])
        for L in 'LR':
            for base,novo,a_,b_ in (('UpperArm_','GiroBraco_','UpperArm_','ForeArm_'),('ForeArm_','GiroPunho_','ForeArm_','Hand_')):
                A_=np.array(s.arm.data.bones[a_+L].head_local); D_=np.array(s.arm.data.bones[b_+L].head_local)-A_; u_=np.clip(((co-A_)@D_)/(D_@D_),0,1); u_=np.clip((u_-.05)/.75,0,1); u_=u_*u_*(3-2*u_); w_=PE[:,gi(base+L)].copy(); k_=1-u_ if base=='UpperArm_' else u_
                PE[:,gi(novo+L)]=w_*k_; PE[:,gi(base+L)]=w_*(1-k_)
        for L in 'LR':
            M=s.mao[L]; loc,mm=M['loc'],M['mm']; cols=[gi(x+L) for x in ('Hand_','Fingers_Proximal_','Fingers_Distal_','Thumb_')]; tot=PE[:,cols].sum(1); liso=lambda v,a_,c_:(lambda u:u*u*(3-2*u))(np.clip((v-a_)/(c_-a_),0,1)); W_=np.zeros((n,16)) # 0 a 14 dedos, 15 palma
            d_=[]; t_=[]
            for j in range(4): a_,c_=np.array(DEDOS[j][0]),np.array(DEDOS[j][1]); u_=c_-a_; u=(loc[:,:2]-a_)@u_/(u_@u_); d_.append(np.linalg.norm(loc[:,:2]-a_-np.clip(u,-.3,1)[:,None]*u_,axis=1)); t_.append(u)
            qual=np.argmin(np.stack(d_),0); Jt=np.stack(M['J'][4]); dp_=np.full(n,9.); tp=np.zeros(n)
            for h in range(3): a_,c_=Jt[h],Jt[h+1]; u_=c_-a_; u=(loc-a_)@u_/(u_@u_); dd_=np.linalg.norm(loc-a_-np.clip(u,0,1)[:,None]*u_,axis=1); troca=dd_<dp_; dp_=np.where(troca,dd_,dp_); tp=np.where(troca,h+np.clip(u,0,1),tp)
            pol=mm&(dp_<.0215)&(tp>.75)&(loc[:,1]>.040+(loc[:,0]-.077)*.3); wp=np.where(pol,1,mm*liso(.034-dp_,0,.022)*liso(tp,.05,.6)*(loc[:,1]>.012)*liso(loc[:,1],.012,.03)*(loc[:,0]<.095))
            for h,(a_,c_) in enumerate(((-9,1),(1,2),(2,9))): W_[:,12+h]=wp*(1-liso(tp,c_-.16,c_+.16))*(liso(tp,a_-.16,a_+.16) if h else 1)
            for j in range(4):
                u=t_[j]; e_=mm&(qual==j)&~pol; r_=(1-wp)*e_; b0=liso(u,-.10,.14); b1=liso(u,.38,.56); b2=liso(u,.67,.83); W_[:,j*3]=r_*b0*(1-b1); W_[:,j*3+1]=r_*b1*(1-b2); W_[:,j*3+2]=r_*b2
            W_[:,15]=1-W_[:,:15].sum(1); W_=difunde(W_,4); W_=W_/W_.sum(1,keepdims=True); PE[:,cols]=0; PE[:,gi('Hand_'+L)]=tot*W_[:,15]
            for j in range(5):
                for h in range(3): PE[:,gi(f'Dedo{j}{h}_{L}')]=tot*W_[:,j*3+h]
        PE[PE<.004]=0; PE/=PE.sum(1,keepdims=True)
        for i,gr in enumerate(ob.vertex_groups):
            gr.remove(range(n))
            for j in np.nonzero(PE[:,i])[0]: gr.add([int(j)],float(PE[j,i]),'REPLACE')
        masc=lambda l:np.isin(ids,[i for k in l for i in GRUPOS[k]]).astype(float)
        co=np.zeros(n*3,np.float32); me.vertices.foreach_get('co',co); s.co=co.reshape(-1,3).copy(); no=np.zeros(n*3,np.float32); me.vertices.foreach_get('normal',no); s.no=no.reshape(-1,3).copy()
        if SEXO=='female': # no mapa feminino o grande dorsal aparece com o nome de músculos mais fundos
            z_,y_,x_=s.co[:,2],s.co[:,1],abs(s.co[:,0]); ids[np.isin(ids,[163,166,169,170,238,245,222,216,293,294])&(y_>-.005)&(z_>1.115+.0*x_)&(z_<1.40)]=222
            ids[np.isin(ids,[222,216])&(z_<=1.115)]=163
        x_,y_,z_=abs(s.co[:,0]),s.co[:,1],s.co[:,2]; W=.014; tem=lambda *k:np.isin(ids,[i for a in k for i in GRUPOS[a]])
        frente=(s.no[:,1]<.25)&(x_<.27)&(z_>.85)&(z_<1.45); costas=degrau(s.no[:,1]-.02,.16)*(x_<.215)*(z_>.93)*(z_<1.52)*(1-np.clip(1.5*suaviza(tem('shoulders','triceps','biceps').astype(float),7),0,1)**2)
        dp=z_-np.interp(x_,*zip(*CURVA_PEITO)); db=z_-np.interp(x_,*zip(*CURVA_BARRIGA)); pb=frente&tem('chest','abdominals'); campo_={}
        peito=suaviza(np.where(pb,(dp>-.006).astype(float)*(tem('chest')|(x_<.15)),tem('chest').astype(float)),5); barriga=suaviza((tem('abdominals')|(pb&(dp<.02)&(x_<.15))).astype(float),5)
        perto=pb&(abs(dp)<.05)&(x_<.20); peito=np.where(perto,degrau(dp,W),np.where(pb&(dp<0),0,peito)); barriga=np.where(perto,degrau(-dp,W),np.where(pb&(dp>0),0,barriga))*np.where(frente,degrau(db,W),1)
        peito,barriga=suaviza(peito,2),suaviza(barriga,2)
        zona={k:degrau(dentro(x_,z_,P),W)*costas for k,P in CONTORNO.items()}; alto=suaviza((tem('traps')&((z_>1.44)|(y_<.02)|(x_<.13))&(z_>1.40)).astype(float),4)
        campo_['chest']=peito; campo_['abdominals']=barriga; campo_['traps']=np.maximum(alto*degrau(z_-1.415,W),zona['trapezio']); campo_['middle back']=zona['meio']
        campo_['lats']=np.maximum(suaviza(tem('lats').astype(float),5)*(1-degrau(dentro(x_,z_,CONTORNO['lombar']),W)*(z_<1.15)),zona['dorsal'])*(1-np.maximum(zona['meio'],zona['trapezio'])); campo_['lats']=suaviza(campo_['lats'],2); campo_['lower back']=zona['lombar']
        campo_['adductors']=suaviza(tem('adductors').astype(float),9)*degrau(np.minimum(.862+.55*x_,.785+2.4*x_)-z_,W)
        def campo(l,k=11):
            r=np.maximum(suaviza(masc([g for g in l if g not in campo_ and g!='shoulders']),k),suaviza(masc([g for g in l if g=='shoulders']),20))
            for g in l:
                if g in campo_: r=np.maximum(r,campo_[g])
            return r
        p=campo(cima); q=campo(sec)*(1-p); tronco=tem('chest','abdominals','traps','middle back','lats','lower back')|(costas>.3); a_,b_=e[:,0],e[:,1]; lado=(s.co[a_,0]*s.co[b_,0]<=1e-7)
        dif=(ids[a_]!=ids[b_])&(~(tronco[a_]&tronco[b_])|lado); bo=np.zeros(n); np.maximum.at(bo,a_,dif); np.maximum.at(bo,b_,dif); bo=suaviza(bo,1)*(1-np.clip(4*degrau(s.no[:,1]-.02,.16)*(x_<.20)*(x_>.012)*(z_>1.0)*(z_<1.50),0,1))
        risca=lambda f:np.clip(4*f*(1-f),0,1)**2*.8
        bo=np.maximum.reduce([bo,np.where(perto,risca(degrau(dp,W*1.3))*.8,0)])
        for nome,x in (('princ',p),('sec',q),('borda',bo)): at=me.attributes.new(nome,'FLOAT','POINT'); at.data.foreach_set('value',x.astype(np.float32))
        at=me.attributes.new('rest','FLOAT_VECTOR','POINT'); at.data.foreach_set('vector',s.co.ravel())
        s.bulto={k:suaviza(campo([k]),4)**1.3*v for k,v in inchaco.items()}
        m=material('corpo',(.2,.2,.21),.46); nt=m.node_tree; b=nt.nodes['Principled BSDF']; at=lambda nm:(lambda x:(setattr(x,'attribute_name',nm),x)[1])(nt.nodes.new('ShaderNodeAttribute'))
        def mistura(f,a,c):
            x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; nt.links.new(f,x.inputs[0]); nt.links.new(a,x.inputs[6]) if hasattr(a,'links') else setattr(x.inputs[6],'default_value',(*a,1)); nt.links.new(c,x.inputs[7]) if hasattr(c,'links') else setattr(x.inputs[7],'default_value',(*c,1)); return x
        def conta(op,a,v): x=nt.nodes.new('ShaderNodeMath'); x.operation=op; nt.links.new(a,x.inputs[0]); x.inputs[1].default_value=v; return x.outputs[0]
        def nitido(a): x=nt.nodes.new('ShaderNodeMapRange'); x.interpolation_type='SMOOTHSTEP'; nt.links.new(a,x.inputs[0]); x.inputs[1].default_value=.3; x.inputs[2].default_value=.7; return x.outputs[0]
        P,S,Bo=nitido(at('princ').outputs['Fac']),nitido(at('sec').outputs['Fac']),at('borda').outputs['Fac']
        a=mistura(S,(.2,.2,.21),(.055,.11,.012)); c=mistura(P,a.outputs[2],(.50,.86,.055)); d=mistura(conta('MULTIPLY',Bo,.28),c.outputs[2],(.02,.02,.02)); nt.links.new(d.outputs[2],b.inputs['Base Color'])
        b.inputs['Emission Color'].default_value=(.5,.9,.05,1); s.brilho=nt.nodes.new('ShaderNodeMath'); s.brilho.operation='MULTIPLY'; nt.links.new(P,s.brilho.inputs[0]); nt.links.new(s.brilho.outputs[0],b.inputs['Emission Strength'])
        me.materials.clear(); me.materials.append(m)
        for md in ob.modifiers:
            if md.type=='ARMATURE': md.use_deform_preserve_volume=True
        cs=ob.modifiers.new('cs','CORRECTIVE_SMOOTH'); cs.iterations=6; cs.factor=.4; cs.use_only_smooth=False
        s.J={x.name:x.head_local.copy() for x in s.arm.data.bones}; s.M0={x.name:x.matrix_local.copy() for x in s.arm.data.bones}; s.pai={x.name:x.parent.name if x.parent else None for x in s.arm.data.bones}; s.ordem=[x.name for x in s.arm.data.bones]; s.arma=(s.J['ForeArm_L']-s.J['UpperArm_L']).length+(s.J['Hand_L']-s.J['ForeArm_L']).length; s.perna=(s.J['Shin_L']-s.J['Thigh_L']).length+(s.J['Foot_L']-s.J['Shin_L']).length; s.torax=s.J['UpperArm_L'].z-s.J['Pelvis'].z; s.calc=s.J['Foot_L'].z
    def l(s,a,b): return (s.J[b]-s.J[a])
    def forca(s,c,**k):  # brilho e volume do músculo na contração
        s.brilho.inputs[1].default_value=.02+.28*c; co=s.co.copy()
        if FASE[0] is not None: co+=s.no*(s.costela*.0075*(.5+.5*math.cos(math.pi*FASE[0])))[:,None]
        for g,x in s.bulto.items(): co+=s.no*(x*k.get(g,c))[:,None]
        s.ob.data.vertices.foreach_set('co',co.astype(np.float32).ravel()); s.ob.data.update()
    def pose(s,p):
        if FASE[0] is not None:
            o_=math.sin(math.pi*FASE[0]); p={**p,'cab':p.get('cab',0)+1.6*o_}
            if p['pelve'][2]>.72 and abs(p.get('incl',0))<62: p={**p,'tor':p.get('tor',0)+.9*o_,'pesc':p.get('pesc',0)-.9*o_}
        R,H={}, {}; I=Matrix.Identity(3); rot=lambda e,g:Matrix.Rotation(math.radians(g),3,e)
        R['Pelvis']=p.get('base',I)@rot('X',p.get('incl',0))@rot('Z',p.get('rola',0)); H['Pelvis']=V(p['pelve'])-V((0,0,getattr(s,'baixa',0)))
        def filho(n,extra=I): f=s.pai[n]; H[n]=H[f]+R[f]@s.l(f,n); R[n]=extra@R[f]
        X=R['Pelvis']@V((1,0,0)); gira=lambda g:Matrix.Rotation(math.radians(g),3,X)
        Z_,Y_=R['Pelvis']@V((0,0,1)),R['Pelvis']@V((0,1,0)); vira=lambda k:Matrix.Rotation(math.radians(p.get('giro',0)*k),3,Z_)@Matrix.Rotation(math.radians(p.get('lado',0)*k),3,Y_); filho('Spine_Lower',vira(.45)@gira(p.get('lomb',0))); filho('Spine_Upper',vira(.55)@gira(p.get('tor',0))); filho('Neck',gira(p.get('pesc',0))); filho('Head',gira(p.get('cab',0)))
        for L,sg in (('L',1),('R',-1)):
            es=lambda v:V((v[0]*sg,v[1],v[2])); b={**p['braco'],**p['braco'].get(L,{})}; n='Clavicle_'+L; u,f,h='UpperArm_'+L,'ForeArm_'+L,'Hand_'+L; tem='clav' in b; c0=b.get('clav',(0,0)); cl=c0
            T_=R['Spine_Upper'].transposed(); alvo=es(b['pega'] if 'pega' in b else b['punho']) if 'dirs' not in b else None
            for volta in range(3 if not b.get('solta') else 1): # o ombro sobe e avança conforme a direção do braço
                filho(n); R[n]=Matrix.Rotation(math.radians(cl[0]*sg),3,R['Spine_Upper']@V((0,1,0)))@Matrix.Rotation(math.radians(cl[1]*sg),3,R['Spine_Upper']@V((0,0,1)))@R[n]; filho(u); S=H[u]
                if alvo is None: a_=es(b['dirs'][0]).normalized()
                else:
                    d=alvo-S; l1,l2=s.l(u,f).length,s.l(f,h).length; t=min(d.length,(l1+l2)*.998); d=d.normalized(); x=(l1*l1-l2*l2+t*t)/(2*t); q=es(b['polo']); q=(q-d*q.dot(d)).normalized(); a_=(d*x+q*math.sqrt(max(0,l1*l1-x*x))).normalized()
                a_=T_@a_; sobe=math.degrees(math.acos(max(-1,min(1,-a_.z)))); au=-max(0,min(26,(sobe-55)*.235)); fr_=a_.y*(11 if a_.y<0 else 9)*min(1,max(0,(sobe-15)/45)); cl=(c0[0]+min(0,au-min(c0[0],0)),c0[1]*.7+fr_*(.5 if tem and c0[1] else 1))
            filho(n); R[n]=Matrix.Rotation(math.radians(cl[0]*sg),3,R['Spine_Upper']@V((0,1,0)))@Matrix.Rotation(math.radians(cl[1]*sg),3,R['Spine_Upper']@V((0,0,1)))@R[n]
            u,f,h='UpperArm_'+L,'ForeArm_'+L,'Hand_'+L; filho(u); S=H[u]; a0,b0=s.l(u,f),s.l(f,h); l1,l2=a0.length,b0.length
            if 'dirs' in b: a,c=es(b['dirs'][0]).normalized(),es(b['dirs'][1]).normalized(); E=S+a*l1; W=E+c*l2
            else:
                if 'pega' in b:
                    G=es(b['pega']); kx=es(b['polegar']).normalized(); W=G; q0=es(b['polo'])
                    for _ in range(6):
                        d=W-S; t=min(d.length,(l1+l2)*.998); d=d.normalized(); x=(l1*l1-l2*l2+t*t)/(2*t); q=(q0-d*q0.dot(d)).normalized(); E=S+d*x+q*math.sqrt(max(0,l1*l1-x*x)); fx=(S+d*t-E).normalized(); fx=(Matrix.Rotation(math.radians(b.get('punhoG',0)*sg),3,kx)@fx); fx=(fx-kx*fx.dot(kx)).normalized(); px=fx.cross(kx)*(1 if L=='L' else -1); W=G-fx*s.mao[L]['x']-px*s.mao[L]['p']
                    b['mao']=(es(fx),es(kx)); b['punho']=es(W)
                W=es(b['punho']); d=W-S; t=min(d.length,(l1+l2)*.998); W=S+d.normalized()*t; d=d.normalized(); x=(l1*l1-l2*l2+t*t)/(2*t); q=es(b['polo']); q=(q-d*q.dot(d)).normalized(); E=S+d*x+q*math.sqrt(max(0,l1*l1-x*x)); a,c=(E-S).normalized(),(W-E).normalized()
            b.setdefault('mao',(b['dirs'][1],b['polegar'])) if 'dirs' in b and 'mao' not in b else None
            hi=a.cross(c) if a.cross(c).length>.02 or 'dobra' in b and False else (es(b.get('polo',(0,1,0)))).cross((W-S).normalized()); h0=a0.cross(b0)
            R[u]=quadro(a,hi)@quadro(a0,h0).transposed(); H[f]=E; R[f]=quadro(c,hi)@quadro(b0,h0).transposed(); H[h]=W
            f0=s.l(h,'Fingers_Proximal_'+L); k0=s.l(h,'Thumb_'+L); k0=k0-f0*(k0.dot(f0)/f0.length_squared); ff=es(b['mao'][0]).normalized(); kk=es(b['mao'][1]); kk=kk-ff*kk.dot(ff); R[h]=quadro(ff,kk)@quadro(f0,k0).transposed()
            Q=(R[h]@R[f].transposed()).to_quaternion(); tw=2*math.atan2(V(Q[1:]).dot(c),Q[0]); tw=(tw+math.pi)%(2*math.pi)-math.pi; gp,gb='GiroPunho_'+L,'GiroBraco_'+L; H[gp]=H[f].copy(); R[gp]=Matrix.Rotation(tw*.8,3,c)@R[f]; R[f]=Matrix.Rotation(tw*.12,3,c)@R[f]; H[gb]=H[u].copy(); base_=R[n]; R[gb]=(base_@a0).rotation_difference(a).to_matrix()@base_; dif_=(R[u]@R[gb].transposed()).to_quaternion(); g2=2*math.atan2(V(dif_[1:]).dot(a),dif_[0]); g2=(g2+math.pi)%(2*math.pi)-math.pi; R[gb]=Matrix.Rotation(g2*.25,3,a)@R[gb]
            pn=ff.cross(kk.normalized())*(1 if L=='L' else -1); cur=ff.cross(pn); g=b.get('dedos',(70,85,25)); 
            for x in ('Fingers_Proximal_','Fingers_Distal_','Thumb_'): filho(x+L); R[x+L]=R[h].copy()
            M=s.mao[L]; z=M['z']; pega=min(1,max(0,(g[0]-40)/25)) if b.get('fecha',1) else 0; r_b=b.get('raio',.0155)/z; C_=np.array((.088,M['p']/z)); kn=kk.normalized()
            for d_i in range(4):
                P_=[np.array((x[0],x[2])) for x in M['J'][d_i]]; ang=[]; p0=P_[0]; acc=0; lim=(88,112,78); rd=(.0095,.0085,.0075) if d_i<3 else (.008,.0072,.0065)
                for h_ in range(3): # cada osso do dedo fecha até encostar na barra
                    v=P_[h_+1]-P_[h_]; melhor=0
                    for gr in range(0,lim[h_]+1,2):
                        ca,sa=math.cos(math.radians(acc+gr)),math.sin(math.radians(acc+gr)); w=np.array((v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca)); uu=np.clip((C_-p0)@w/(w@w),0,1); melhor=gr
                        if gr>8 and np.linalg.norm(C_-p0-uu*w)<r_b+rd[h_] and w[1]>-abs(w[0])*9: break
                    solto=(g[0],g[1],g[1]*.6)[h_]; gr=melhor*pega+solto*(1-pega); ang.append(gr); acc+=melhor; ca,sa=math.cos(math.radians(acc)),math.sin(math.radians(acc)); p0=p0+np.array((v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca))
                abre=math.atan2(DEDOS[d_i][1][1]-DEDOS[d_i][0][1],DEDOS[d_i][1][0]-DEDOS[d_i][0][0]); sinal=1 if L=='L' else -1; ant=R[h]@Matrix.Identity(3); ac=Matrix.Rotation(-abre*.85*pega*sinal,3,pn*sinal*sinal)@Matrix.Identity(3); base_r=(Matrix.Rotation(-abre*.85*pega,3,ff.cross(kn)))@R[h]
                soma_=0
                for h_ in range(3): nm=f'Dedo{d_i}{h_}_{L}'; filho(nm); soma_+=ang[h_]; v=P_[h_+1]-P_[h_]; R[nm]=Matrix.Rotation(math.radians(soma_-(1-pega)*.9*math.degrees(math.atan2(v[1],v[0]))),3,cur)@base_r # mão aberta: dedos retos
            al_=[np.array(x) for x in ((.060,.050,.046),(.079,.044,.064),(.105,.034,.060))]; ab_=M['J'][4]; ant=ab_[0]; C3=C_[1]-.0375
            for h_ in range(3): # o polegar passa por cima da barra
                nm=f'Dedo4{h_}_{L}'; filho(nm); al=al_[h_]+np.array((0,0,C3+(r_b-.0155))); alvo_d=al-ant; ant=al; dr=ab_[h_+1]-ab_[h_]; dr=dr/np.linalg.norm(dr); ad=alvo_d/np.linalg.norm(alvo_d); m_=ad*pega+dr*np.array((1,1,.15))*(1-pega); w3=lambda v:(ff*v[0]+kn*v[1]+pn*v[2]).normalized(); q_=w3(dr).rotation_difference(w3(m_)); R[nm]=q_.to_matrix()@R[h]
            s.centro={**getattr(s,'centro',{}),L:W+ff*M['x']+pn*M['p']}; s.eixo={**getattr(s,'eixo',{}),L:kk.normalized()}; s.erro={**getattr(s,'erro',{}),'mao'+L:(s.centro[L]-es(b['pega'])).length if 'pega' in b else 0}
            pe={**p['perna'],**p['perna'].get(L,{})}; t_,c_,o_='Thigh_'+L,'Shin_'+L,'Foot_'+L; filho(t_); S=H[t_]; a0,b0=s.l(t_,c_),s.l(c_,o_); l1,l2=a0.length,b0.length; W=es(pe['torn']); W0=W; d=W-S; t=min(d.length,(l1+l2)*.9985); d=d.normalized(); W=S+d*t; x=(l1*l1-l2*l2+t*t)/(2*t); q=es(pe.get('polo',(.1,-1,0))); q=(q-d*q.dot(d)).normalized(); E=S+d*x+q*math.sqrt(max(0,l1*l1-x*x)); hi=q.cross(d); h0=V((1,0,0))
            R[t_]=quadro(E-S,hi)@quadro(a0,h0).transposed(); H[c_]=E; R[c_]=quadro(W-E,hi)@quadro(b0,h0).transposed(); H[o_]=W; pt,do=es(pe.get('ponta',(.22,-1,0))).normalized(),V(pe.get('dorso',(0,0,1))); cn=(W-E).normalized()
            if s.solto and W.z>.16 and 90-math.degrees(pt.angle(cn))>s.solto: fr=(q-cn*q.dot(cn)).normalized(); g_=math.radians(90-s.solto); pt=cn*math.cos(g_)+fr*math.sin(g_); do=-cn # pé no ar: tornozelo relaxado, sem esticar demais
            R[o_]=quadro(pt,do)@quadro(V((.22*sg,-1,0)),V((0,0,1))).transposed()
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
