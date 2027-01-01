import{a as ne}from"./chunk-6PGHWZTD.js";import{$ as j,B as U,D as A,Da as le,F as D,K as q,N as G,O,fa as H,g as I,ha as V,ka as re,ma as ae,pa as ce,q as P,r as b,v as B,z as oe}from"./chunk-QRZUUETQ.js";import"./chunk-SAEDF3GA.js";import{b as ie}from"./chunk-5VUN5SGC.js";function se(){return new H({uniforms:{uSkins:ae.uSkins},vertexShader:`
attribute vec3 tint, skin; attribute vec2 finish;
varying vec3 vTint, vSkin, vN, vView; varying vec2 vFinish; varying float vUp;
void main() {
vec4 eye = modelViewMatrix * vec4(position, 1.0);
vTint = tint; vSkin = skin; vFinish = finish; vUp = position.y;
vN = normalize(normalMatrix * normal); vView = -eye.xyz;
gl_Position = projectionMatrix * eye;
}`,fragmentShader:`
precision highp sampler2DArray;
uniform sampler2DArray uSkins;
varying vec3 vTint, vSkin, vN, vView; varying vec2 vFinish; varying float vUp;
float bayer(vec2 p) {
ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
return (float(m[k]) + 0.5) / 16.0 - 0.5;
}
void main() {
vec3 n = normalize(vN), view = normalize(vView);
vec3 albedo = vTint * texture(uSkins, vSkin).rgb * 2.0;
float key = max(dot(n, normalize(vec3(-0.55, 0.75, 0.6))), 0.0), back = max(dot(n, normalize(vec3(0.8, 0.25, -0.5))), 0.0);
vec3 light = vec3(0.20, 0.23, 0.23) + vec3(0.10, 0.16, 0.11) * (0.5 - 0.5 * n.y) + vec3(1.75, 1.45, 1.05) * key + vec3(0.35, 0.5, 0.55) * back;
light *= 0.7 + 0.3 * smoothstep(0.0, 0.3, vUp);
vec3 c = albedo * light;
if (vFinish.x > 0.5) c += vec3(1.0, 0.9, 0.7) * (vFinish.x - 0.4) * pow(max(dot(n, normalize(view + normalize(vec3(-0.55, 0.75, 0.6)))), 0.0), 24.0) * 0.6;
c += vTint * vFinish.y;
c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
gl_FragColor = vec4(floor((c + bayer(gl_FragCoord.xy) / 32.0) * 32.0 + 0.5) / 32.0, 1.0);
}`})}var _=.5;function ue(u,o){let r=se(),l=new Map,t=new U,a=new V(28,1,.1,20),n=new oe;a.position.set(0,1.1,2.9),a.lookAt(0,.45,0),t.add(n);let s=_,f=_,i=null,v={canvas:u,scene:t,camera:a,block:3,resize(e,d){a.fov=2*P.radToDeg(Math.atan(Math.max(.64,.66/(e/d))/2.97))},update(e){return s+=(f-s)*(1-Math.exp(-(i?18:3.2)*e)),n.rotation.y=s,Math.abs(f-s)>.002||!!i},show(e){l.has(e)||l.set(e,le(e,r));let d=l.get(e);d.geometry.boundingBox||d.geometry.computeBoundingBox(),d.position.y=.45-(d.geometry.boundingBox.max.y+d.geometry.boundingBox.min.y)/2,n.clear().add(d),f=_,s=o.matches?_:_-Math.PI*2,u.classList.add("is-live")}};u.addEventListener("pointerdown",e=>{i={x:e.clientX,from:f},u.setPointerCapture(e.pointerId),v.onWake?.()}),u.addEventListener("pointermove",e=>{i&&(f=i.from+(e.clientX-i.x)*.012,v.onWake?.())});for(let e of["pointerup","pointercancel"])u.addEventListener(e,()=>{i=null});return v}var he={tape:"#d6c189","sheet-paper":"#eceae2"},Te=window.location.protocol==="file:";function ve(u){let o=document.createElement("canvas"),r=window.innerWidth,l=window.innerHeight,t=u.getBoundingClientRect().width/u.offsetWidth;o.width=Math.round(r/2),o.height=Math.round(l/2);let a=o.getContext("2d");a.scale(o.width/r,o.height/l);let n=v=>v.width&&v.bottom>0&&v.top<l&&v.right>0&&v.left<r;function s(v,e){let d=ne.get(e.getPropertyValue("--wall").trim());if(a.fillStyle=e.backgroundColor,a.fillRect(v.left,v.top,v.width,v.height),!d)return;let m=a.createPattern(d,"repeat"),c=(parseFloat(e.backgroundSize)||d.width)/d.width*t;m.setTransform(new DOMMatrix([c,0,0,c,v.left,v.top])),a.fillStyle=m,a.fillRect(v.left,v.top,v.width,v.height)}let f=[...u.querySelectorAll(".band")],i=f.at(-1);s({left:0,top:0,width:r,height:l},getComputedStyle(i));for(let v of f){let e=v.getBoundingClientRect();if(!n(e))continue;s(e,getComputedStyle(v));for(let c of v.querySelectorAll("*")){let h=c.getBoundingClientRect();if(!n(h))continue;if(c.tagName==="IMG"){!Te&&c.complete&&c.naturalWidth&&a.drawImage(c,h.left,h.top,h.width,h.height);continue}let p=getComputedStyle(c),E=he[[...c.classList].find(S=>he[S])]??p.backgroundColor;/, 0\)$|transparent/.test(E)||(a.fillStyle=E,a.fillRect(h.left,h.top,h.width,h.height))}let d=document.createTreeWalker(v,NodeFilter.SHOW_TEXT),m=document.createRange();for(;d.nextNode();){let c=d.currentNode,h=getComputedStyle(c.parentElement);for(let p of c.data.matchAll(/\S+/g)){m.setStart(c,p.index),m.setEnd(c,p.index+p[0].length);let E=m.getBoundingClientRect();n(E)&&(a.font=`${h.fontWeight} ${parseFloat(h.fontSize)*t}px ${h.fontFamily}`,a.fillStyle=h.color,a.textBaseline="middle",a.fillText(p[0],E.left,E.top+E.height/2))}}}return o}var $=`
uniform vec2 uHeart, uCells; uniform float uAspect;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float leave(vec2 uv) {
vec2 c = (floor(uv * uCells) + 0.5) / uCells, wide = vec2(uAspect, 1.0);
return length((c - uHeart) * wide) / length(max(uHeart, 1.0 - uHeart) * wide) * 0.8 + noise(c * wide * 7.0) * 0.34 + hash(c * uCells) * 0.06;
}`;function Y(u,o,r){let l=Math.sqrt(o*r/u);for(;Math.ceil(o/l)*Math.ceil(r/l)>u;)l*=1.004;return{cols:Math.ceil(o/l),rows:Math.ceil(r/l)}}function L(u,{cols:o,rows:r}){let l=document.createElement("canvas");l.width=o,l.height=r;let t=l.getContext("2d",{willReadFrequently:!0});t.imageSmoothingQuality="high",t.drawImage(u,0,0,o,r);let{data:a}=t.getImageData(0,0,o,r),n=o*r,s=new Float32Array(n*2),f=new Uint8Array(n*3);for(let i=0;i<n;i++)s[i*2]=(i%o+.5)/o,s[i*2+1]=(Math.floor(i/o)+.5)/r,f.set(a.subarray(i*4,i*4+3),i*3);return{count:n,at:s,tone:f}}function de({count:u,at:o,tone:r}){let l=Array.from({length:u},(n,s)=>s),t=n=>r[n*3]*.3+r[n*3+1]*.59+r[n*3+2]*.11,a=(n,s)=>Array.from({length:s},(f,i)=>n.slice(Math.floor(i*n.length/s),Math.floor((i+1)*n.length/s)));return a(l.sort((n,s)=>o[n*2]-o[s*2]),24).flatMap(n=>a(n.sort((s,f)=>o[s*2+1]-o[f*2+1]),14).flatMap(s=>s.sort((f,i)=>t(f)-t(i))))}function K(u,o){let r=de(u),l=de(o),t=new Uint32Array(o.count);return l.forEach((a,n)=>{t[a]=r[Math.floor(n*r.length/l.length)]}),t}async function fe(u){let o=await Promise.all(u.map(async n=>{let s=await fetch(n);if(!s.ok)throw new Error(`No se encontr\xF3 ${n}`);return Se(new Uint8Array(await s.arrayBuffer()))})),r=o.reduce((n,s)=>n+s.count,0),l=new Int16Array(r*3),t=new Uint8Array(r*3),a=0;for(let n of o)l.set(n.positions,a*3),t.set(n.colors,a*3),a+=n.count;return{count:r,positions:l,colors:t}}function Se(u){let o=u.length/9,r=new Int16Array(o*3),l=new Uint8Array(o*3);for(let t=0;t<3;t++){let a=t*2*o,n=(6+t)*o;for(let s=0,f=0,i=0;s<o;s++){let v=u[a+s]|u[a+o+s]<<8;f+=v>>>1^-(v&1),i=i+u[n+s]&255,r[s*3+t]=f*8,l[s*3+t]=i}}return{count:o,positions:r,colors:l}}var be=`
${$}
attribute vec3 tone, sceneTone; attribute vec4 chance; attribute vec2 sceneAt;
uniform float uBuild, uSize, uPush, uTime, uScene, uUnit, uCellSize; uniform vec2 uPointer, uWind; uniform vec4 uField, uFrame; 
varying vec3 vTone;
void main() {
vec3 home = (modelMatrix * vec4(position * 2.0, 1.0)).xyz;
float t = uTime * 0.5, wait, flight;
vec3 origin;
if (uScene > 0.5) { 
wait = leave(sceneAt); flight = 1.25 + chance.w * 0.35;
origin = vec3(sceneAt * uFrame.xy - uFrame.zw, -1.2);
origin.xy *= vec2(1.0, -1.0) * uUnit * ${(6.1/4.9).toFixed(4)};
} else { 
wait = chance.w * 1.1 + (position.y + 0.5) * 0.5; flight = 1.5;
origin = vec3(uField.xy + (chance.xy * 2.0 - 1.0) * uField.zw * 1.25, (chance.z - 0.5) * 2.2);
origin.xy += vec2(sin(t + chance.z * 40.0 + origin.y * 2.0), cos(t * 0.9 + chance.w * 40.0 + origin.x * 2.0)) * 0.14;
}
float k = clamp((uBuild - wait) / flight, 0.0, 1.0);
k = k * k * (3.0 - 2.0 * k);
float air = sin(k * 3.14159);
vec3 world = mix(origin, home, k);
vec2 path = home.xy - origin.xy;
if (uScene > 0.5) { 
world.xy += (vec2(-path.y, path.x) * 0.28 + vec2(sin(origin.y * 3.0 + uBuild * 2.0), cos(origin.x * 3.0 + uBuild * 1.7)) * 0.16) * air * (0.6 + chance.z * 0.6);
} else world.xy += vec2(-path.y, path.x) * air * (chance.z - 0.5) * 0.8;
float trip = sin(fract(uTime * (0.025 + chance.x * 0.035) + chance.y) * 3.14159);
trip *= trip * step(0.9, chance.w) * k;
world.xy += normalize(home.xy + (chance.xz - 0.5) * 1.3 + 0.001) * trip * (0.2 + chance.z * chance.z * 1.7);
world.xy += vec2(sin(t * 1.3 + chance.y * 30.0), cos(t * 1.1 + chance.x * 30.0)) * 0.12 * trip;
vec2 away = world.xy - uPointer; float d = length(away), f = uPush * k * 0.5 * exp(-d * d * 42.0);
world.xy += (away / max(d, 0.02) * 0.2 + (chance.xy - 0.5) * 0.22) * f;
world.xy += uWind * uPush * k * exp(-d * d * 7.0) * chance.z * chance.z;
world.z += f * (0.15 + chance.z * 0.55);
vec4 eye = viewMatrix * vec4(world, 1.0);
gl_Position = projectionMatrix * eye;
float own = uSize * (0.8 + min(chance.w, 0.9) * 0.5) * (1.0 - trip * 0.4) / -eye.z;
float size = uScene > 0.5 ? mix(uCellSize, own, smoothstep(0.0, 0.7, k)) : own * mix(0.45, 1.0, k);
gl_PointSize = max(1.0, floor(size + 0.5)) * (uScene > 0.5 ? step(wait, uBuild) : step(chance.w * 0.35, uBuild));
vTone = uScene > 0.5 ? mix(sceneTone, tone, smoothstep(0.3, 0.95, k)) : tone;
}`,Ae=`
varying vec3 vTone;
float bayer(vec2 p) {
ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
return (float(m[k]) + 0.5) / 16.0 - 0.5;
}
void main() { gl_FragColor = vec4(floor((vTone + bayer(gl_FragCoord.xy) / 32.0) * 32.0 + 0.5) / 32.0, 1.0); }`,Re=`
${$}
uniform sampler2D uShot; uniform float uBuild; uniform vec2 uCover;
varying vec2 vAt;
void main() {
vec2 at = vAt * uCover;
if (at.x > 1.0 || at.y > 1.0 || uBuild >= leave(at)) discard;
gl_FragColor = vec4(texture(uShot, vec2(at.x, 1.0 - at.y)).rgb, 1.0);
}`;function me({canvas:u,spot:o},r,l){let{count:t}=r,a=1,n=new D,s=new Float32Array(t*4).map(()=>Math.random());n.setAttribute("position",new A(r.positions.subarray(0,t*3),3,!0)),n.setAttribute("tone",new A(r.colors.subarray(0,t*3),3,!0)),n.setAttribute("chance",new A(s,4)),n.setAttribute("sceneAt",new A(new Float32Array(t*2),2)),n.setAttribute("sceneTone",new A(new Uint8Array(t*3),3,!0));let i={...{uScene:{value:0},uUnit:{value:1},uCellSize:{value:3},uFrame:{value:new B},uCover:{value:new b(1,1)},uShot:{value:null},uHeart:{value:new b(.5,.5)},uCells:{value:new b(1,1)},uAspect:{value:1}},uBuild:{value:0},uSize:{value:6},uPush:{value:0},uTime:{value:0},uPointer:{value:new b(9,9)},uWind:{value:new b},uField:{value:new B(0,0,1,1)}},v=new G(n,new H({vertexShader:be,fragmentShader:Ae,uniforms:i}));v.frustumCulled=!1;let e=new q(new j(2,2),new H({uniforms:i,fragmentShader:Re,depthTest:!1,depthWrite:!1,vertexShader:"varying vec2 vAt; void main() { vAt = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }"}));e.frustumCulled=e.visible=!1,e.renderOrder=-1;let d=new U().add(e,v),m=new V(26,1,.1,20),c={x:0,y:0,scale:1};m.position.z=4.9;let{uBuild:h,uPush:p,uPointer:E,uWind:S,uTime:F}=i,y={x:0,y:0,push:0,yaw:0,pitch:0},W={canvas:u,scene:d,camera:m,block:2,resize(g,T){let w=u.getBoundingClientRect(),x=o.getBoundingClientRect(),M=w.height/T;c.scale=2*Math.max(1.04,.98/(x.width/x.height))/x.height,c.x=x.left-w.left+x.width/2,c.y=x.top-w.top+x.height/2;let{x:k,y:C,scale:z}=c;m.fov=2*P.radToDeg(Math.atan(w.height*z/2/m.position.z)),m.setViewOffset(w.width,w.height,w.width/2-k,w.height/2-C,w.width,w.height),i.uField.value.set((w.width/2-k)*z,(C-w.height/2)*z,w.width*z/2,w.height*z/2),i.uSize.value=x.height/M/148*m.position.z*Math.sqrt(24e3/t)*Math.min(1,x.width/x.height/.9)},restart(){h.value=l.matches?9:0,i.uScene.value=0,e.visible=!1},startFrom(g){let T=u.getBoundingClientRect(),w=window.innerWidth,x=window.innerHeight,M=Y(t,w,x),k=L(g,M);this.resize(Math.round(T.width/2),Math.round(T.height/2));let C={count:t,at:new Float32Array(t*2),tone:r.colors};for(let R=0;R<t;R++)C.at[R*2]=r.positions[R*3],C.at[R*2+1]=-r.positions[R*3+1];let z=K(k,C),{sceneAt:ee,sceneTone:te}=n.attributes;for(let R=0;R<t;R++)for(let[xe,Ee,J]of[[ee.array,k.at,2],[te.array,k.tone,3]])for(let N=0;N<J;N++)xe[R*J+N]=Ee[z[R]*J+N];ee.needsUpdate=te.needsUpdate=!0,i.uShot.value?.dispose();let Q=i.uShot.value=new O(g);Q.minFilter=Q.magFilter=I,Q.generateMipmaps=!1,i.uScene.value=1,i.uUnit.value=c.scale,i.uCellSize.value=Math.ceil(w/M.cols/2)+.01,i.uFrame.value.set(w,x,c.x,c.y),i.uCover.value.set(T.width/w,T.height/x),i.uHeart.value.set(c.x/w,c.y/x),i.uCells.value.set(M.cols,M.rows),i.uAspect.value=w/x,h.value=0,y.push=p.value=0,y.yaw=y.pitch=0,v.rotation.set(0,0,0),e.visible=!0},timing:{clear:1.25/1.15,whole:2.9/1.15},get slow(){return a<=0},update(g){let T=1-Math.exp(-7*g);return h.value=Math.min(9,h.value+g*1.15),e.visible&&h.value>1.3&&(e.visible=!1,i.uShot.value.dispose(),i.uShot.value=null),l.matches||(F.value+=g),S.value.set(y.x-E.value.x,y.y-E.value.y).clampLength(0,.5),E.value.addScaledVector(S.value,Math.min(1,T*1.6)),p.value+=(y.push-p.value)*T,v.rotation.y+=(y.yaw-v.rotation.y)*T*.5,v.rotation.x+=(y.pitch-v.rotation.x)*T*.5,a=h.value<3.4||p.value>.02||S.value.length()>.01||Math.abs(y.yaw-v.rotation.y)+Math.abs(y.pitch-v.rotation.x)>.004?.3:a-g,!l.matches}};if(W.restart(),!l.matches){window.addEventListener("pointermove",g=>{let T=u.getBoundingClientRect(),w=(g.clientX-T.left-c.x)*c.scale,x=(c.y-g.clientY+T.top)*c.scale,M=g.clientY<T.bottom;y.push===0&&E.value.set(w,x),Object.assign(y,{x:w,y:x,push:M?1:0,yaw:P.clamp(w,-2,1.4)*.22,pitch:P.clamp(-x,-1,1)*.1})},{passive:!0});for(let g of["pointerup","pointercancel"])window.addEventListener(g,T=>{T.pointerType==="touch"&&(y.push=0)});document.documentElement.addEventListener("pointerleave",()=>{y.push=0})}return W}function pe({canvas:u,spot:o},{count:r,positions:l,colors:t}){let a=u.getBoundingClientRect(),n=o.getBoundingClientRect(),s=u.getContext("2d");u.width=Math.round(a.width/2),u.height=Math.round(a.height/2);let f=n.width/2,i=n.height/2,v=(n.left-a.left+f)/2,e=(n.top-a.top+i)/2,d=Math.min(i/2.08,f/1.96)/16384,m=Math.max(1,Math.round(i/130)),c=Uint32Array.from({length:r},(h,p)=>p).sort((h,p)=>l[h*3+2]-l[p*3+2]);for(let h of c)s.fillStyle=`rgb(${t[h*3]},${t[h*3+1]},${t[h*3+2]})`,s.fillRect(Math.round(v+l[h*3]*d),Math.round(e-l[h*3+1]*d),m,m)}var Z=.95,ge=1.25+Z+.1;function we(u,o,r){let l=window.innerWidth,t=window.innerHeight,a=Y(Math.min(36e3,l*t/20),l,t),n=L(u,a),s=L(o,a),f=K(n,s),{count:i}=s,v=new Float32Array(i*2),e=new Uint8Array(i*3);for(let g=0;g<i;g++)v.set(n.at.subarray(f[g]*2,f[g]*2+2),g*2),e.set(n.tone.subarray(f[g]*3,f[g]*3+3),g*3);let d=r?new B(r.left/l,r.top/t,(r.left+r.width)/l,(r.top+r.height)/t):new B(2,2,2,2),m=new O(o);m.minFilter=m.magFilter=I,m.generateMipmaps=!1;let c={uT:{value:0},uAfter:{value:m},uStill:{value:d},uSize:{value:3},uAspect:{value:l/t},uCells:{value:new b(a.cols,a.rows)},uHeart:{value:r?new b((d.x+d.z)/2,(d.y+d.w)/2):new b(.5,.5)}},h=`${$}
 uniform float uT; uniform vec4 uStill;
 bool isStill(vec2 uv) { return uv.x > uStill.x && uv.y > uStill.y && uv.x < uStill.z && uv.y < uStill.w; }`,p={uniforms:c,transparent:!0,depthTest:!1,depthWrite:!1},E=new q(new j(2,2),new H({...p,vertexShader:"varying vec2 vAt; void main() { vAt = vec2(uv.x, 1.0 - uv.y); gl_Position = vec4(position.xy, 0.0, 1.0); }",fragmentShader:`${h} uniform sampler2D uAfter; varying vec2 vAt;
      void main() {
        vec3 next = texture(uAfter, vec2(vAt.x, 1.0 - vAt.y)).rgb;
        if (isStill(vAt)) { gl_FragColor = vec4(next, smoothstep(0.0, 0.9, uT)); return; } // la puerta solo cambia de luz
        float t = (uT - leave(vAt)) / ${Z};
        if (t < 0.0) discard;
        gl_FragColor = vec4(next * mix(0.55, 1.0, smoothstep(0.3, 1.0, t)), 1.0);
      }`})),S=new D;S.setAttribute("position",new A(new Float32Array(i*3),3)),S.setAttribute("start",new A(v,2)),S.setAttribute("goal",new A(s.at,2)),S.setAttribute("tone",new A(e,3,!0)),S.setAttribute("nextTone",new A(s.tone,3,!0));let F=new G(S,new H({...p,vertexShader:`${h} uniform float uSize; attribute vec2 start, goal; attribute vec3 tone, nextTone; varying vec3 vTone;
      void main() {
        float t = clamp((uT - leave(start)) / ${Z}, 0.0, 1.0), k = t * t * (3.0 - 2.0 * t), air = sin(k * 3.14159), own = hash(start * 91.0);
        // Una misma corriente los lleva a todos: los vecinos viajan juntos
        vec2 flow = vec2(sin(start.y * 9.0 + uT * 2.2) + sin(start.x * 5.0 - uT), cos(start.x * 8.0 * uAspect + uT * 1.8) - 0.5) * 0.045;
        vec2 away = normalize((start - uHeart) * vec2(uAspect, 1.0) + 0.0001) * 0.07;
        vec2 p = mix(start, goal, k) + (flow + away) * air * (0.35 + own * 1.1) / vec2(uAspect, 1.0);
        bool quiet = isStill(start) || isStill(goal) || t <= 0.0 || t >= 1.0;
        gl_Position = quiet ? vec4(3.0, 3.0, 0.0, 1.0) : vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
        gl_PointSize = ceil(uSize * (1.0 - air * 0.35 * own) + air * own * 1.5);
        vTone = mix(tone, nextTone, smoothstep(0.25, 0.9, k));
      }`,fragmentShader:"varying vec3 vTone; void main() { gl_FragColor = vec4(vTone, 1.0); }"}));E.frustumCulled=F.frustumCulled=!1,F.renderOrder=1;let y=ie("canvas",{class:"recompose","aria-hidden":"true"});y.style.width=`${l}px`,y.style.height=`${t}px`,document.body.append(y);let W;return{canvas:y,scene:new U().add(E,F),camera:new V,block:2,done:new Promise(g=>{W=g}),resize(g){c.uSize.value=Math.ceil(g/a.cols)+.01},update(g){return c.uT.value+=g*1.45,c.uT.value>=ge&&W(),c.uT.value<ge},dispose(){y.remove(),S.dispose(),E.geometry.dispose(),E.material.dispose(),F.material.dispose(),m.dispose()}}}function ye(){let u=new re({alpha:!0,antialias:!1,powerPreference:"low-power"});u.debug.checkShaderErrors=!1,u.setPixelRatio(1);let o=new Map,r=!1,l=!1,t=0;function a(e){let{canvas:d,camera:m,block:c}=e,h=Math.max(1,Math.round(d.clientWidth/c)),p=Math.max(1,Math.round(d.clientHeight/c));d.width===h&&d.height===p||(d.width=h,d.height=p,m.aspect=h/p,e.resize?.(h,p),m.updateProjectionMatrix())}function n(e,d){a(e);let{width:m,height:c}=e.canvas,h=u.getSize(new b);(h.x<m||h.y<c)&&u.setSize(Math.max(h.x,m),Math.max(h.y,c),!1),u.setViewport(0,0,m,c),u.setScissor(0,0,m,c),u.setScissorTest(!0),u.clear(),u.render(e.scene,e.camera),d.clearRect(0,0,m,c),d.drawImage(u.domElement,0,u.domElement.height-c,m,c,0,0,m,c)}function s(e){let d=27;for(let[h,p]of o)p.visible&&p.moving&&!h.slow&&(d=11);if(e-t<d){requestAnimationFrame(s);return}let m=Math.min((e-t)/1e3,.05);t=e;let c=!1;for(let[h,p]of o)!p.visible||!p.moving||(p.moving=h.update(m),n(h,p.ctx),c||=p.moving);l=r&&c,l&&requestAnimationFrame(s)}function f(e=null){for(let[d,m]of o)(!e||d===e)&&(m.moving=!0);l||!r||(l=!0,t=performance.now()-16,requestAnimationFrame(s))}let i=new IntersectionObserver(e=>{for(let{target:d,isIntersecting:m}of e)for(let[c,h]of o)c.canvas===d&&(h.visible=m,m&&f(c))},{rootMargin:"-1px"}),v=new ResizeObserver(()=>f());return{wake:f,add(e){o.set(e,{visible:!1,moving:!0,ctx:e.canvas.getContext("2d")}),e.onWake=()=>f(e),i.observe(e.canvas),v.observe(e.canvas)},show(e){let d=o.get(e);d.visible=!0,e.update(0),n(e,d.ctx),f(e)},remove(e){o.delete(e),i.unobserve(e.canvas),v.unobserve(e.canvas)},setActive(e){e&&!r&&o.forEach((d,m)=>m.restart?.()),r=e,e&&f()}}}async function je({portrait:u,inventory:o}){let r=await fe(window.innerWidth<760?["dist/portrait-1.bin"]:["dist/portrait-1.bin","dist/portrait-2.bin"]),l=window.matchMedia("(prefers-reduced-motion: reduce)"),t;try{t=ye()}catch(f){throw pe(u,r),f}ce();let a=me(u,r,l);t.add(a);let n=ue(o.canvas,l);t.add(n),o.onSelect(f=>{n.show(f),t.wake()});let s=f=>new Promise(i=>setTimeout(i,f*1e3));return{setActive:t.setActive,async arriveFrom(f){t.setActive(!0),a.startFrom(f),t.show(a);let i=s(a.timing.whole);return await s(a.timing.clear),{whole:i}},async leaveTo(f,i,v){let e=we(ve(i),f,v);return t.setActive(!0),t.add(e),t.show(e),await e.done,()=>{t.remove(e),e.dispose()}}}}export{je as createLandingScene};
