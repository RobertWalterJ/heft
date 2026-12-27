/* A 3D figure used twice: to demonstrate each lift, and to mirror the person in front of the camera.
   Axes in metres: x is the way the figure faces, y is up, z is its right. */
import * as T from './vendor/three.module.min.js';
import{GLTFLoader}from'./vendor/GLTFLoader.js';
/* The body is the wooden artist's mannequin from Desk Break by Shlomy Reshef (MIT, see vendor/mannequin). Its bones set these lengths. */
const SC=1.03,D=Math.PI/180,B={thigh:.42*SC,shank:.4*SC,torso:.52*SC,uarm:.29*SC,farm:.25*SC,sh:.205*SC,hip:.09*SC};
const v=(x,y,z=0)=>new T.Vector3(x,y,z);
/* a and b are the two ends of the rep. h hip, t torso lean in degrees, f ankle, w wrist, hz half the hand width, fz half the foot width,
   k and e the way knees and elbows point, ft the way the toes point. R and L keys override one side. grip places the hands from the body.
   up: moving a to b is the effort. mus: parts drawn as working. */
export const POSES={
box_squat:{a:{h:[0,.92],t:6},b:{h:[-.36,.53],t:40},all:{grip:'back',hz:.38,e:[-.5,-1],fz:.18},prop:'bar',box:[[-.5,.21,0,.36,.42,.5]],mus:['thigh','pelvis'],az:40},
goblet:{a:{h:[0,.92],t:4},b:{h:[-.24,.47],t:24},all:{grip:'chest',hz:.05,e:[.1,-1],fz:.19},prop:'goblet',mus:['thigh','pelvis'],az:40},
leg_press:{a:{h:[0,.42],t:-48,f:[.58,.98]},b:{f:[.36,.76]},all:{w:[.08,.36],hz:.27,k:[-.4,1],ft:[-.7,.7],e:[-1,0]},prop:'sled',box:[[-.27,.52,0,.09,.8,.5,48],[0,.28,0,.34,.1,.5]],mus:['thigh','pelvis'],az:20},
step_up:{a:{h:[.04,.9],t:12,fL:[0,.08]},b:{h:[.42,1.21],t:2,fL:[.44,.38]},all:{fR:[.42,.38],grip:'hang',arc:.14},prop:'dbs',up:1,box:[[.46,.15,0,.42,.3,.7]],mus:['thigh','pelvis'],az:25},
deadlift:{a:{h:[-.32,.55],t:60,w:[.12,.285]},b:{h:[0,.92],t:-2,w:[.13,.88]},all:{hz:.25,fz:.12},prop:'bar',big:1,up:1,mus:['thigh','pelvis','back'],az:35},
rdl:{a:{h:[0,.92],t:-1,w:[.12,.88]},b:{h:[-.3,.8],t:68,w:[.11,.46]},all:{hz:.25},prop:'bar',mus:['thigh','pelvis'],az:25},
db_rdl:{a:{h:[0,.92],t:-1,w:[.14,.88]},b:{h:[-.3,.8],t:68,w:[.13,.46]},all:{hz:.2},prop:'dbz',mus:['thigh','pelvis'],az:25},
hip_thrust:{a:{h:[0,.22],t:-62},b:{h:[.05,.45],t:-89},all:{f:[.47,.08],grip:'hip',hz:.3,k:[.2,1],fz:.15,e:[-.2,.4],head:-60},prop:'bar',up:1,box:[[-.6,.2,0,.38,.4,1]],mus:['pelvis','thigh'],az:30},
leg_curl:{a:{sa:-6},b:{sa:-108},all:{h:[0,.53],t:-10,kn:[.43,.55],w:[.12,.5],hz:.26},prop:'roller',up:1,box:[[.1,.43,0,.5,.1,.46],[-.17,.82,0,.09,.72,.42,10]],mus:['thigh'],az:15},
bb_row:{a:{w:[.13,.56]},b:{w:[-.03,.87]},all:{h:[-.28,.8],t:55,hz:.27,e:[-1,.6]},prop:'bar',up:1,mus:['back','uarm'],az:30},
pulldown:{a:{w:[.02,1.53]},b:{w:[.13,1.12]},all:{h:[0,.54],t:-9,f:[.42,.08],hz:.34,e:[-.1,-1,.5]},prop:'latbar',up:1,box:[[0,.44,0,.36,.09,.4],[.24,.7,0,.12,.1,.44]],mus:['back','uarm'],az:55},
cable_row:{a:{t:14,w:[.62,.76]},b:{t:-4,w:[.2,.64]},all:{h:[0,.42],f:[.72,.36],ft:[.15,1],k:[0,1],hz:.06,e:[-1,-.3]},prop:'cable',anchor:[1.2,.6],up:1,box:[[0,.31,0,.5,.09,.36],[.8,.36,0,.05,.34,.5]],mus:['back','uarm'],az:25},
db_row:{a:{wR:[.15,.53]},b:{wR:[-.08,.86]},all:{h:[-.3,.84],t:65,wL:[.36,.56],hz:.2,e:[-1,.6]},prop:'db1',up:1,box:[[.55,.44,-.15,.8,.09,.3],[.55,.2,-.15,.08,.4,.2]],mus:['back','uarm'],az:30},
face_pull:{a:{w:[.5,1.42],hz:.08},b:{w:[.14,1.52],hz:.27},all:{h:[0,.92],t:-4,e:[-.5,-.1,1]},prop:'rope',anchor:[1.3,1.5],up:1,mus:['back','sho'],az:50},
bench:{a:{w:[-.2,1.1]},b:{w:[-.12,.72]},all:{h:[.25,.56],t:-90,f:[.62,.08],hz:.32,k:[0,1],e:[.3,-1,.9],fz:.24},prop:'bar',box:[[-.12,.4,0,1.15,.09,.3],[.3,.18,0,.08,.36,.26],[-.6,.18,0,.08,.36,.26]],mus:['chest','uarm'],az:35},
db_bench:{a:{w:[-.2,1.1],hz:.2},b:{w:[-.14,.74],hz:.36},all:{h:[.25,.56],t:-90,f:[.62,.08],k:[0,1],e:[.3,-1,.9],fz:.24},prop:'dbz',box:[[-.12,.4,0,1.15,.09,.3],[.3,.18,0,.08,.36,.26],[-.6,.18,0,.08,.36,.26]],mus:['chest','uarm'],az:35},
chest_press:{a:{w:[.17,.92]},b:{w:[.44,.95]},all:{h:[0,.52],t:-9,f:[.42,.08],hz:.27,e:[-.7,-.4,.8]},prop:'levers',up:1,box:[[.03,.42,0,.42,.09,.42],[-.19,.8,0,.09,.8,.4,9]],mus:['chest','uarm'],az:40},
db_press:{a:{w:[.05,1.1],hz:.31},b:{w:[0,1.63],hz:.2},all:{h:[0,.54],t:-6,f:[.42,.08],e:[.2,-1,.7],fz:.2},prop:'dbz',up:1,box:[[.03,.44,0,.42,.09,.36],[-.16,.8,0,.09,.66,.32,8]],mus:['sho','uarm'],az:55},
pushup:{a:{h:[0,.49],t:74},b:{h:[.05,.2],t:87},all:{f:[-.78,.13],w:[.5,.07],hz:.24,k:[0,-1],e:[-1,.2,.5],ft:[.25,-1],fz:.08,head:80},mus:['chest','uarm'],az:25},
deadbug:{a:{fR:[.42,.55],wL:[-.5,.64]},b:{fR:[.8,.2],wL:[-.98,.2]},all:{h:[0,.13],t:-90,fL:[.42,.55],wR:[-.5,.64],k:[0,1],e:[0,-1],ft:[.3,1],hz:.18,fz:.1},mus:['abs'],az:20},
pallof:{a:{w:[.2,1.2]},b:{w:[.56,1.22]},all:{h:[0,.89],t:4,hz:.03,fz:.2,e:[-.3,-1,.5]},prop:'cable',anchor:[.4,1.2,-1.3],up:1,mus:['abs'],az:60},
side_plank:{a:{},b:{},all:{h:[0,.92],t:0,roll:69,fz:.03,wR:[.27,.04,1.36],wL:[.04,.55,.9],e:[-.4,-1]},hold:1,mus:['abs','pelvis'],az:80},
plank:{a:{},b:{},all:{h:[0,.25],t:79,f:[-.78,.13],w:[.7,.05],hz:.17,k:[0,-1],e:[-1,-1],ft:[.25,-1],fz:.08,head:80},hold:1,mus:['abs'],az:20},
carry:{a:{fR:[.24,.08],fL:[-.26,.13]},b:{fR:[-.26,.13],fL:[.24,.08]},all:{h:[0,.9],t:2,grip:'hang'},prop:'dbs',walk:1,mus:['abs','farm'],az:35},
split_squat:{a:{h:[0,.86],t:6},b:{h:[0,.56],t:10},all:{fR:[.38,.08],fL:[-.42,.15],grip:'hang'},prop:'dbs',mus:[],az:25},
bw_squat:{a:{h:[0,.92],t:4,w:[.3,1.2]},b:{h:[-.27,.47],t:32,w:[.55,1.05]},all:{hz:.12,fz:.18,e:[0,-1]},mus:[],az:40},
calf_raise:{a:{h:[0,.92],f:[0,.08]},b:{h:[.05,1.01],f:[.04,.17],ft:[1,-.75]},all:{t:0,grip:'hang'},prop:'dbs',up:1,mus:[],az:20},
kb_swing:{a:{h:[-.28,.74],t:62,w:[-.14,.53]},b:{h:[0,.92],t:-3,w:[.5,1.28]},all:{hz:.05,fz:.2,e:[0,-1]},prop:'kb',up:1,quick:1,mus:[],az:25},
glute_bridge:{a:{h:[0,.13],t:-90},b:{h:[-.07,.38],t:-120},all:{f:[.42,.08],w:[.02,.05],hz:.3,k:[.2,1],head:-90,fz:.14,e:[0,1]},up:1,mus:[],az:20},
curl:{a:{w:[.06,.89]},b:{w:[.22,1.27]},all:{h:[0,.92],t:0,hz:.2,e:[-.55,-.85]},prop:'dbz',up:1,mus:[],az:35},
pushdown:{a:{w:[.28,1.17]},b:{w:[.15,.89]},all:{h:[-.03,.92],t:6,hz:.08,e:[-.6,-.8]},prop:'cable',anchor:[.34,2.1],up:1,mus:[],az:30},
lat_raise:{a:{ra:12},b:{ra:86},all:{h:[0,.92],t:3,e:[-.4,0,.3]},prop:'dbs',up:1,mus:[],az:60},
db_incline:{a:{w:[-.2,1],hz:.36},b:{w:[-.13,1.37],hz:.19},all:{h:[0,.52],t:-45,f:[.45,.08],e:[.2,-1,.8],fz:.2},prop:'dbz',up:1,box:[[.05,.41,0,.38,.09,.34],[-.3,.68,0,.09,.78,.32,45]],mus:[],az:35},
bird_dog:{a:{fL:[-.42,.07],wR:[.5,.04]},b:{fL:[-.84,.5],wR:[1.03,.56]},all:{h:[0,.51],t:88,fR:[-.42,.07],wL:[.5,.04],k:[1,-1],ft:[-1,-.1],e:[-1,-.2],hz:.17,fz:.1,head:75},mus:[],az:20},
hex_squat:{a:{h:[-.3,.53],t:50,w:[.06,.33]},b:{h:[0,.92],t:1,w:[.03,.9]},all:{hz:.33,fz:.14},prop:'hex',up:1,mus:[],az:35},
squat:{a:{h:[0,.92],t:6},b:{h:[-.3,.5],t:42},all:{grip:'back',hz:.38,e:[-.5,-1],fz:.18},prop:'bar',mus:[],az:40},
good_morning:{a:{h:[0,.92],t:4},b:{h:[-.27,.82],t:64},all:{grip:'back',hz:.38,e:[-.5,-1],fz:.14},prop:'bar',mus:[],az:25},
pullup:{a:{h:[0,1.12],t:0,f:[0,.29]},b:{h:[-.06,1.6],t:-10,f:[.02,.78]},all:{w:[.05,2.2],hz:.3,e:[.2,-1,.9],ft:[.3,-1],fz:.1},prop:'pbar',up:1,box:[[.05,1.1,-.8,.07,2.2,.07],[.05,1.1,.8,.07,2.2,.07]],mus:[],az:40},
rev_lunge:{a:{h:[0,.92],t:2,fL:[0,.08]},b:{h:[-.14,.57],t:12,fL:[-.62,.14]},all:{fR:[.02,.08],grip:'hang',arc:.06},prop:'dbs',mus:[],az:25},
tib_raise:{a:{ft:[1,0]},b:{ft:[1,.6]},all:{h:[-.12,.86],t:-8,f:[.16,.08],grip:'hang',fz:.11},up:1,box:[[-.34,1,0,.06,2,1.1]],mus:[],az:40},
nordic:{a:{h:[-.06,.49],t:0,w:[.14,.62]},b:{h:[.27,.34],t:52,w:[.72,.16]},all:{f:[-.47,.1],ft:[-1,-.25],k:[.6,-1],hz:.2,e:[-.3,-1],fz:.1,head:35},box:[[-.5,.2,0,.12,.06,.5]],mus:[],az:25},
erg:{a:{h:[.18,.47],t:28,rd:.535},b:{h:[-.2,.47],t:-16,rd:.3},all:{f:[.62,.38],ft:[.45,.9],k:[0,1],hz:.16,e:[-1,-.25,.35],grip:'row',fz:.1},seq:{h:[0,.55],t:[.4,.8],rd:[.68,1]},prop:'erg',up:1,row:1,mus:[],az:18},
stand:{a:{},b:{},all:{h:[0,.92],t:0,w:[.03,.9],hz:.34,fz:.16},hold:1,mus:[],az:25}};
/* muscles: which limb or torso spot they sit on. Limb: from, to, how far along, front (1) or back (-1), size. Torso: up, forward, side, size. */
const MU={quads:{l:['leg','knee',.45,1,.014,.16,.048,.056]},hams:{l:['leg','knee',.5,-1,.014,.15,.046,.054]},calves:{l:['knee','foot',.3,-1,.012,.1,.034,.041]},tibs:{l:['knee','foot',.33,1,.01,.11,.03,.036]},glutes:{t:[.03,-.045,.055,.045,.065,.06]},
chest:{t:[.43,.05,.075,.066,.065,.085]},upb:{t:[.45,-.05,.075,.066,.07,.09]},lats:{t:[.31,-.04,.09,.054,.09,.06]},low:{t:[.25,-.03,.028,.04,.08,.034]},abs:{t:[.25,.03,.028,.04,.08,.034]},obl:{t:[.23,0,.055,.05,.07,.036]},
sho:{l:['arm','elbow',.02,0,0,.06,.058,.058]},bi:{l:['arm','elbow',.5,1,.01,.09,.031,.037]},tri:{l:['arm','elbow',.5,-1,.01,.1,.031,.037]},fore:{l:['elbow','hand',.35,0,0,.085,.033,.033]}};
export const MUSCLES=Object.keys(MU);
const mix=(a,b,s)=>a===undefined?b:b===undefined?a:Array.isArray(a)?a.map((x,i)=>x+((b[i]??x)-x)*s):typeof a==='number'?a+(b-a)*s:a;
function ik(a,c,l1,l2,pole){const d=c.clone().sub(a);let n=Math.min(d.length(),(l1+l2)*.999);n=Math.max(n,Math.abs(l1-l2)+.01);d.normalize();const x=(l1*l1-l2*l2+n*n)/(2*n),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.length()<1e-4)p.set(0,0,1);p.normalize();return[a.clone().addScaledVector(d,x).addScaledVector(p,h),a.clone().addScaledVector(d,n)]}
/* joints for a lift at s from 0 (start) to 1 (far end) */
export function solve(id,s){const P=POSES[id],q={f:[0,.08],fz:.13,hz:.2,k:[1,.15],e:[-1,-.3],ft:[1,0],...P.all};for(const k of new Set([...Object.keys(P.a),...Object.keys(P.b)]))q[k]=mix(P.a[k]??P.all?.[k],P.b[k]??P.a[k],P.seq?.[k]?Math.max(0,Math.min(1,(s-P.seq[k][0])/(P.seq[k][1]-P.seq[k][0]))):s);
  const j={},hip=v(...q.h),u=v(Math.sin(q.t*D),Math.cos(q.t*D)),fw=v(Math.cos(q.t*D),-Math.sin(q.t*D)),sh=hip.clone().addScaledVector(u,B.torso),ha=(q.head??q.t*.7)*D;
  const roll=p=>{if(!q.roll)return p;const r=q.roll*D,y=p.y-.05;return v(p.x,.05+y*Math.cos(r)-p.z*Math.sin(r)+(.03),y*Math.sin(r)+p.z*Math.cos(r))};
  j.pel=roll(hip.clone());j.neck=roll(sh.clone());j.head=roll(sh.clone().add(v(Math.sin(ha)*.23+.02,Math.cos(ha)*.23)));
  for(const[S,z]of[['R',1],['L',-1]]){const f=q['f'+S]||q.f;let an=v(f[0],f[1]+((q.arc&&S==='L')?Math.sin(s*Math.PI)*q.arc:0),z*q.fz);
    const h=j['hip'+S]=roll(hip.clone().add(v(0,0,z*B.hip)));if(q.sa!==undefined&&q.kn){j['kn'+S]=v(q.kn[0],q.kn[1],z*.12);an=j['kn'+S].clone().add(v(Math.cos(q.sa*D),Math.sin(q.sa*D)).multiplyScalar(B.shank));j['an'+S]=an}else[j['kn'+S],j['an'+S]]=ik(h,roll(an),B.thigh,B.shank,v(q.k[0],q.k[1],z*.25));
    const toe=q.sa!==undefined?v(-Math.sin(q.sa*D),Math.cos(q.sa*D)):v(...q.ft);j['toe'+S]=j['an'+S].clone().add(toe.normalize().multiplyScalar(.17)).add(v(0,-.0,z*.03));
    const g=j['sh'+S]=roll(sh.clone().add(v(0,-.0,z*B.sh))),wo=q['w'+S]||q.w;let w;
    if(q.ra!==undefined)w=g.clone().add(v(.07,-.54*Math.cos(q.ra*D),z*.54*Math.sin(q.ra*D)));else if(q.grip==='row'){const dy=g.y-.74;w=v(g.x+Math.sqrt(Math.max(.01,q.rd*q.rd-dy*dy)),.74,z*q.hz)}else if(wo)w=v(wo[0],wo[1],wo[2]??z*q.hz);else if(q.grip==='hang')w=g.clone().add(v(.02,-.54,z*.07));else if(q.grip==='back')w=sh.clone().addScaledVector(fw,-.07).addScaledVector(u,.02).add(v(0,0,z*q.hz));else if(q.grip==='chest')w=sh.clone().addScaledVector(fw,.24).addScaledVector(u,-.12).add(v(0,0,z*q.hz));else w=hip.clone().addScaledVector(fw,.15).add(v(0,0,z*q.hz));
    [j['el'+S],j['wr'+S]]=ik(g,w,B.uarm,B.farm,v(q.e[0],q.e[1],z*(q.e[2]??.25)))}
  return j}
