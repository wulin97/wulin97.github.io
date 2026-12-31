{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const A5=['mse','huber','cat_huber','mean_ce','c51'],N={mse:'MSE',huber:'Huber',cat_huber:'Cat-Huber',cat_brier:'Brier',mean_ce:'MeanCE',c51:'C51'}, col=m=>`var(--${m})`;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches, mean=a=>a.reduce((x,y)=>x+y,0)/a.length;

/* ---------- videos: play only while visible ---------- */
const seen=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting&&!still)v.play().catch(()=>{});else v.pause()}),{threshold:.2});
const vid=(src,label)=>`<video src="${src}" muted loop playsinline preload="metadata" aria-label="${label}"${still?' controls':''}></video>`;
const watch=root=>root.querySelectorAll('video').forEach(v=>seen.observe(v));

/* ---------- charts: every chart is a function of its width ---------- */
const charts=[], ro=new ResizeObserver(es=>es.forEach(e=>{const c=charts.find(c=>c.el===e.target);if(c&&Math.abs(c.w-e.contentRect.width)>1)c.draw()}));
function chart(el,fn){const c={el,w:0,draw(){c.w=el.clientWidth||300;const [h,s]=fn(c.w);el.setAttribute('height',h);el.setAttribute('viewBox',`0 0 ${c.w} ${h}`);el.innerHTML=s}};charts.push(c);c.draw();ro.observe(el);return c}
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'start'}" ${o.c?`class="${o.c}"`:''} style="${o.s||''}">${s}</text>`;
const L=(x1,y1,x2,y2,o={})=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.k||'#d7dde2'}" stroke-width="${o.w||1}" ${o.d?`stroke-dasharray="${o.d}"`:''}/>`;
const P=(pts,k,w=2.5,o=1)=>`<polyline fill="none" stroke="${k}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round" points="${pts.map(p=>p.map(v=>v.toFixed(1)).join()).join(' ')}"/>`;
const C=(x,y,k,r=3.5,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${k}" fill-opacity="${o}"/>`;
const R=(x,y,w,h,k,o=1,x2='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${k}" fill-opacity="${o}" ${x2}/>`;
function seg(el,items,cur,on){el.innerHTML=items.map(([k,t,c])=>`<button data-k="${k}" aria-pressed="${k===cur}" ${c?`style="--c:${c}"`:''}>${t}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.k)}}
const key=(el,ms)=>el.innerHTML=ms.map(m=>`<span style="--c:${col(m)}">${N[m]}</span>`).join('');
/* line chart with axes; series: [{pts,k,w,o}] */
function lines(w,h,xr,yr,xt,yt,series,o={}){const l=o.l??38,b=36,t=o.ytop?18:10,r=o.r??12,X=v=>l+(v-xr[0])/(xr[1]-xr[0])*(w-l-r),Y=v=>h-b-(v-yr[0])/(yr[1]-yr[0])*(h-b-t);let s='';
  yt.forEach(v=>s+=L(l,Y(v),w-r,Y(v))+(o.ytop?T(3,Y(v)-4,v,{c:'m'}):T(l-7,Y(v)+4,v,{a:'end',c:'m'})));xt.forEach(v=>s+=T(X(v),h-b+17,v,{a:'middle',c:'m'}));
  s+=T((l+w-r)/2,h-3,o.x||'Steps (M)',{a:'middle',c:'m'});if(o.pre)s+=o.pre(X,Y);series.forEach(q=>s+=P(q.pts.map(p=>[X(p[0]),Y(p[1])]),q.k,q.w,q.o));if(o.post)s+=o.post(X,Y);return [h,s]}
/* horizontal bars; rows: [{t,v,k,dots}] */
function bars(w,rows,max,o={}){const l=o.l||118,rh=o.rh||38;let s='';rows.forEach((r,i)=>{const y=i*rh+4,X=v=>l+Math.max(0,v)/max*(w-l-58);s+=T(l-10,y+19,r.t,{a:'end'})+R(l,y+4,X(r.v)-l,rh-14,r.k,r.dots?.4:1,'rx="2"');
  (r.dots||[]).forEach((d,j)=>s+=C(X(d),y+9+(rh-24)*j/Math.max(1,r.dots.length-1),r.k,3));s+=T(Math.max(X(Math.max(r.v,...(r.dots||[0]))),o.ref!=null&&r.v<o.ref?X(o.ref):0)+9,y+19,(o.f||(v=>v))(r.v),{s:'font-weight:600'})});
  if(o.ref!=null){const x=l+o.ref/max*(w-l-58);s+=L(x,0,x,rows.length*rh+2,{k:'#14202b',d:'4 3'})}return [rows.length*rh+8,s]}

const keyed=(el,ms)=>el.innerHTML=ms.map(([n,c])=>`<span style="--c:${c}">${n}</span>`).join('');
/* vertical bars; rows: [{v,k,dots}] */
function vbars(w,rows){const H=190,b=8,t=24,mx=Math.max(...rows.flatMap(r=>[r.v,...(r.dots||[])])),Y=v=>H-b-v/mx*(H-b-t),s=w/rows.length;let o=L(0,H-b,w,H-b,{k:'#566573'});
  rows.forEach((r,i)=>{const x=(i+.5)*s,bw=Math.min(s*.72,64);o+=R(x-bw/2,Y(r.v),bw,H-b-Y(r.v),r.k,r.dots?.4:1,'rx="2"');(r.dots||[]).forEach((d,j)=>o+=C(x-bw*.3+bw*.6*j/Math.max(1,r.dots.length-1),Y(d),r.k,3));o+=T(x,Y(Math.max(r.v,...(r.dots||[0])))-7,Math.round(r.v),{a:'middle',s:'font-weight:600'})});return [H,o]}
const panels=(el,ts,fn)=>{el.innerHTML=ts.map(t=>`<div><p class="pt">${t}</p><svg class="chart"></svg></div>`).join('');[...el.querySelectorAll('svg')].forEach((s,i)=>chart(s,w=>fn(ts[i],w)))};
const visible=(el,f)=>{let on=false;new IntersectionObserver(e=>{const n=e.at(-1).isIntersecting;if(n!==on){on=n;f(on)}},{threshold:.15}).observe(el)};

/* ---------- hero ---------- */
const WHAT={huber:'predicts one number',cat_huber:'+ predicts probabilities',mean_ce:'+ cross-entropy loss',c51:'+ distributional backup'};
const ROWS=['humanoid-run','h1-slide','h1-run'],CR=Object.keys(WHAT);
$('#stage').innerHTML='<div class="corner"></div>'+CR.map(m=>`<div class="ch"><b>${N[m]}</b><span>${WHAT[m]}</span></div>`).join('')+ROWS.map(k=>{const t=D.tasks.find(t=>t.key===k);
  return `<h3 class="rl">${t.name}</h3>`+CR.map(m=>`<div class="cell">${vid(`media/tasks/${k}__${m}.mp4?v=3`,`${N[m]} agent on ${t.name}, final return ${Math.round(mean(t.ret[m]))}`)}<span class="score">${Math.round(mean(t.ret[m]))}</span>${t.fell[m]?`<span class="fell" hidden>fell after ${t.fell[m]} s</span>`:''}</div>`).join('')}).join('');
/* all clips start together; an agent that falls stays on its last frame until the others are done */
const sync=(root,period)=>{const vs=[...root.querySelectorAll('video')];let on=false,timer=0;const badge=(v,h)=>{const f=v.parentNode.querySelector('.fell');if(f)f.hidden=h};
 vs.forEach(v=>{const at=+v.parentNode.dataset.lost;v.loop=false;if(at)v.ontimeupdate=()=>badge(v,v.currentTime<at);else v.onended=()=>badge(v,false);if(still)badge(v,false)});
 const start=()=>{vs.forEach(v=>{badge(v,true);v.currentTime=0;v.play().catch(()=>{})});timer=setTimeout(start,period)};
 if(!still)new IntersectionObserver(e=>{const now=e.at(-1).isIntersecting;if(now===on)return;on=now;clearTimeout(timer);if(on)start();else vs.forEach(v=>v.pause())},{threshold:.05}).observe(root)};sync($('#stage'),13000);

/* ---------- the puzzle: shapes with one common mean ---------- */
{const K=51,V=[...Array(K)].map((_,i)=>i*2),MU=62,g=(m,s)=>V.map(v=>Math.exp(-((v-m)**2)/(2*s*s))),nm=a=>{const t=a.reduce((x,y)=>x+y,0);return a.map(x=>x/t)};
 /* tilt a shape exponentially until its mean is exactly MU; mixtures of such shapes keep this mean */
 const fix=a=>{let lo=-1,hi=1,p;for(let i=0;i<60;i++){const l=(lo+hi)/2;p=nm(a.map((x,j)=>x*Math.exp(l*(V[j]-MU))));p.reduce((t,x,j)=>t+x*V[j],0)<MU?lo=l:hi=l}return p};
 const mixd=(a,b,w)=>a.map((x,i)=>x*(1-w)+b[i]*w), SH=[g(62,7),mixd(g(30,6),g(82,6),.62),g(62,18),mixd(g(74,5),g(35,13),.45)].map(fix);
 let p=SH[1];
 const puz=chart($('#puz'),w=>{const aw=Math.min(118,w*.27),pw=w-aw-46,X=v=>8+v/100*(pw-16),rh=176,H=2*rh+16;let s='';
  [['Scalar critic','one number','var(--huber)'],['C51','51 probabilities','var(--c51)']].forEach(([t,d,k],r)=>{const y0=r*(rh+16),b=y0+rh-28;
   s+=R(0,y0,pw,rh,'#eef3f7',1,'rx="8"')+T(12,y0+23,t,{s:'font-weight:700;font-size:15px'})+T(pw-12,y0+23,d,{a:'end',c:'m'})+L(8,b,pw-8,b,{k:'#566573'})+T(X(0),b+17,'low return',{c:'m'})+T(X(100),b+17,'high return',{a:'end',c:'m'});
   if(r)p.forEach((q,i)=>{const bw=(pw-16)/K*.78,h=q/.12*96;s+=R(X(V[i]*.98+1)-bw/2,b-h,bw,h,k,.75)});
   s+=L(X(MU*.98+1),b,X(MU*.98+1),b-102,{k:r?'#14202b':k,w:r?1.5:3,d:r?'4 3':''})+(r?'':C(X(MU*.98+1),b-102,k,8));
   const m=y0+rh/2,x=pw+8;s+=L(x,m,x+20,m,{k:'#14202b',w:2.5})+`<path d="M${x+18} ${m-7}L${x+30} ${m}L${x+18} ${m+7}Z" fill="#14202b"/>`;
   const ax=pw+46;s+=R(ax,m-42,aw,84,'#173a5a',1,'rx="8"')+T(ax+aw/2,m-17,'Actor receives',{a:'middle',s:'fill:#d3e0eb'+(aw<105?';font-size:11.5px':'')})+T(ax+aw/2,m+18,MU,{a:'middle',s:'fill:#fff;font-weight:700;font-size:30px'})});
  return [H,s]});
 const HOLD=1100,MOVE=1300;let raf=0;const frame=t=>{const u=t/(HOLD+MOVE),i=Math.floor(u),z=Math.max(0,((u-i)*(HOLD+MOVE)-HOLD)/MOVE),e=z*z*(3-2*z);p=mixd(SH[i%4],SH[(i+1)%4],e);puz.draw();raf=requestAnimationFrame(frame)};
 if(!still)new IntersectionObserver(e=>{cancelAnimationFrame(raf);if(e.at(-1).isIntersecting)raf=requestAnimationFrame(frame)}).observe($('#puz'))}

/* ---------- ladder ---------- */
const hist=[2,5,9,16,24,20,12,7,3,2], two=[0,0,0,0,62,38,0,0,0,0];
const mini=(b,k)=>`<svg viewBox="0 0 200 84" width="100%" aria-hidden="true">${b.map((v,i)=>R(8+i*18.6,76-v*(Math.max(...b)>40?1.05:2.7),14,v*(Math.max(...b)>40?1.05:2.7),k)).join('')}${L(4,77,196,77,{k:'#566573'})}</svg>`;
const dot=k=>`<svg viewBox="0 0 200 84" width="100%" aria-hidden="true">${L(4,77,196,77,{k:'#566573'})}${L(92,77,92,30,{k,w:2})}${C(92,28,k,8)}</svg>`;
const lossSvg=ce=>`<svg viewBox="0 0 200 84" width="100%" aria-hidden="true">${ce?hist.map((v,i)=>{const x=8+i*18.6,y=76-v*2.7,t=two[i]*1.05,g=t?76-t:76,d=g<y?-1:1;return R(x,y,14,v*2.7,'#c9d3dc')+(t?`<rect x="${x}" y="${g}" width="14" height="${t}" fill="none" stroke="#566573" stroke-dasharray="3 2"/>`:'')+(Math.abs(g-y)>7?L(x+7,y,x+7,g-d*5,{k:'#c73e1d',w:2})+`<path d="M${x+3} ${g-d*6}L${x+11} ${g-d*6}L${x+7} ${g}Z" fill="#c73e1d"/>`:'')}).join(''):P([...Array(41)].map((_,i)=>{const x=(i-20)/5,h=Math.abs(x)<1?x*x/2:Math.abs(x)-.5;return[100+x*22,72-h*17]}),'#566573',3)}${L(4,77,196,77,{k:'#566573'})}</svg>`;
const RUN={huber:[0,['One number',dot('var(--huber)')],['Huber, on the value',lossSvg(0)],['Only the mean',dot('#566573')],'The starting point. The critic predicts the expected return and is regressed toward one number, the Bellman target.'],
 cat_huber:[1,['Probabilities over atoms',mini(hist,'var(--cat_huber)')],['Huber, on the mean',lossSvg(0)],['Only the mean',dot('#566573')],'Step 1. The critic now predicts probabilities, and its value is their mean. The loss still sees only this mean and leaves open how the probabilities are placed.'],
 mean_ce:[2,['Probabilities over atoms',mini(hist,'var(--mean_ce)')],['Cross-entropy, on every atom',lossSvg(1)],['Only the mean',mini(two,'#566573')],'Step 2. Cross-entropy compares the prediction with the target atom by atom. The target is still the same single number, written as weights on the two atoms around it.'],
 c51:[3,['Probabilities over atoms',mini(hist,'var(--c51)')],['Cross-entropy, on every atom',lossSvg(1)],['The whole distribution',mini([3,4,6,15,25,24,11,6,4,2],'#566573')],'Step 3. The target now carries the whole distribution of the next state, not only its mean.']};
$('#ladder').innerHTML=Object.keys(RUN).map((k,c)=>{const [on,...p]=RUN[k];return `<div class="rung"><h3 style="color:${k==='huber'?'#9a6a00':col(k)}">${N[k]}</h3>${['Representation','Loss','Backup'].map((t,i)=>`<div class="part ${on===i+1?'on':c?'same':''}"><h4>${t}</h4><p>${p[i][0]}</p>${p[i][1]}</div>`).join('')}<p class="why">${p[3]}</p></div>`}).join('');
chart($('#iqm'),w=>{const l=88,gh=128,X=v=>l+(v-.5)/.5*(w-l-52);let s='';[['all','All 12 tasks'],['dmc','Six DMC tasks'],['h1','Six HumanoidBench tasks']].forEach(([g,t],r)=>{const y0=r*gh;s+=T(0,y0+13,t,{s:'font-weight:700;font-size:14px'});[.5,.6,.7,.8,.9,1].forEach(v=>s+=L(X(v),y0+20,X(v),y0+gh-12));
  A5.forEach((m,i)=>{const [e,a,z]=D.iqm[g][m],y=y0+31+i*18;s+=T(l-10,y+4,N[m],{a:'end'})+L(X(a),y,X(z),y,{k:col(m),w:4})+C(X(e),y,col(m),6)+T(w,y+4,e.toFixed(3),{a:'end',s:'font-weight:600'})})});
  [.5,.6,.7,.8,.9,1].forEach(v=>s+=T(X(v),3*gh+3,v.toFixed(1),{a:'middle',c:'m'}));return [3*gh+8,s]});

/* ---------- the ladder itself, with a climber ---------- */
{const el=$('#climb'),CS=Object.keys(RUN),ADD=['','+ probabilities','+ cross-entropy','+ distribution'],cols=$$('#ladder .rung'),pc=k=>k==='huber'?'#9a6a00':col(k);let ys=[],g=null,raf=0;
 const build=()=>{const H=el.clientHeight;if(!H)return;el.setAttribute('viewBox',`0 0 132 ${H}`);ys=CS.map((_,i)=>H-30-i*(H-30-86)/3);
  let s=[14,118].map(x=>L(x,30,x,H,{k:'#b28a5c',w:8})).join('').replaceAll('<line','<line stroke-linecap="round"');
  const gapY=(ys[0]-ys[1]-28)/5;CS.forEach((k,i)=>{if(i)for(let j=1;j<5;j++)s+=L(16,ys[i]+28+j*gapY,116,ys[i]+28+j*gapY,{k:'#cfae84',w:5})});
  CS.forEach((k,i)=>{const y=ys[i];s+=`<rect x="-4" y="${y}" width="140" height="28" rx="5" fill="${pc(k)}"/>`+T(66,y+19,N[k],{a:'middle',s:'fill:#fff;font-weight:700;font-size:15px'});
   if(i)s+=T(66,y+28+2.5*gapY+4.5,ADD[i],{a:'middle',s:'font-size:12.5px;font-weight:600;fill:#3c4b58'})});
  s+=T(66,H+20,'one change per step',{a:'middle',s:'font-size:12.5px;fill:#566573'});el.innerHTML=s+'<g></g>';g=el.querySelector('g')};
 /* a humanoid in the look of the simulated one; feet at y=0 */
 const limb=(p,w=6)=>`<polyline points="${p.map(q=>q.join()).join(' ')}" fill="none" stroke="#e2a55b" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const body=(mood,c)=>{const s=Math.sin(c),up=mood==='climb',b=mood==='sad'?5:0;let a;
  if(up)a=[[[-7,-37],[-14,-46-8*s],[-9,-55-8*s]],[[7,-37],[14,-46+8*s],[9,-55+8*s]]];else if(mood==='happy')a=[[[-7,-37],[-15,-47],[-12-2*s,-60]],[[7,-37],[15,-47],[12+2*s,-60]]];else a=[[[-7,-37+b],[-12,-27+b],[-10+s*(b?0:1),-17+b]],[[7,-37+b],[12,-27+b],[10+s*(b?0:1),-17+b]]];
  const f=up?[[[-4,-20],[-9,-12-5*s],[-6,-2-5*s]],[[4,-20],[9,-12+5*s],[6,-2+5*s]]]:[[[-4,-20+b],[-6-b/2,-10+b/2],[-6,-2]],[[4,-20+b],[6+b/2,-10+b/2],[6,-2]]];
  return [...a,...f].map(p=>limb(p)).join('')+limb([[0,-36+b],[0,-22+b]],13)+`<circle cx="${b?2:0}" cy="${-50+b*1.6}" r="7.5" fill="#efb86f" stroke="#c98a3f"/>`};
 const MOOD=['stand','stand','stand','stand'],HOLD=2000,MOVE=1100,END=1200,CY=4*HOLD+3*MOVE+END;
 const at=t=>{t%=CY;for(let i=0;i<4;i++){if(t<HOLD||i===3)return {i,y:ys[i],m:MOOD[i],o:i===3&&t>HOLD?Math.max(0,1-(t-HOLD)/700):Math.min(1,i?1:t/300)};t-=HOLD;if(t<MOVE){const u=t/MOVE;return {i,y:ys[i]+(ys[i+1]-ys[i])*u,m:'climb',o:1}}t-=MOVE}};
 const put=(p,t)=>{g.setAttribute('transform',`translate(66 ${p.y})`);g.setAttribute('opacity',p.o);g.innerHTML=body(p.m,t/(p.m==='climb'?110:260));cols.forEach((c,i)=>c.classList.toggle('now',i===p.i&&p.m!=='climb'&&p.o>.5))};
 let t0=0;const frame=t=>{t0||=t;if(g)put(at(t-t0),t);raf=requestAnimationFrame(frame)};
 build();new ResizeObserver(()=>{build();if(still&&g)put({i:3,y:ys[3],m:'stand',o:1},0)}).observe(el);
 if(!still)visible(el,on=>{cancelAnimationFrame(raf);cols.forEach(c=>c.classList.remove('now'));if(on)raf=requestAnimationFrame(frame)})}

/* ---------- targets with the same mean ---------- */
let q=.625;const tgt=(w,p,k,mu)=>{const H=190,b=26,Y=v=>H-b-v*(H-b-26);let s=L(0,H-b,w,H-b,{k:'#566573'});p.forEach((v,i)=>{const x=w*(i+.5)/3;s+=R(x-w/9,Y(v),w/4.5,H-b-Y(v),k,1,'rx="2"')+T(x,Y(v)-7,v.toFixed(2),{a:'middle'})+T(x,H-7,i,{a:'middle',c:'m'})});const x=w*(mu+.5)/3;return [H,s+L(x,14,x,H-b,{k:'#14202b',d:'4 3',w:1.5})+T(Math.min(Math.max(x,38),w-38),10,'mean '+mu.toFixed(2),{a:'middle'})]};
const tm=chart($('#tm'),w=>{const y=2*q,p=[0,0,0],k=Math.min(1,Math.floor(y));p[k]=k+1-y;p[k+1]=y-k;return tgt(w,p,'var(--mean_ce)',y)}), tc=chart($('#tc'),w=>tgt(w,[1-q,0,q],'var(--c51)',2*q));
const setQ=v=>{q=v;$('#q').value=v;$('#qout').textContent=v.toFixed(2);tm.draw();tc.draw()};setQ(q);
/* the slider moves by itself until the reader takes over */
{let id=0,user=still,t0=0;const go=t=>{t0||=t;setQ(.5+.45*Math.sin((t-t0)/2600+.28));id=requestAnimationFrame(go)};$('#q').oninput=e=>{user=true;cancelAnimationFrame(id);setQ(+e.target.value)};visible($('#tm'),on=>{cancelAnimationFrame(id);if(on&&!user)id=requestAnimationFrame(go)})}

/* ---------- task wall ---------- */
const gap=t=>mean(t.ret.mean_ce)-mean(t.ret.huber),SORT=[...D.tasks].sort((a,b)=>gap(b)-gap(a));
function wall(m){$('#wall').innerHTML=SORT.map(t=>{const r=Math.round(mean(t.ret[m])),h=Math.round(mean(t.ret.huber));return `<div class="tile">${vid(`media/tasks/${t.key}__${m}.mp4?v=3`,`${N[m]} agent on ${t.name}`)}<p><b>${t.name}</b><i style="color:${m==='huber'?'#9a6a00':col(m)}">${r}</i>${m==='huber'?'':`<small>Huber ${h}</small>`}</p></div>`}).join('');watch($('#wall'))}
seg($('#wallm'),['huber','cat_huber','mean_ce','c51'].map(m=>[m,N[m],m==='huber'?'#9a6a00':col(m)]),'mean_ce',wall);wall('mean_ce');
key($('#retkey'),A5);
chart($('#ret'),w=>{const cols=w>820?2:1,cw=(w-(cols-1)*40)/cols,l=104,rh=74;let s='';D.tasks.forEach((t,i)=>{const c=cols===2?+(i>5):0,x0=c*(cw+40),y0=(cols===2?i%6:i)*rh,X=v=>x0+l+v/1000*(cw-l-8);s+=T(x0,y0+34,t.name,{s:'font-weight:600'});[0,250,500,750,1000].forEach(v=>s+=L(X(v),y0+3,X(v),y0+62));
  A5.forEach((m,j)=>{const y=y0+9+j*12,mu=mean(t.ret[m]);s+=L(X(0),y,X(mu),y,{k:col(m),w:4})+t.ret[m].map(v=>C(X(v),y,col(m),3.2,.75)).join('')})});
  const H=(cols===2?6:12)*rh+22;for(let c=0;c<cols;c++)[0,500,1000].forEach(v=>s+=T(c*(cw+40)+l+v/1000*(cw-l-8),H-6,v,{a:v===1000?'end':'middle',c:'m'}));return [H,s]});

/* ---------- push of the two losses, two atoms ---------- */
let p0=.01,p={ce:p0,br:p0},path={ce:[p0],br:[p0]},raf=0;
const push={ce:x=>1-x,br:x=>4*x*(1-x)**2}, up=(x,g)=>{const l=Math.log(x/(1-x))+2*g;return 1/(1+Math.exp(-l))};
const fmt=x=>x<.01?x.toFixed(4):x<.1?x.toFixed(3):x.toFixed(2);
const pushC=(id,k,c)=>chart($(id),w=>{const H=250,b=26,Y=v=>H-b-v*(H-b-34)/1.05,x=p[k],g=push[k](x),cx=[w*.27,w*.7],bw=w*.26,y1=Y(x),y2=Y(Math.min(1.05,x+g)),hd=Math.min(14,(y1-y2)*.7);
  return [H,L(0,H-b,w,H-b,{k:'#566573'})+[1-x,x].map((v,i)=>R(cx[i]-bw/2,Y(v),bw,H-b-Y(v),'#b9c5cf')+T(cx[i],H-7,'atom '+(i+1),{a:'middle',c:'m'})).join('')+`<rect x="${cx[1]-bw/2}" y="${Y(1)}" width="${bw}" height="${H-b-Y(1)}" fill="none" stroke="#14202b" stroke-dasharray="5 4"/>`+T(cx[1],Y(1)-6,'target',{a:'middle'})
  +L(cx[1],y1,cx[1],y2+hd*.8,{k:c,w:7})+`<path d="M${cx[1]-hd*.75} ${y2+hd}L${cx[1]} ${y2}L${cx[1]+hd*.75} ${y2+hd}Z" fill="${c}"/>`+T(0,14,'push '+fmt(g),{s:`font-weight:700;font-size:15px;fill:${c}`})]});
const pc=pushC('#pc','ce','var(--mean_ce)'),pb=pushC('#pb','br','var(--cat_brier)');
const MAX=60, traj=chart($('#traj'),w=>lines(w,200,[0,MAX],[0,1],[0,20,40,60],[0,.5,1],[['br','var(--cat_brier)'],['ce','var(--mean_ce)']].map(([k,c])=>({pts:path[k].map((v,i)=>[i,v]),k:c,w:3})),{x:'Updates',post:(X,Y)=>['br','ce'].map(k=>C(X(path[k].length-1),Y(p[k]),k==='ce'?'var(--mean_ce)':'var(--cat_brier)',5)).join('')}));
const say=s=>$('#pushtext').textContent=s, redraw=()=>{pc.draw();pb.draw();traj.draw()};
function resetPush(){p={ce:p0,br:p0};path={ce:[p0],br:[p0]};$('#pout').textContent=fmt(p0);redraw();const r=push.ce(p0)/push.br(p0);say(`CE pushes with ${fmt(push.ce(p0))} and the Brier score with ${fmt(push.br(p0))}, ${r<1.05?'about the same':`${r<10?r.toFixed(1):Math.round(r)} times weaker`}.`)}
const first=k=>{const i=path[k].findIndex(v=>v>.9);return i<0?null:i};
function step1(){['ce','br'].forEach(k=>{p[k]=up(p[k],push[k](p[k]));path[k].push(p[k])})}
function done(){const a=first('ce'),b=first('br');say(`To reach a probability of 0.9, CE needs ${a} updates. The Brier score ${b===null?`has not reached it after ${MAX}`:`needs ${b}`}.`)}
/* show the push for a moment, train, hold the result, start again */
{let id=0,seen=false;const run=()=>{clearTimeout(id);resetPush();if(still){for(let i=0;i<MAX;i++)step1();redraw();return done()}if(seen)id=setTimeout(tick,2200)},tick=()=>{step1();redraw();if(path.ce.length<=MAX)id=setTimeout(tick,90);else{done();id=setTimeout(run,4500)}};
 $('#p0').oninput=e=>{p0=10**+e.target.value;run()};run();visible($('#pb'),on=>{seen=on;clearTimeout(id);if(on)run()})}

/* ---------- training timeline ---------- */
const S=D.scratch['humanoid-walk'],TS=[1,2,3,4,5];
$('#tgrid').innerHTML='<div class="corner"></div>'+TS.map(k=>`<div class="ch"><b>${k*100}k</b><span>steps</span></div>`).join('')+['cat_brier','mean_ce'].map(m=>`<h3 class="rl c-${m}">${m==='mean_ce'?'CE':'Brier'}</h3>`+TS.map(k=>{const v=Math.round(D.training.find(c=>c.method===m&&c.step===k*1e5).mean_return);return `<div class="cell">${vid(`media/training/${m}_${k*100}k.mp4?v=8`,`${N[m]} agent after ${k*100}k steps, mean return ${v}`)}<span class="score">${v}</span></div>`}).join('')).join('')+'<h3 class="rl">Return</h3><div class="curve"><svg id="scr" class="chart"></svg></div>';watch($('#tgrid'));
/* the x axis is chosen so that every checkpoint lies under its column */
chart($('#scr'),w=>lines(w,250,[.05,.55],[0,600],[.1,.2,.3,.4,.5],[0,200,400,600],['cat_brier','mean_ce'].flatMap(m=>[...S[m].map(c=>({pts:c.map((v,i)=>[S.x[i],v]),k:col(m),w:1,o:.35})),{pts:S.x.map((x,i)=>[x,mean(S[m].map(c=>c[i]))]),k:col(m),w:3.5}]),{l:0,r:0,ytop:1}));

/* ---------- from a common checkpoint ---------- */
key($('#forkkey'),['cat_brier','mean_ce']);$('#forks').innerHTML=D.fork.map(f=>`<div><p>${f.title}</p><svg class="chart"></svg></div>`).join('');
$$('#forks svg').forEach((el,i)=>{const f=D.fork[i];chart(el,w=>lines(w,190,[0,.55],[0,600],[0,.2,.4],[0,300,600],[{pts:f.pre,k:'#8a949d',w:3},...['cat_brier','mean_ce'].map(m=>({pts:f.x.map((x,j)=>[x,f[m][j]]),k:col(m),w:3}))],{l:32,pre:(X,Y)=>L(X(f.at),Y(0),X(f.at),Y(600),{k:'#14202b',d:'4 3',w:1.5})}))});

/* ---------- the signal on its way from the loss to the actor ---------- */
{const hot='#c73e1d',li=$$('#flow li'),NSs='http://www.w3.org/2000/svg',add=(p,c,vb)=>{const e=document.createElementNS(NSs,'svg');e.setAttribute('class',c);e.setAttribute('viewBox',vb);e.setAttribute('aria-hidden','true');p.prepend(e);return e};
 const ico=li.map(e=>add(e,'ico','0 0 160 88')),wire=li.slice(1).map(e=>add(e,'wire','0 0 42 16'));
 const mixc=(a)=>{const f=[185,197,207],t=[199,62,29];return `rgb(${f.map((v,i)=>Math.round(v+(t[i]-v)*a)).join()})`},ground=L(6,82,154,82,{k:'#8a97a3'});
 const P0=[10,26,40,24,10],P1=[4,10,34,60,14],bx=i=>18+i*27;
 const gear=(x,y,r,n,th,k)=>{let d='';for(let i=0;i<n*4;i++){const a=th+i/(n*4)*2*Math.PI,q=i%4<2?r:r*.76;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${k}"/><circle cx="${x}" cy="${y}" r="${r*.34}" fill="#eef3f7"/>`};
 const NET=[[28,[24,48,72]],[80,[14,37,60,83].map(v=>v-3)],[132,[24,48,72]]];
 const limb2=(p,k)=>`<polyline points="${p.map(q=>q.map(v=>v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${k}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
 /* a: how active the box is; u: position of the signal inside it; w: phase that advances only while active */
 const draw=[
  (a)=>ground+P0.map((h,i)=>{const t=P1[i],d=t-h,y=82-h,e=y-d*a;return R(bx(i),y,18,h,'#b9c5cf')+`<rect x="${bx(i)}" y="${82-t}" width="18" height="${t}" fill="none" stroke="#566573" stroke-dasharray="3 2"/>`+(Math.abs(d)>5&&a>.08?L(bx(i)+9,y,bx(i)+9,e,{k:hot,w:3})+`<path d="M${bx(i)+4} ${e}h10l-5 ${d>0?-6:6}Z" fill="${hot}"/>`:'')}).join(''),
  (a,u,w)=>gear(62,46,30,9,w,mixc(a))+gear(111,34,19,6,-w*1.5+.28,mixc(a*.7)),
  (a,u)=>{let s='';const lit=c=>a*Math.max(0,1-Math.abs(u*1.3-.15-c*.5)/.42);NET.slice(0,2).forEach(([x,ys],c)=>ys.forEach(y=>NET[c+1][1].forEach(z=>s+=L(x,y,NET[c+1][0],z,{k:mixc(Math.max(lit(c),lit(c+1))*.8),w:1.3}))));NET.forEach(([x,ys],c)=>ys.forEach(y=>s+=C(x,y,mixc(lit(c)),7)));return s},
  (a)=>ground+P0.map((h,i)=>{const v=h+(P1[i]-h)*a;return R(bx(i),82-v,18,v,mixc(a))}).join(''),
  (a,u,w)=>{const sw=Math.sin(w*2.2)*(.25+.75*a),x=80,k='#e2a55b',kd='#c98a3f',hip=[x,52],sh=[x+3,29],leg=q=>[hip,[x+11*q+3,65],[x+20*q-(q<0?4:0),80-(q<0?4*a:0)]],arm=q=>[sh,[x+3+10*q,40],[x+9+14*q,47]];const off=-(w*14)%26;
   let g='';for(let i=0;i<8;i++){const t=off+i*26;if(t>4&&t<150)g+=L(t,86,Math.min(154,t+10),86,{k:'#b9c5cf',w:2})}return g+ground+limb2(arm(-sw),kd)+limb2(leg(-sw),kd)+limb2([hip,sh],k).replace('width="7"','width="13"')+limb2(leg(sw),k)+limb2(arm(sw),k)+C(x+6,14,'#efb86f',8.5)}];
 /* ---- the two interventions, drawn with the same parts ---- */
 {const RGB={ce:[199,62,29],br:[133,134,23],hu:[230,159,0],bl:[86,101,115]},css=k=>`rgb(${RGB[k].join()})`,tint=(k,a)=>`rgb(${[185,197,207].map((v,i)=>Math.round(v+(RGB[k][i]-v)*a)).join()})`,cl=v=>Math.max(0,Math.min(1,v)),ease=v=>{v=cl(v);return v*v*(3-2*v)};
  const net=f=>{let s='';NET.slice(0,2).forEach(([x,ys],c)=>ys.forEach(y=>NET[c+1][1].forEach(z=>s+=L(x,y,NET[c+1][0],z,{k:f(c+.5),w:1.4}))));NET.forEach(([x,ys],c)=>ys.forEach(y=>s+=C(x,y,f(c),7)));return s};
  const box=(x,y,w,h,k,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#eef3f7" stroke="${k}" stroke-width="2" ${o}/>`,grp=(x,y,z,s)=>`<g transform="translate(${x} ${y}) scale(${z})">${s}</g>`;
  const tx=(x,y,t,o={})=>T(x,y,t,{a:o.a||'middle',s:`font-size:${o.z||14.5}px;font-weight:${o.b?700:400};fill:${o.k||'#14202b'}`});
  const arrow=(x1,y1,x2,y2)=>{const d=Math.hypot(x2-x1,y2-y1),u=(x2-x1)/d,v=(y2-y1)/d,k='#cbd5dd';return L(x1,y1,x2-8*u,y2-8*v,{k,w:3})+`<path d="M${x2} ${y2}L${x2-11*u-6*v} ${y2-11*v+6*u}L${x2-11*u+6*v} ${y2-11*v-6*u}Z" fill="${k}"/>`};
  /* dots that run from one point to the other while the phase lasts */
  const run=(x1,y1,x2,y2,ms,a,k)=>{let s='';if(a>.02)for(let j=0;j<4;j++){const q=(ms/900+j/4)%1;s+=C((x1+(x2-x1)*q).toFixed(1),(y1+(y2-y1)*q).toFixed(1),k,4.6,(a*Math.min(1,q*6,(1-q)*6)).toFixed(2))}return s};
  const win=(t,a,b)=>Math.min(ease((t-a)/250),ease((b-t)/250));
  const A=t=>{const f=win(t,0,1900),g=win(t,1900,4500),h=win(t,4500,7400),bk=ease((t-1900)/300)*ease((7400-t)/400),sweep=c=>bk*ease((t-2000-(2-c)*330)/500);
   const walk=h*(t-4900)/1000*3.2;let s=arrow(170,104,230,56)+arrow(170,136,230,184)+arrow(334,52,366,52);
   s+=run(170,104,230,56,t,f+h,css('bl'))+run(170,136,230,184,t,f,css('bl'))+run(230,56,170,104,t,g,css('hu'))+run(230,184,170,136,t,g,css('ce'))+run(334,52,366,52,t,h,css('bl'));
   s+=box(8,58,160,124,g>.5?css('ce'):'#c3ced7')+grp(8,62,1,net(c=>tint('ce',sweep(c)*.85)))+tx(88,170,'Shared layers',{b:1});
   s+=box(232,24,100,58,css('hu'))+tx(282,49,'Huber',{b:1,k:'#9a6a00'})+tx(282,68,'output layer',{z:13});
   s+=`<g opacity="${(1-.6*h).toFixed(2)}">`+box(232,156,100,58,css('ce'),'stroke-dasharray="6 4"')+tx(282,181,'CE',{b:1,k:css('ce')})+tx(282,200,'extra layer',{z:13})+'</g>'+tx(344,181,'never seen',{a:'start',z:13,k:'#566573'})+tx(344,198,'by the actor',{a:'start',z:13,k:'#566573'});
   s+=grp(362,8,.6,draw[4](h,0,Math.max(0,walk)))+tx(410,82,'Actor',{b:1});
   return s+tx(230,240,t<1900?'Both output layers read the same features.':t<4500?'Both losses train the shared layers.':'The actor uses only the Huber output layer.',{z:15,b:1})};
  const CO=[['CE in both parts','ce','ce'],['CE in shared layers','ce','br'],['CE in output layer','br','ce'],['Brier in both parts','br','br']],NM={ce:'CE',br:'Brier'},key2=$('#splkey');let shown=-1;
  const B=t=>{const D1=2600,i=Math.floor(t/D1)%4,u=t%D1,a=win(u,0,D1),[nm,k1,k2]=CO[i],lit=ease((u-450)/600)*ease((D1-u)/250);if(i!==shown){shown=i;key2.classList.add('dim');[...key2.children].forEach((e,j)=>e.classList.toggle('on',j===i))}
   const pill=(x,k)=>`<rect x="${x-62}" y="34" width="124" height="28" rx="14" fill="${css(k)}"/>`+tx(x,53,NM[k]+' loss',{b:1,k:'#fff'});
   return tx(230,18,nm,{b:1,z:16})+pill(108,k1)+pill(352,k2)+arrow(108,66,108,100)+arrow(352,66,352,100)+run(108,66,108,98,t,a,css(k1))+run(352,66,352,98,t,a,css(k2))+arrow(202,158,258,158)
    +box(18,102,180,112,tint(k1,.3+.7*lit))+grp(28,103,1,net(c=>tint(k1,lit*.85)))+tx(108,206,'Shared layers',{b:1})
    +box(262,102,180,112,tint(k2,.3+.7*lit))+grp(272,100,1,ground+P0.map((h,j)=>{const v=h+(P1[j]-h)*lit;return R(bx(j),82-v,18,v,tint(k2,lit*.85))}).join(''))+tx(352,206,'Output layer',{b:1})
    +tx(230,240,'Each loss trains only the part below it.',{z:15,b:1})};
  [[$('#auxfig'),A,7400,3200],[$('#splfig'),B,10400,1600]].forEach(([e,f,cy,rest])=>{let id=0,t0=0;const go=t=>{t0||=t;e.innerHTML=f((t-t0)%cy);id=requestAnimationFrame(go)};if(still){e.innerHTML=f(rest);key2.classList.remove('dim');return}e.innerHTML=f(0);key2.classList.remove('dim');visible(e,on=>{cancelAnimationFrame(id);shown=-1;if(on)id=requestAnimationFrame(go);else if(f===B)key2.classList.remove('dim')})})}
 const SPEED=1250,GAP=3,BOX=.5,ph=[0,0,0,0,0];let raf=0,last=0,t0=0;
 /* waves follow each other every GAP stages; a stage is one box and the wire behind it */
 const render=(z,dt)=>{for(let i=0;i<5;i++){let a=0,u=0;for(let k=0;k<4;k++){const q=z-k*GAP-i;if(q>-.12&&q<BOX+.3){const v=Math.min(1,(q+.12)/.2,(BOX+.3-q)/.3);if(v>a){a=v;u=Math.max(0,Math.min(1,q/BOX))}}}
   a=a*a*(3-2*a);ph[i]+=dt/1000*3.2*a;li[i].style.setProperty('--a',(a*.85).toFixed(2));ico[i].innerHTML=draw[i](a,u,ph[i])}
  wire.forEach((e,i)=>{let s=L(3,8,30,8,{k:'#cbd5dd',w:3})+'<path d="M29 2L39 8L29 14Z" fill="#cbd5dd"/>';for(let k=0;k<4;k++){const q=(z-k*GAP-i-BOX)/(1-BOX);for(let j=0;j<3;j++){const v=q-j*.17;if(v>0&&v<1)s+=C(3+v*34,8,hot,6-j*1.4,1-j*.25)}}e.innerHTML=s})};
 if(still)render(0,0),li.forEach((e,i)=>{ico[i].innerHTML=draw[i](1,.5,.6)});
 else{render(-1,0);const N=GAP*4,frame=t=>{t0||=t;const dt=Math.min(60,t-(last||t));last=t;const z=(t-t0)/SPEED;/* after the first waves the pattern repeats every GAP stages */render(z<N-GAP?z:N-GAP+(z-(N-GAP))%GAP,dt);raf=requestAnimationFrame(frame)};
  visible($('#flow'),on=>{cancelAnimationFrame(raf);last=0;if(on)raf=requestAnimationFrame(frame)})}}

/* ---------- inside the critic ---------- */
chart($('#refit'),w=>bars(w,[['All layers',2.2],['Shared layers only',1.8],['Output layer only',.9]].map(([t,v])=>({t,v,k:v>1?'var(--mean_ce)':'#8a949d'})),2.4,{l:140,rh:52,ref:1,f:v=>v+'×'}));
const AX=[['huber','Huber','var(--huber)'],['ctrl','Huber + Huber layer','#a0522d'],['brier_aux','Huber + Brier layer','var(--cat_brier)'],['ce_trunk','Huber + CE layer','#17899b'],['mean_ce','MeanCE','var(--mean_ce)']];
keyed($('#auxkey'),AX.map(a=>a.slice(1)));panels($('#aux'),Object.keys(D.aux),(t,w)=>vbars(w,AX.map(([k,,c])=>({v:D.aux[t][k],k:c}))));
const SP=[['both','CE in both parts','var(--mean_ce)'],['shared','CE in shared layers','#c9721f'],['output','CE in output layer','#4c7d4b'],['brier','Brier in both parts','var(--cat_brier)']];
keyed($('#splkey'),SP.map(a=>a.slice(1)));panels($('#spl'),Object.keys(D.split),(t,w)=>vbars(w,SP.map(([k,,c])=>({v:mean(D.split[t][k]),k:c,dots:D.split[t][k]}))));
const A4=['huber','cat_huber','mean_ce','c51'];key($('#rankkey'),A4);
chart($('#rank'),w=>{const l=40,H=280,b=28,Y=v=>H-b-(v+.1)/.45*(H-b-10),gw=(w-l)/3;let s='';[-.1,0,.1,.2,.3].forEach(v=>s+=L(l,Y(v),w,Y(v),v===0?{k:'#14202b',d:'4 3'}:{})+T(l-7,Y(v)+4,String(v).replace('-','−'),{a:'end',c:'m'}));
  ['walk','run','slide'].forEach((t,i)=>{s+=T(l+(i+.5)*gw,H-7,'H1-'+t[0].toUpperCase()+t.slice(1),{a:'middle'});A4.forEach((m,j)=>{const x=l+i*gw+(j+.7)*gw/4.4,v=D.rank[t][m];s+=L(x-gw/12,Y(mean(v)),x+gw/12,Y(mean(v)),{k:col(m),w:4})+v.map(d=>C(x,Y(d),col(m),3.6,.6)).join('')})});return [H,s]});

/* ---------- other agents ---------- */
{const RT={fightAndSports1_subject1:'High kick',fight1_subject5:'Fighting',walk2_subject3:'Bending down',walk1_subject5:'Walking'},RC=[['reference','Motion to follow'],['mse','MSE'],['meance','MeanCE']],mo=Object.keys(RT);
$('#robot').innerHTML='<div class="corner"></div>'+mo.map(k=>`<div class="ch"><b>${RT[k]}</b></div>`).join('')+RC.map(([w,n])=>`<h3 class="rl">${n}</h3>`+mo.map(k=>{const c=D.robot.find(c=>c.motion===k&&c.who===w);return `<div class="cell"${c.lost?` data-lost="${c.lost}"`:''}>${vid(`media/robot/${k}_${w}.mp4?v=3`,`${RT[k]}: ${n}`)}${c.full==null?'':`<span class="score">${c.full}/5</span>`}${c.lost?'<span class="fell" hidden>lost the motion</span>':''}</div>`}).join('')).join('');
sync($('#robot'),1000*Math.max(...D.robot.map(c=>c.seconds))+1200)}
const B4=['huber','cat_brier','mean_ce','c51'];key($('#sackey'),B4);
chart($('#sac'),w=>{const ts=Object.keys(D.sac),l=36,H=280,b=42,Y=v=>H-b-v/800*(H-b-22),gw=(w-l)/4;let s='';[0,200,400,600,800].forEach(v=>s+=L(l,Y(v),w,Y(v))+T(l-6,Y(v)+4,v,{a:'end',c:'m'}));ts.forEach((t,i)=>{t.split('-').forEach((p,j)=>s+=T(l+(i+.5)*gw,H-23+j*16,p,{a:'middle'}));B4.forEach((m,j)=>{const bw=gw*.2,x=l+i*gw+gw*.1+j*bw,v=D.sac[t][j];s+=R(x+1,Y(v),bw-2,Y(0)-Y(v),col(m))+(w>480?T(x+bw/2,Y(v)-5,Math.round(v),{a:'middle',s:'font-size:11.5px'}):'')})});return [H,s]});
key($('#smkey'),['mse','mean_ce']);panels($('#sm'),['16 imagined steps','32 imagined steps'],(t,w)=>lines(w,250,[0,100],[0,45],[0,50,100],[0,15,30,45],[['mse','var(--mse)'],['meance','var(--mean_ce)']].map(([k,c])=>({pts:D.sm[t.slice(0,2)][k],k:c,w:3})),{x:'Iterations (thousands)',l:28}));

$('#copy').onclick=e=>navigator.clipboard.writeText($('#bib').textContent).then(()=>{e.target.textContent='Copied'});
document.fonts?.ready.then(()=>charts.forEach(c=>c.draw()));
}
