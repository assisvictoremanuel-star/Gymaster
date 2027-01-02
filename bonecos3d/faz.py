# faz.py pasta tamanho amostras posições ids...   (ids ou "todos"); CONF=1 só confere
import sys,os,time,traceback; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import exs5; from gym import *
pasta,tam,am,ps=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; ids=sys.argv[5:]; ids=list(EX) if ids==['todos'] else ids
ps=[i/(int(ps)-1) for i in range(int(ps))] if ps in ('24','30','48','72') else [float(x) for x in ps.split(',')]; os.makedirs(B+pasta,exist_ok=True)
for id in ids:
    t=time.time(); n_=len(ps); qs=[i/n_ for i in range(n_)] if EX[id].get('ciclo') and n_>3 else ps
    try:
        s,c,mt,q=monta(id)
        if os.environ.get('CONF'):
            for a in confere(c,q): print('!!',SEXO,id,a,flush=True)
            if os.environ['CONF']=='1': print('ok',id,round(time.time()-t,1),flush=True); continue
        al,d=enquadra(c,q,EX[id],s); estudio2(mt,al,EX[id]['az']); r=s.render; r.resolution_x=r.resolution_y=tam; s.cycles.samples=am; s.cycles.max_bounces=3; s.cycles.denoising_prefilter='FAST'; r.threads_mode='FIXED'; r.threads=int(os.environ.get('T','4'))
        for i,e in enumerate(qs):
            f=f'{B}{pasta}/{id}_{i:02d}.png'
            if os.environ.get('SEGUE') and os.path.exists(f): continue
            q(e); r.filepath=f; bpy.ops.render.render(write_still=True)
        print('ok',id,round(time.time()-t,1),flush=True)
    except Exception as x: print('ERRO',id,traceback.format_exc()[-500:],flush=True)
