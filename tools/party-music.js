function partySamples(){ // 125박자, 앞 2마디 올라가기 + 본편 16마디(반복 구간)
  const sr=44100,st=.12,bar=16*st,n=Math.round(sr*bar*18),L=new Float32Array(n),R=new Float32Array(n),dl=new Float32Array(n),dr=new Float32Array(n),duck=new Float32Array(n).fill(1),T=6.28318530718,hz=m=>440*2**((m-69)/12);
  let seed=11;const rnd=()=>((seed=(seed*16807)%2147483647)/1073741823.5)-1;
  const put=(a,b,t0,d,g,pan,f)=>{const s=Math.round(t0*sr),N=Math.min(Math.floor(d*sr),n-s),l=g*Math.min(1,1-pan),r=g*Math.min(1,1+pan);for(let i=0;i<N;i++){const v=f(i/sr,i);a[s+i]+=v*l;b[s+i]+=v*r}};
  const noise=(dec,hp)=>{let l=0,y=0;return x=>{const w=rnd();y=hp*(y+w-l);l=w;return y*Math.exp(-x*dec)}};
  const kick=t0=>{put(dl,dr,t0,.32,1.12,0,x=>Math.tanh(1.7*Math.sin(T*(50*x+4.6*(1-Math.exp(-x*38))))*Math.exp(-x*9.5))+.5*Math.sin(T*3200*x)*Math.exp(-x*260));const s=Math.round(t0*sr),N=Math.round(.3*sr);for(let i=0;i<N&&s+i<n;i++)duck[s+i]=Math.min(duck[s+i],.3+.7*(i/N)**.8)};
  const clap=(t0,g=1)=>{const z=noise(17,.72);put(dl,dr,t0,.26,.62*g,0,x=>z(x)*(x<.03?.45+.55*(Math.floor(x*100)%2):1))};
  const snare=(t0,g=1)=>{const z=noise(15,.55);put(dl,dr,t0,.24,.8*g,0,x=>.75*Math.sin(T*(185*x+1.1*(1-Math.exp(-x*60))))*Math.exp(-x*20)+.75*z(x))};
  const tom=(t0,f,pan)=>put(dl,dr,t0,.3,.85,pan,x=>Math.sin(T*(f*x+f*.012*(1-Math.exp(-x*30))))*Math.exp(-x*9)+.2*Math.exp(-x*200));
  // 일렉기타: 줄을 튕긴 소리를 앰프처럼 찌그러뜨리고 스피커 통을 거친 것처럼 깎는다
  const gl=new Float32Array(n),gr=new Float32Array(n),gs=new Float32Array(n);
  const string=(o,m,t0,d,mute)=>{const p=sr/hz(m),N=Math.floor(p),fr=p-N,q=new Float32Array(N+1);let w=0;for(let i=0;i<=N;i++){w+=.6*(rnd()-w);q[i]=w}const s=Math.round(t0*sr),M=Math.min(Math.floor((d+.03)*sr),n-s),k=mute?.982:.9985;let j=0,y=0;for(let i=0;i<M;i++){const a=q[j],b=q[(j+1)%(N+1)],v=a*(1-fr)+b*fr;y=mute?.45*y+.55*v:.2*y+.8*v;q[j]=y*k;j=(j+1)%(N+1);o[s+i]+=v*Math.min(1,(M-i)/900)}};
  const power=(m,t0,d,mute)=>{[gl,gr].forEach((o,k)=>[0,7,12].forEach(z=>string(o,m+z+(k?.05:-.04),t0+(k?.009:0),d,mute)))};
  const solo=(m,t0,d,from,g=1)=>{const s=Math.round(t0*sr),N=Math.min(Math.floor((d+.05)*sr),n-s);let ph=0,pk=0;for(let i=0;i<N;i++){const x=i/sr,bend=from?(from-m)*Math.max(0,1-x/.11)**1.5:0,vib=.32*Math.sin(T*5.8*x)*Math.min(1,Math.max(0,(x-.16)*4));ph+=hz(m+bend+vib)/sr;ph-=Math.floor(ph);const q=hz(m+bend+vib)/sr,bl=z=>z<q?-((1-z/q)**2):z>1-q?((z-1)/q+1)**2:0,h2=(ph+.5)%1,v=(2*ph-1-bl(ph))+.6*((ph<.5?1:-1)+bl(ph)-bl(h2));pk=rnd()*Math.exp(-x*160);gs[s+i]+=g*(v*(.45+.55*Math.exp(-x*3.5))+pk)*Math.min(1,x*500,(N-i)/500)}};
  const amp=(b,drive,out,lo,hi)=>{let h=0,p=0,a=0,c=0,e=0;const kl=1-Math.exp(-T*hi/sr),kh=Math.exp(-T*lo/sr);for(let i=0;i<n;i++){h=kh*(h+b[i]-p);p=b[i];const v=Math.tanh(drive*h+.12)-Math.tanh(.12);a+=kl*(v-a);c+=kl*(a-c);e+=kl*(c-e);b[i]=e*out}};
  const hat=(t0,g,dec,pan)=>{const z=noise(dec,.3);put(dl,dr,t0,4/dec,g,pan,z)};
  const saws=(ms,t0,d,g,cut0,cut1)=>{const V=[];ms.forEach(m=>[-.11,-.045,.05,.12].forEach((c,k)=>V.push([hz(m+c)/sr,(Math.abs(rnd())),k%2?.8:-.8])));const s=Math.round(t0*sr),N=Math.min(Math.floor(d*sr),n-s);let a=0,b=0,a2=0,b2=0;
    for(let i=0;i<N;i++){let l=0,r=0;for(const v of V){v[1]+=v[0];if(v[1]>=1)v[1]-=1;const w=2*v[1]-1;l+=w*(1-v[2]*.6);r+=w*(1+v[2]*.6)}const x=i/N,k=1-Math.exp(-T*(cut0+(cut1-cut0)*x)/sr),e=Math.min(i/90,1,(N-i)/500);a+=k*(l-a);b+=k*(r-b);a2+=k*(a-a2);b2+=k*(b-b2);L[s+i]+=a2*e*g;R[s+i]+=b2*e*g}};
  const lead=(m,t0,d,g,pan)=>{const f=hz(m);put(L,R,t0,d+.12,g,pan,x=>{const e=Math.min(x*250,1)*(x<d?.35+.65*Math.exp(-x*7):Math.max(0,1-(x-d)/.12)*(.35+.65*Math.exp(-d*7))),v=5.5*Math.sin(T*5.5*x)*Math.min(x*3,1)*.0009,p=T*f*(x+v/5.5);return e*(Math.sin(p)+.5*Math.sin(2*p)+.33*Math.sin(3*p)+.16*Math.sin(5*p)+.3*Math.sin(p*1.006))})};
  const bass=(m,t0,d)=>{const f=hz(m);put(L,R,t0,d,.2,0,x=>Math.tanh(3.4*(Math.sin(T*f*x)+.45*Math.sin(2*T*f*x)))*Math.min(x*300,1)*Math.min(1,(d-x)*60)*Math.exp(-x*2.2))};
  const C=[[62,65,69,74],[58,62,65,70],[60,65,69,72],[60,64,67,72]],B=[38,34,41,36];
  const H=[[[0,69,2],[3,72,2],[6,74,2],[8,72,2],[11,69,2],[14,65,2]],[[0,74,2],[3,74,2],[6,72,3],[10,69,2],[12,67,3]],[[0,69,2],[3,72,2],[6,77,2],[8,74,2],[11,72,2],[14,69,2]],[[0,67,1.5],[2,67,1.5],[4,69,2],[7,72,2],[10,74,2],[13,76,3]]];
  const H4=[[0,67,1.5],[2,69,1.5],[4,72,2],[7,74,2],[10,72,1.5],[12,72,4]];
  for(let b=0;b<2;b++){const s=b*bar,c=b?C[3]:C[1];saws(c,s,bar,.09,b?1200:300,b?9000:1200);
    for(let q=0;q<4;q++){if(b||q%2===0)clap(s+q*4*st,.5);const u=(b*4+q)/8;put(L,R,s+q*4*st,.45,.10+.08*u,0,x=>Math.sin(T*hz(c[q])*x)*Math.exp(-x*6))}
    if(b)for(let i=0;i<16;i++)if(i<8?i%2===0:i<14)clap(s+i*st,.25+.045*i)}
  {let y=0;const N=bar*1.85;put(L,R,0,N,.2,0,x=>{const k=.02+.5*(x/N)**2;y+=k*(rnd()-y);return y*(x/N)**2*2})}
  for(let b=0;b<16;b++){const s=(b+2)*bar,c=C[b%4],sec=b>>2,last=b===15;
    for(let q=0;q<4;q++){if(!(last&&q===3))kick(s+q*4*st);if(q%2){clap(s+q*4*st);snare(s+q*4*st)}hat(s+(q*4+2)*st,.5,22,.15)}
    for(let i=0;i<16;i++)hat(s+i*st,i%4===0?.13:.22,95,i%2?-.4:.4);
    if(b%4===0)hat(s,.5,4.5,-.1);
    (b%2?[0,3,6,9,12,14]:[0,3,6,10,12]).forEach(i=>saws(c,s+i*st,(i===12&&!(b%2)?3:2)*st,sec===2?.05:.085,9500,3600));
    [2,3,6,7,10,11,14,15].forEach(i=>bass(B[b%4]+(i%4===3?12:0),s+i*st,st*.95));
    if(sec!==2)(b%8===7?H4:H[b%4]).forEach(([i,m,d])=>{lead(m,s+i*st,d*st,.16,-.12);if(sec===3)lead(m+12,s+i*st,d*st,.03,.3)});
    if(sec>=2)for(let i=0;i<16;i++){const m=c[(i*3)%4]+12;put(L,R,s+i*st,.22,.075,i%2?.6:-.6,x=>(Math.sin(T*hz(m)*x)+.4*Math.sin(2*T*hz(m)*x))*Math.exp(-x*16)*Math.min(x*400,1))}
    if(b%8===7)for(let i=12;i<16;i++)snare(s+i*st,.5+.14*(i-12));else if(b%4===3)[[13,190,-.4],[14,150,0],[15,115,.4]].forEach(([i,f,p])=>tom(s+i*st,f,p));
    if(sec===1||sec===3)kick(s+(b%2?7:10)*st);
    const g=[38,34,41,36][b%4]+(b%4===1||b%4===3?12:0),G=g;
    if(sec===1)[[0,3,0],[3,1,1],[4,1,1],[6,3,0],[9,1,1],[10,2,0],[12,1,1],[13,1,1],[14,2,0]].forEach(([i,d,m])=>power(G,s+i*st,d*st*.95,m));
    if(sec===2)[0,2,3,4,6,7,8,10,11,12,14,15].forEach(i=>power(G,s+i*st,(i%8?1:2)*st*.9,i%8>0));
    if(sec===3)[[0,6],[6,6],[12,4]].forEach(([i,d])=>power(G,s+i*st,d*st*.98,0));
    // 솔로: 기타의 가장 높은 자리(12~24프렛)
    if(sec===2)[[[0,86,6,84],[6,84,1],[7,81,1],[8,84,2],[10,86,2],[12,89,4,86]],[[0,86,1],[1,89,1],[2,86,1],[3,84,1],[4,86,1],[5,89,1],[6,86,1],[7,84,1],[8,82,2],[10,86,6,84]],[[0,81,1],[1,84,1],[2,86,1],[3,89,1],[4,88,1],[5,84,1],[6,86,1],[7,89,1],[8,89,5,86],[13,86,1],[14,84,2]],[[0,84,1],[1,86,1],[2,88,1],[3,84,1],[4,86,1],[5,88,1],[6,89,1],[7,88,1],[8,91,8,88]]][b-8].forEach(([i,m,d,f])=>solo(m,s+i*st,d*st*.97,f,.85));
    if(sec===1||sec===3)(b%8===7?H4:H[b%4]).forEach(([i,m,d],k)=>solo(m+12,s+i*st,d*st*.95,k%3===2?m+10:0,.62))}
  amp(gl,7,.34,110,4300);amp(gr,7,.34,110,4000);amp(gs,2.8,.36,260,5200);
  for(let i=0;i<n;i++){L[i]+=gl[i]*1.15+gs[i]*1.5;R[i]+=gr[i]*1.15+gs[i]*1.3}
  const e=Math.round(3*st*sr);for(let i=e;i<n;i++){const l=L[i-e],r=R[i-e];L[i]+=.22*r;R[i]+=.22*l}
  if(globalThis.STEMS)STEMS.push(L.slice(),dl.slice(),gl.slice(),gs.slice());
  let pk=0,hl=0,hr=0,pl=0,pr=0;for(let i=0;i<n;i++){let l=Math.tanh((L[i]*duck[i]+dl[i])*1.05),r=Math.tanh((R[i]*duck[i]+dr[i])*1.05);hl=.9975*(hl+l-pl);pl=l;hr=.9975*(hr+r-pr);pr=r;L[i]=hl;R[i]=hr;pk=Math.max(pk,Math.abs(hl),Math.abs(hr))}
  for(let i=0;i<n;i++){L[i]*=.88/pk;R[i]*=.88/pk}
  return{L,R,sr,loop:2*bar};
}