const PART={thigh:['quads','hams'],shank:['calves'],uarm:['bi','tri'],farm:['fore'],chest:['chest'],abs:['abs','obl'],pelvis:['glutes'],back:['lats','upb'],sho:['sho']};
const model=(()=>{let b;return()=>(b=b||fetch(new URL('./vendor/mannequin/mannequin.glb',import.meta.url)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})).then(a=>new Promise((ok,no)=>new GLTFLoader().parse(a.slice(0),'',ok,no)))})();
const basis=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
/* the part of a that is square to n; fb when there is none */
const perp=(a,n,fb)=>{const p=a.clone().addScaledVector(n,-a.dot(n));if(p.length()<.02)p.copy(fb).addScaledVector(n,-fb.dot(n));return p.normalize()};
/* a knee or elbow axis that fades to the body's own left as the limb straightens, so nothing flips */
const hinge=(c,fb)=>{const k=Math.min(1,c.length()/.2);return c.normalize().multiplyScalar(k).addScaledVector(fb,1-k)};
export class Figure{
  constructor(canvas){this.c=canvas;this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;
    this.s=new T.Scene;this.cam=new T.PerspectiveCamera(26,1,.1,30);this.s.add(new T.HemisphereLight(0xffffff,0x9a8a58,1.5));const k=this.key=new T.DirectionalLight(0xffffff,2.1);k.position.set(1.5,4,2.5);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-1.6});k.shadow.radius=5;k.shadow.bias=-.0005;this.s.add(k);this.rim=new T.DirectionalLight(0xffffff,.8);this.s.add(this.rim);
    const fl=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.22}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;this.s.add(fl);
    const m=(c,r=.6)=>new T.MeshStandardMaterial({color:c,roughness:r});this.M={on:m(0x111114,.45),help:m(0x8f5f30,.5),idle:m(0xdcbf93,.5),bad:m(0xe0262b,.5),kit:m(0x8d8d92,.4),alu:m(0xc9cbd1,.35),steel:m(0x4b4b52,.5),box:m(0x77777d,.85),plate:m(0x1f4fe0,.5),dark:m(0x0c0c0e,.45)};
    this.g=new T.Group;this.s.add(this.g);this.p=new T.Group;this.s.add(this.p);this.parts={};this.az=35*D;this.el=.14;this.dist=0;this.look=v(0,.9,0);this.box=[1.2,1.95,1.2];const ball=new T.SphereGeometry(1,24,16);
    for(const mu in MU)for(const S of'RL'){const x=new T.Mesh(ball,this.M.idle);x.userData.mu=mu;x.visible=false;this.g.add(x);this.parts[mu+S]=x}
    this.ready=model().then(g=>{if(this.off)return;const sc=g.scene,bn={};sc.scale.setScalar(SC);sc.traverse(o=>{if(o.isBone)bn[o.name]=o;if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;this.skin=o}});bn.prop?.scale.setScalar(0);this.g.add(sc);this.sc=sc;this.bn=bn;if(this.last)this.pose(this.last);else if(this.cl)this.frame(this.cl.dur*400)}).catch(()=>{});
    let d;canvas.addEventListener('pointerdown',e=>{d=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(d!==undefined){this.az-=(e.clientX-d)*.01;d=e.clientX}});for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>d=undefined)}
  rod(x,a,b){const d=b.clone().sub(a),n=d.length()||1e-4;x.position.copy(a).addScaledVector(d,.5);x.scale.set(1,n,1);x.quaternion.setFromUnitVectors(v(0,1,0),d.divideScalar(n))}
  /* turn joint positions into bone rotations. In the model x is its left, y up and z its front; a limb at rest hangs straight down. */
  pose(j){this.last=j;const b=this.bn;if(!b)return;this.sc.rotation.y=0;const up=j.neck.clone().sub(j.pel).normalize(),side=perp(j.shR.clone().sub(j.shL),up,v(0,0,1)),left=side.clone().negate(),fw=up.clone().cross(side),W={},set=(n,par,q)=>{W[n]=q;b[n].quaternion.copy(par?W[par].clone().invert().multiply(q):q)},limb=(d,h)=>{const y=d.clone().negate(),x=perp(h,y,left);return basis(x,y,x.clone().cross(y))};
    set('hips',null,basis(left,up,fw));b.hips.position.copy(j.pel).addScaledVector(up,.05*SC).divideScalar(SC);set('spine','hips',W.hips.clone());
    const nd=j.head.clone().sub(j.neck).normalize(),nz=perp(fw,nd,up);set('neck','spine',basis(nd.clone().cross(nz),nd,nz));
    for(const S of'RL'){const t=j['kn'+S].clone().sub(j['hip'+S]).normalize(),c=j['an'+S].clone().sub(j['kn'+S]).normalize(),hk=hinge(t.clone().cross(c),left);set('leg'+S,'hips',limb(t,hk));set('knee'+S,'leg'+S,limb(c,hk));
      const fz=j['toe'+S].clone().sub(j['an'+S]).normalize(),fy=perp(c.clone().negate(),fz,up);set('foot'+S,'knee'+S,basis(fy.clone().cross(fz),fy,fz));
      const u=j['el'+S].clone().sub(j['sh'+S]).normalize(),f=j['wr'+S].clone().sub(j['el'+S]).normalize(),he=hinge(f.clone().cross(u),left);set('arm'+S,'spine',limb(u,he));set('elbow'+S,'arm'+S,limb(f,he));set('hand'+S,'elbow'+S,W['elbow'+S].clone())}
    const at=n=>b[n].getWorldPosition(new T.Vector3());
    for(const m in MU)for(const[S,z]of[['R',1],['L',-1]]){const x=this.parts[m+S],d=MU[m];if(!x.visible)continue;
      if(d.t){const[a,f,c,sx,sy,sz]=d.t;x.position.copy(j.pel).addScaledVector(up,a*SC).addScaledVector(fw,f*SC).addScaledVector(side,c*z*SC);x.quaternion.copy(W.hips);x.scale.set(sz*SC,sy*SC,sx*SC)}
      else{const[a,e,k,fs,o,ln,r1,r2]=d.l,q=W[a+S];x.position.copy(at(a+S)).lerp(at(e+S),k).addScaledVector(v(0,0,1).applyQuaternion(q),fs*o*SC);x.quaternion.copy(q);x.scale.set(r2*SC,ln*SC,r1*SC)}}}
  /* main muscles dark, helpers walnut. The rest show as pale inlays only on the body map (this.all). */
  show(main=[],help=[],mat='on'){for(const m in MU)for(const S of'RL'){const x=this.parts[m+S],a=main.includes(m),h=help.includes(m);x.visible=a||h||!!this.all;x.material=a?this.M[mat]:h?this.M.help:this.M.idle}if(this.last)this.pose(this.last)}
  /* the camera coach marks body parts by name */
  light(list,mat='bad'){this.show(list.flatMap(n=>PART[n]||[]),[],mat)}
  pick(e){const r=this.c.getBoundingClientRect(),c=new T.Raycaster;c.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),this.cam);const h=c.intersectObjects([...Object.values(this.parts).filter(x=>x.visible),this.skin].filter(Boolean),false);return h.find(x=>x.object.userData.mu&&x.distance-h[0].distance<.05)?.object.userData.mu}
  /* play a recorded move. c holds 16-bit numbers: rest (a quaternion for each bone), pos (hips, in mm) and q (the bones that move, frame by frame).
     The recording faces the model's own front, so the whole model is turned to face this scene's +x. */
  clip(c){this.cl=c;this.P={};this.id=null;this.last=null;this.p.clear();this.all=false;for(const k in this.parts)this.parts[k].visible=false;const b=c.box,hy=c.pos[1]/1000*SC,lo=c.view==='head'?hy+.3:c.view==='upper'?hy-.15:0,lie=b[5]-b[2]>1.1&&b[4]<1.1;
    this.look=v((b[2]+b[5])/2*SC,(b[4]*SC+.1+lo)/2,-(b[0]+b[3])/2*SC);this.box=[(b[5]-b[2])*SC+.25,b[4]*SC+.12-lo,(b[3]-b[0])*SC+.25];this.dist=0;this.az=(lie?24:50)*D;
    if(c.seat){const top=hy-.105,x=c.pos[2]/1000*SC-.04,z=-c.pos[0]/1000*SC,ad=(w,h,d,px,py,pz)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),this.M.box);m.position.set(px,py,pz);m.castShadow=m.receiveShadow=true;this.p.add(m)};ad(.44,.05,.44,x,top-.025,z);for(const[i,k]of[[1,1],[1,-1],[-1,1],[-1,-1]])ad(.04,top-.05,.04,x+i*.19,(top-.05)/2,z+k*.19)}
    this.frame(0)}
  frame(ms){const c=this.cl,b=this.bn;if(!c||!b)return;this.sc.rotation.y=Math.PI/2;const f=Math.min(c.n-1.001,(ms/1000)%c.dur/c.dur*(c.n-1)),i=Math.floor(f),a=f-i,k=c.names.length,q0=new T.Quaternion,q1=new T.Quaternion,Q=(s,o)=>s.set(c.q[o],c.q[o+1],c.q[o+2],c.q[o+3]).normalize();
    c.bones.forEach((n,x)=>{const m=c.names.indexOf(n);if(m<0)b[n].quaternion.set(c.rest[x*4],c.rest[x*4+1],c.rest[x*4+2],c.rest[x*4+3]).normalize();else b[n].quaternion.copy(Q(q0,(i*k+m)*4)).slerp(Q(q1,((i+1)*k+m)*4),a)});
    const o=i*3,p=c.pos;b.hips.position.set(p[o]+(p[o+3]-p[o])*a,p[o+1]+(p[o+4]-p[o+1])*a,p[o+2]+(p[o+5]-p[o+2])*a).divideScalar(1000)}
  lift(id,mu){this.cl=null;const P=POSES[id],M=this.M;this.p.clear();this.P=P;this.id=id;this.az=P.az*D;if(mu?.m&&!mu.all&&mu.m.every(x=>['hams','glutes','low','lats','upb','tri','calves'].includes(x)))this.az*=-1;this.all=!!mu?.all;this.show(mu?.m,mu?.h);const add=(geo,mat)=>{const x=new T.Mesh(geo,mat);x.castShadow=true;x.receiveShadow=true;this.p.add(x);return x};
    for(const[x,y,z,w,h,d,rot]of P.box||[]){const b=add(new T.BoxGeometry(w,h,d),M.box);b.position.set(x,y,z);if(rot)b.rotation.z=rot*D}
    const cyl=(r,l,m)=>{const x=add(new T.CylinderGeometry(r,r,l,28),m);x.rotation.x=Math.PI/2;return x};
    const bar=(l,pl)=>{const g=new T.Group;this.p.add(g);const put=(x,z)=>{x.position.z=z;g.add(x)};put(cyl(.014,l,M.kit),0);if(pl)for(const s of[-1,1]){put(cyl(pl,.045,M.plate),s*l*.41);put(cyl(.04,.05,M.kit),s*l*.375)}return g};
    const db=()=>{const g=new T.Group;this.p.add(g);const put=(x,z)=>{x.position.z=z;g.add(x)};put(cyl(.015,.16,M.kit),0);for(const s of[-1,1])put(cyl(.062,.08,M.plate),s*.1);return g};
    const hand=(j,S)=>j['wr'+S].clone().addScaledVector(j['wr'+S].clone().sub(j['el'+S]).normalize(),.085),mean=j=>hand(j,'R').add(hand(j,'L')).multiplyScalar(.5),rod=(r=.006)=>add(new T.CylinderGeometry(r,r,1,8),M.dark);const k=P.prop;this.up=()=>{};
    if(k==='bar'){const b=bar(1.9,P.big?.225:.17);this.up=j=>{b.position.copy(mean(j))}}
    if(k==='latbar'){const b=bar(1),c=rod();this.up=j=>{const m=mean(j);b.position.copy(m);this.rod(c,m,v(.08,2.15))}}
    if(k==='dbs'||k==='dbz'||k==='db1'){const n=(k==='db1'?['R']:['R','L']).map(S=>[S,db()]);if(k!=='dbz')n.forEach(x=>x[1].rotation.y=Math.PI/2);this.up=j=>n.forEach(([S,x])=>x.position.copy(hand(j,S)))}
    if(k==='kb'){const g=new T.Group;this.p.add(g);const b=add(new T.SphereGeometry(.09,24,16),M.plate),h=add(new T.TorusGeometry(.05,.013,10,24),M.kit);h.position.y=.08;g.add(b,h);this.up=j=>{const m=mean(j),d=m.clone().sub(j.neck).normalize();g.position.copy(m).addScaledVector(d,.09);g.quaternion.setFromUnitVectors(v(0,-1,0),d)}}
    if(k==='erg'){const bx=(w,h,d,x,y,z,mt,rz)=>{const b=add(new T.BoxGeometry(w,h,d),mt);b.position.set(x,y,z);if(rz)b.rotation.z=rz*D;return b},wh=(r,l,mt,x,y,z=0)=>{const c=cyl(r,l,mt);c.position.set(x,y,z);return c};
      bx(1.7,.07,.085,-.16,.3,0,M.alu);bx(1.66,.008,.05,-.16,.339,0,M.steel);bx(.05,.27,.05,-.96,.15,0,M.dark);bx(.07,.03,.36,-.96,.015,0,M.dark);
      bx(.62,.08,.09,.98,.3,0,M.dark);bx(.07,.2,.07,1.3,.1,0,M.dark);bx(.08,.035,.6,1.32,.018,0,M.dark);for(const z of[-.27,.27])wh(.04,.03,M.steel,1.37,.04,z);
      for(const z of[-.1,.1]){bx(.016,.31,.115,.728,.426,z,M.steel,-26.6);bx(.06,.03,.115,.675,.3,z,M.steel,-26.6)}
      wh(.26,.12,M.dark,1.22,.42);for(const z of[-.062,.062]){const t=add(new T.TorusGeometry(.2,.012,10,40),M.steel);t.position.set(1.22,.42,z);wh(.1,.006,M.steel,1.22,.42,z*1.02);wh(.035,.02,M.alu,1.22,.42,z*1.05)}
      bx(.05,.02,.03,1.39,.59,.07,M.plate,45);this.rod(rod(.012),v(1.1,.64),v(.99,1));bx(.03,.14,.18,.975,1.04,0,M.dark,20);bx(.006,.1,.14,.957,1.035,0,M.alu,20);
      const h=cyl(.016,.46,M.dark),c=rod(.004),seat=add(new T.SphereGeometry(1,24,16),M.dark),car=bx(.2,.03,.13,0,.355,0,M.steel);seat.scale.set(.15,.035,.16);c.material=M.alu;
      this.up=j=>{const m=mean(j);h.position.copy(m);this.rod(c,m,v(1.12,.69));seat.position.set(j.pel.x-.02,.385,0);car.position.x=j.pel.x-.02}}
    if(k==='hex'){const g=new T.Group;this.p.add(g);const m=(a,b,r,mt)=>{const x=new T.Mesh(new T.CylinderGeometry(r,r,1,12),mt);x.castShadow=true;g.add(x);this.rod(x,a,b)},H=[[0,-.45],[.28,-.24],[.28,.24],[0,.45],[-.28,.24],[-.28,-.24]].map(p=>v(p[0],0,p[1]));
      H.forEach((p,i)=>m(p,H[(i+1)%6],.014,M.kit));for(const z of[-.31,.31])m(v(-.22,0,z),v(.22,0,z),.016,M.dark);for(const s of[-1,1]){m(v(0,0,s*.45),v(0,0,s*.88),.022,M.kit);const pl=new T.Mesh(new T.CylinderGeometry(.225,.225,.05,28),M.plate);pl.rotation.x=Math.PI/2;pl.position.z=s*.62;pl.castShadow=true;g.add(pl)}
      this.up=j=>g.position.copy(mean(j))}
    if(k==='pbar')cyl(.018,1.66,M.kit).position.set(.05,2.2,0);
    if(k==='goblet'){const x=db();x.rotation.x=Math.PI/2;this.up=j=>x.position.copy(mean(j))}
    if(k==='cable'||k==='rope'){const c=rod(),r=k==='rope'?[rod(.012),rod(.012)]:[],h=k==='cable'?bar(.2):null,a=v(...P.anchor);this.up=j=>{const m=mean(j);if(h){h.position.copy(m);this.rod(c,m,a)}else{const n=m.clone().add(v(.12,0));this.rod(c,n,a);this.rod(r[0],n,hand(j,'R'));this.rod(r[1],n,hand(j,'L'))}}}
    if(k==='roller'){const x=cyl(.05,.42,M.kit);this.up=j=>{x.position.copy(j.anR).add(j.anL).multiplyScalar(.5);const d=j.anR.clone().sub(j.knR).normalize();x.position.addScaledVector(v(d.y,-d.x),.09)}}
    if(k==='sled'){const x=add(new T.BoxGeometry(.06,.6,.62),M.kit);x.rotation.z=45*D;this.up=j=>x.position.copy(j.anR).add(j.anL).multiplyScalar(.5).add(v(.0,.12))}
    if(k==='levers'){const h=['R','L'].map(S=>[S,rod(.016),rod(.016)]);this.up=j=>h.forEach(([S,a,b])=>{const p=hand(j,S);this.rod(a,p.clone().add(v(0,-.07)),p.clone().add(v(0,.07)));this.rod(b,p.clone().add(v(0,.07)),v(-.25,1.35,p.z*1.2))})}
    /* frame the whole movement */
    let lo=v(9,9,9),hi=v(-9,-9,-9);for(const s of[0,.5,1]){const j=solve(id,s);for(const n in j){lo.min(j[n]);hi.max(j[n])}}lo.y=0;if(k==='bar'||k==='latbar')hi.y+=.12;if(k==='erg'){hi.x=1.5;lo.x=-1;hi.y=1.02}this.look=v((lo.x+hi.x)/2,(lo.y+hi.y)/2+.02,(lo.z+hi.z)/2);this.box=[hi.x-lo.x+.35,hi.y+.28,hi.z-lo.z+.3];this.dist=0;this.at(0)}
  at(s){const j=solve(this.id,s);this.pose(j);this.up(j);return j}
  /* phase within a rep, slower on the lowering half */
  phase(t){const P=this.P;if(P.hold)return 0;if(P.walk)return(1-Math.cos(t/550*Math.PI))/2;const e=x=>x*x*(3-2*x),go=P.row?800:P.quick?620:P.up?1050:1900,back=P.row?1600:P.quick?760:P.up?1900:1050,h=P.row||P.quick?60:450,T_=go+back+2*h;t%=T_;return t<h?0:t<h+go?e((t-h)/go):t<2*h+go?1:1-e((t-2*h-go)/back)}
  draw(){const w=this.c.clientWidth||300,h=this.c.clientHeight||300;if(w!==this.w||h!==this.h){this.w=w;this.h=h;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
    let d=this.dist;const L=this.look||v(0,this.mid);if(!d){const c=Math.abs(Math.cos(this.az)),s=Math.abs(Math.sin(this.az)),W=this.box[0]*c+this.box[2]*s,f=Math.tan(13*D);d=Math.max(this.box[1]/2/f,W/2/f/this.cam.aspect)+.5}
    this.cam.position.set(L.x+Math.sin(this.az)*Math.cos(this.el)*d,L.y+Math.sin(this.el)*d,L.z+Math.cos(this.az)*Math.cos(this.el)*d);this.cam.lookAt(L);this.key.position.set(L.x+Math.sin(this.az+.6)*3,4,L.z+Math.cos(this.az+.6)*3);this.rim.position.set(L.x-Math.sin(this.az-.8)*3,2.2,L.z-Math.cos(this.az-.8)*3);this.r.render(this.s,this.cam)}
  play(){const t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;/* a figure hidden behind the full-screen page (#page) keeps its place but stops drawing, to save the battery */
    const pg=document.getElementById('page'),f=()=>{if(!this.c.isConnected||this.off)return this.stop();if(pg&&!pg.hidden&&!pg.contains(this.c))return this.raf=requestAnimationFrame(f);if(this.speed!==0){const t=(performance.now()-t0)*(this.speed||1);if(this.cl)this.frame(t);else if(this.id)this.at(this.phase(t))}this.draw();this.raf=requestAnimationFrame(f)};if(still){this.speed=0;if(this.id)this.at(1)}f()}
  stop(){cancelAnimationFrame(this.raf);this.off=1;this.r.dispose();this.r.forceContextLoss?.()}
}
