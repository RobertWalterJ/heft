/* A 3D figure used twice: to demonstrate each lift, and to mirror the person in front of the camera.
   Axes in metres: x is the way the figure faces, y is up, z is its right. */
import * as T from './vendor/three.module.min.js';
const D=Math.PI/180,B={thigh:.43,shank:.42,torso:.5,uarm:.29,farm:.27,sh:.19,hip:.1};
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
db_press:{a:{w:[.05,1.1],hz:.31},b:{w:[0,1.58],hz:.19},all:{h:[0,.54],t:-6,f:[.42,.08],e:[.2,-1,.7],fz:.2},prop:'dbz',up:1,box:[[.03,.44,0,.42,.09,.36],[-.16,.8,0,.09,.66,.32,8]],mus:['sho','uarm'],az:55},
pushup:{a:{h:[0,.49],t:74},b:{h:[.05,.2],t:87},all:{f:[-.78,.13],w:[.5,.07],hz:.24,k:[0,-1],e:[-1,.2,.5],ft:[.25,-1],fz:.08,head:80},mus:['chest','uarm'],az:25},
deadbug:{a:{fR:[.42,.55],wL:[-.5,.64]},b:{fR:[.8,.2],wL:[-.98,.2]},all:{h:[0,.13],t:-90,fL:[.42,.55],wR:[-.5,.64],k:[0,1],e:[0,-1],ft:[.3,1],hz:.18,fz:.1},mus:['abs'],az:20},
pallof:{a:{w:[.2,1.2]},b:{w:[.56,1.22]},all:{h:[0,.89],t:4,hz:.03,fz:.2,e:[-.3,-1,.5]},prop:'cable',anchor:[.4,1.2,-1.3],up:1,mus:['abs'],az:60},
side_plank:{a:{},b:{},all:{h:[0,.92],t:0,roll:69,fz:.03,wR:[.27,.04,1.36],wL:[.04,.55,.9],e:[-.4,-1]},hold:1,mus:['abs','pelvis'],az:80},
plank:{a:{},b:{},all:{h:[0,.25],t:79,f:[-.78,.13],w:[.7,.05],hz:.17,k:[0,-1],e:[-1,-1],ft:[.25,-1],fz:.08,head:80},hold:1,mus:['abs'],az:20},
carry:{a:{fR:[.24,.08],fL:[-.26,.13]},b:{fR:[-.26,.13],fL:[.24,.08]},all:{h:[0,.9],t:2,grip:'hang'},prop:'dbs',walk:1,mus:['abs','farm'],az:35}};
const mix=(a,b,s)=>a===undefined?b:b===undefined?a:Array.isArray(a)?a.map((x,i)=>x+((b[i]??x)-x)*s):typeof a==='number'?a+(b-a)*s:a;
function ik(a,c,l1,l2,pole){const d=c.clone().sub(a);let n=Math.min(d.length(),(l1+l2)*.999);n=Math.max(n,Math.abs(l1-l2)+.01);d.normalize();const x=(l1*l1-l2*l2+n*n)/(2*n),h=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d));if(p.length()<1e-4)p.set(0,0,1);p.normalize();return[a.clone().addScaledVector(d,x).addScaledVector(p,h),a.clone().addScaledVector(d,n)]}
/* joints for a lift at s from 0 (start) to 1 (far end) */
export function solve(id,s){const P=POSES[id],q={f:[0,.08],fz:.13,hz:.2,k:[1,.15],e:[-1,-.3],ft:[1,-.12],...P.all};for(const k of new Set([...Object.keys(P.a),...Object.keys(P.b)]))q[k]=mix(P.a[k]??P.all?.[k],P.b[k]??P.a[k],s);
  const j={},hip=v(...q.h),u=v(Math.sin(q.t*D),Math.cos(q.t*D)),fw=v(Math.cos(q.t*D),-Math.sin(q.t*D)),sh=hip.clone().addScaledVector(u,B.torso),ha=(q.head??q.t*.7)*D;
  const roll=p=>{if(!q.roll)return p;const r=q.roll*D,y=p.y-.05;return v(p.x,.05+y*Math.cos(r)-p.z*Math.sin(r)+(.03),y*Math.sin(r)+p.z*Math.cos(r))};
  j.pel=roll(hip.clone());j.neck=roll(sh.clone());j.head=roll(sh.clone().add(v(Math.sin(ha)*.23+.02,Math.cos(ha)*.23)));
  for(const[S,z]of[['R',1],['L',-1]]){const f=q['f'+S]||q.f;let an=v(f[0],f[1]+((q.arc&&S==='L')?Math.sin(s*Math.PI)*q.arc:0),z*q.fz);
    const h=j['hip'+S]=roll(hip.clone().add(v(0,0,z*B.hip)));if(q.sa!==undefined&&q.kn){j['kn'+S]=v(q.kn[0],q.kn[1],z*.12);an=j['kn'+S].clone().add(v(Math.cos(q.sa*D),Math.sin(q.sa*D)).multiplyScalar(B.shank));j['an'+S]=an}else[j['kn'+S],j['an'+S]]=ik(h,roll(an),B.thigh,B.shank,v(q.k[0],q.k[1],z*.25));
    const toe=q.sa!==undefined?v(-Math.sin(q.sa*D),Math.cos(q.sa*D)):v(...q.ft);j['toe'+S]=j['an'+S].clone().add(toe.normalize().multiplyScalar(.17)).add(v(0,-.0,z*.03));
    const g=j['sh'+S]=roll(sh.clone().add(v(0,-.0,z*B.sh))),wo=q['w'+S]||q.w;let w;
    if(wo)w=v(wo[0],wo[1],wo[2]??z*q.hz);else if(q.grip==='hang')w=g.clone().add(v(.02,-.54,z*.07));else if(q.grip==='back')w=sh.clone().addScaledVector(fw,-.07).addScaledVector(u,.02).add(v(0,0,z*q.hz));else if(q.grip==='chest')w=sh.clone().addScaledVector(fw,.24).addScaledVector(u,-.12).add(v(0,0,z*q.hz));else w=hip.clone().addScaledVector(fw,.15).add(v(0,0,z*q.hz));
    [j['el'+S],j['wr'+S]]=ik(g,w,B.uarm,B.farm,v(q.e[0],q.e[1],z*(q.e[2]??.25)))}
  return j}
