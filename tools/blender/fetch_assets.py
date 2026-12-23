"""Downloads the free models and materials the scenes use, about 500 MB, into ph/ and items/."""
import json,urllib.request as u,os,concurrent.futures as c
H={"User-Agent":"asset-fetch-script/1.0"}
g=lambda n:json.load(u.urlopen(u.Request("https://api.polyhaven.com/files/"+n,headers=H),timeout=30))
def get(url,f):
    os.makedirs(os.path.dirname(f),exist_ok=True)
    if not os.path.exists(f) or os.path.getsize(f)==0:
        b=u.urlopen(u.Request(url,headers=H),timeout=120).read(); open(f+".t","wb").write(b); os.replace(f+".t",f)
    return os.path.getsize(f)
T=dict.fromkeys("brick_wall_006 concrete_wall_007 grey_plaster plastered_wall red_laterite_soil_stones concrete_pavers_02 asphalt_02 marble_01 wood_floor granite_tile damp_sand".split())
M="tree_small_02 jacaranda_tree shrub_04 cement_bag sofa_02 sofa_03 modern_arm_chair_01 modern_coffee_table_01 modern_wooden_cabinet dining_chair_02 potted_plant_01 potted_plant_02 ceiling_fan modern_ceiling_lamp_01 exterior_aircon_unit covered_car round_wooden_table_01".split()
jobs=[]
h=g("autumn_field_puresky"); jobs.append((h["hdri"]["4k"]["hdr"]["url"],"ph/sky.hdr"))
def tj(n):
    d=g(n); o=[]
    for k,s in (("Diffuse","diff"),("nor_gl","nor"),("Rough","rough")):
        if k in d: o.append((d[k]["2k"]["jpg"]["url"],f"ph/t/{n}_{s}.jpg"))
    return o
def mj(n):
    d=g(n)["blend"]; r="1k" if "1k" in d else sorted(d)[0]; b=d[r]["blend"]
    return [(b["url"],f"ph/m/{n}/{n}.blend")]+[(v["url"],f"ph/m/{n}/{p}") for p,v in b.get("include",{}).items()]
with c.ThreadPoolExecutor(8) as ex:
    for l in ex.map(tj,T): jobs+=l
    for l in ex.map(mj,M): jobs+=l
print(len(jobs))
with c.ThreadPoolExecutor(8) as ex:
    fs=[(j,ex.submit(get,*j)) for j in jobs]; tot=0
    for j,f in fs:
        try: tot+=f.result()
        except Exception as e: print("FAIL",j[1],e)
print(round(tot/1e6),"MB")
for n in ("desk", "office-chair", "toilet", "wall-sink"):  # Pascal Editor, MIT
    get(f"https://raw.githubusercontent.com/pascalorg/editor/main/apps/editor/public/items/{n}/model.glb", f"items/{n}.glb")