const SEG=[['thigh','hip','kn',.082,.056],['shank','kn','an',.056,.036],['foot','an','toe',.042,.034],['uarm','sh','el',.052,.04],['farm','el','wr',.041,.028]];
export class Figure{
  constructor(canvas,o={}){this.c=canvas;this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true});this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;
    this.s=new T.Scene;this.cam=new T.PerspectiveCamera(26,1,.1,30);this.s.add(new T.HemisphereLight(0xffffff,0x8a7a50,1.9));const k=new T.DirectionalLight(0xffffff,2.6);k.position.set(1.5,4,2.5);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-2,right:2,top:2.4,bottom:-1.4});k.shadow.radius=5;this.s.add(k);
    const fl=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.2}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;this.s.add(fl);
    const m=(c,r=.62)=>new T.MeshStandardMaterial({color:c,roughness:r});this.M={body:m(0x1c1c1f),on:m(0xffffff,.55),kit:m(0x8d8d92,.4),box:m(0x5b4d14,.9),plate:m(0x1f4fe0,.5),dark:m(0x050505,.5),bad:m(0xe0262b,.5)};if(o.box)this.M.box.color.set(o.box);
    this.g=new T.Group;this.s.add(this.g);this.p=new T.Group;this.s.add(this.p);this.parts={};this.az=(o.az??35)*D;this.el=.14;this.mid=o.mid??.85;this.dist=o.dist??5;
    const mesh=(n,geo)=>{const x=new T.Mesh(geo,this.M.body);x.castShadow=true;this.g.add(x);this.parts[n]=x;return x},ball=r=>new T.SphereGeometry(r,24,16);
    for(const S of'RL'){for(const[n,,,a,b]of SEG){mesh(n+S,new T.CylinderGeometry(b,a,1,20));mesh(n+S+'0',ball(a));mesh(n+S+'1',ball(b))}mesh('sho'+S,ball(.068));mesh('hand'+S,ball(.042))}
    mesh('head',ball(.1));mesh('neckm',new T.CylinderGeometry(.045,.055,1,16));mesh('chest',ball(1));mesh('abs',ball(1));mesh('pelvis',ball(1));
    let d;canvas.addEventListener('pointerdown',e=>{d=e.clientX;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(d!==undefined){this.az-=(e.clientX-d)*.01;d=e.clientX}});for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,()=>d=undefined)}
  rod(x,a,b){const d=b.clone().sub(a),n=d.length()||1e-4;x.position.copy(a).addScaledVector(d,.5);x.scale.set(1,n,1);x.quaternion.setFromUnitVectors(v(0,1,0),d.divideScalar(n))}
  pose(j){const P=this.parts;for(const S of'RL'){for(const[n,a,b]of SEG){this.rod(P[n+S],j[a+S],j[b+S]);P[n+S+'0'].position.copy(j[a+S]);P[n+S+'1'].position.copy(j[b+S])}P['sho'+S].position.copy(j['sh'+S]);const f=j['wr'+S].clone().sub(j['el'+S]).normalize();P['hand'+S].position.copy(j['wr'+S]).addScaledVector(f,.05)}
    const up=j.neck.clone().sub(j.pel).normalize(),side=j.shR.clone().sub(j.shL).normalize(),fw=new T.Vector3().crossVectors(up,side).normalize();side.crossVectors(fw,up).normalize();const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(fw,up,side)),len=j.neck.distanceTo(j.pel);
    for(const[n,k,x,y,z,o]of[['chest',.76,.115,.19,.18,.01],['abs',.42,.095,.18,.135,0],['pelvis',.04,.115,.13,.155,-.01]]){P[n].position.copy(j.pel).addScaledVector(up,len*k).addScaledVector(fw,o);P[n].scale.set(x,y,z);P[n].quaternion.copy(q)}
    P.head.position.copy(j.head);P.head.scale.set(1,1.22,.9);P.head.quaternion.setFromUnitVectors(v(0,1,0),j.head.clone().sub(j.neck).normalize());this.rod(P.neckm,j.neck,j.head)}
  light(list,mat='on'){for(const n in this.parts){const base=n.replace(/[RL]?[01]?$/,'');this.parts[n].material=list.includes(n)||list.includes(base)||(list.includes('back')&&n==='chest')?this.M[mat]:this.M.body}}
  lift(id){const P=POSES[id],M=this.M;this.p.clear();this.P=P;this.id=id;this.az=P.az*D;this.light(P.mus);const add=(geo,mat)=>{const x=new T.Mesh(geo,mat);x.castShadow=true;x.receiveShadow=true;this.p.add(x);return x};
    for(const[x,y,z,w,h,d,rot]of P.box||[]){const b=add(new T.BoxGeometry(w,h,d),M.box);b.position.set(x,y,z);if(rot)b.rotation.z=rot*D}
    const cyl=(r,l,m)=>{const x=add(new T.CylinderGeometry(r,r,l,28),m);x.rotation.x=Math.PI/2;return x};
    const bar=(l,pl)=>{const g=new T.Group;this.p.add(g);const put=(x,z)=>{x.position.z=z;g.add(x)};put(cyl(.014,l,M.kit),0);if(pl)for(const s of[-1,1]){put(cyl(pl,.045,M.plate),s*l*.41);put(cyl(.04,.05,M.kit),s*l*.375)}return g};
    const db=()=>{const g=new T.Group;this.p.add(g);const put=(x,z)=>{x.position.z=z;g.add(x)};put(cyl(.015,.16,M.kit),0);for(const s of[-1,1])put(cyl(.062,.08,M.plate),s*.1);return g};
    const hand=(j,S)=>j['wr'+S].clone().addScaledVector(j['wr'+S].clone().sub(j['el'+S]).normalize(),.06),mean=j=>hand(j,'R').add(hand(j,'L')).multiplyScalar(.5),rod=(r=.006)=>add(new T.CylinderGeometry(r,r,1,8),M.dark);const k=P.prop;this.up=()=>{};
    if(k==='bar'){const b=bar(1.9,P.big?.225:.17);this.up=j=>{b.position.copy(mean(j))}}
    if(k==='latbar'){const b=bar(1),c=rod();this.up=j=>{const m=mean(j);b.position.copy(m);this.rod(c,m,v(.08,2.15))}}
    if(k==='dbs'||k==='dbz'||k==='db1'){const n=(k==='db1'?['R']:['R','L']).map(S=>[S,db()]);if(k!=='dbz')n.forEach(x=>x[1].rotation.y=Math.PI/2);this.up=j=>n.forEach(([S,x])=>x.position.copy(hand(j,S)))}
    if(k==='goblet'){const x=db();x.rotation.x=Math.PI/2;this.up=j=>x.position.copy(mean(j))}
    if(k==='cable'||k==='rope'){const c=rod(),r=k==='rope'?[rod(.012),rod(.012)]:[],h=k==='cable'?bar(.2):null,a=v(...P.anchor);this.up=j=>{const m=mean(j);if(h){h.position.copy(m);this.rod(c,m,a)}else{const n=m.clone().add(v(.12,0));this.rod(c,n,a);this.rod(r[0],n,hand(j,'R'));this.rod(r[1],n,hand(j,'L'))}}}
    if(k==='roller'){const x=cyl(.05,.42,M.kit);this.up=j=>{x.position.copy(j.anR).add(j.anL).multiplyScalar(.5);const d=j.anR.clone().sub(j.knR).normalize();x.position.addScaledVector(v(d.y,-d.x),.09)}}
    if(k==='sled'){const x=add(new T.BoxGeometry(.06,.6,.62),M.kit);x.rotation.z=45*D;this.up=j=>x.position.copy(j.anR).add(j.anL).multiplyScalar(.5).add(v(.0,.12))}
    if(k==='levers'){const h=['R','L'].map(S=>[S,rod(.016),rod(.016)]);this.up=j=>h.forEach(([S,a,b])=>{const p=hand(j,S);this.rod(a,p.clone().add(v(0,-.07)),p.clone().add(v(0,.07)));this.rod(b,p.clone().add(v(0,.07)),v(-.25,1.35,p.z*1.2))})}
    /* frame the whole movement */
    let lo=v(9,9,9),hi=v(-9,-9,-9);for(const s of[0,.5,1]){const j=solve(id,s);for(const n in j){lo.min(j[n]);hi.max(j[n])}}lo.y=0;if(k==='bar'||k==='latbar')hi.y+=.12;this.look=v((lo.x+hi.x)/2,(lo.y+hi.y)/2+.02,(lo.z+hi.z)/2);this.box=[hi.x-lo.x+.35,hi.y+.28,hi.z-lo.z+.3];this.dist=0;this.at(0)}
  at(s){const j=solve(this.id,s);this.pose(j);this.up(j);return j}
  /* phase within a rep, slower on the lowering half */
  phase(t){const P=this.P;if(P.hold)return 0;if(P.walk)return(1-Math.cos(t/550*Math.PI))/2;const e=x=>x*x*(3-2*x),go=P.up?1050:1900,back=P.up?1900:1050,h=450,T_=go+back+2*h;t%=T_;return t<h?0:t<h+go?e((t-h)/go):t<2*h+go?1:1-e((t-2*h-go)/back)}
  draw(){const w=this.c.clientWidth||300,h=this.c.clientHeight||300;if(w!==this.w||h!==this.h){this.w=w;this.h=h;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
    let d=this.dist;const L=this.look||v(0,this.mid);if(!d){const c=Math.abs(Math.cos(this.az)),s=Math.abs(Math.sin(this.az)),W=this.box[0]*c+this.box[2]*s,f=Math.tan(13*D);d=Math.max(this.box[1]/2/f,W/2/f/this.cam.aspect)+.5}
    this.cam.position.set(L.x+Math.sin(this.az)*Math.cos(this.el)*d,L.y+Math.sin(this.el)*d,L.z+Math.cos(this.az)*Math.cos(this.el)*d);this.cam.lookAt(L);this.r.render(this.s,this.cam)}
  play(){const t0=performance.now(),still=matchMedia('(prefers-reduced-motion:reduce)').matches;const f=()=>{if(!this.c.isConnected||this.off)return this.stop();if(this.speed!==0)this.at(this.phase((performance.now()-t0)*(this.speed||1)));this.draw();this.raf=requestAnimationFrame(f)};if(still){this.speed=0;this.at(1)}f()}
  stop(){cancelAnimationFrame(this.raf);this.off=1;this.r.dispose();this.r.forceContextLoss?.()}
}
