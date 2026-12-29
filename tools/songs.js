// 기본 음악 3곡을 만든다: node tools/songs.js 출력폴더  (그다음 ffmpeg로 mp3 변환)
const fs=require('fs'),sr=44100,T=Math.PI*2,hz=m=>440*2**((m-69)/12),out=process.argv[2]||'.';
function studio(sec,seed){
  const n=Math.round(sr*sec),bus=()=>[new Float32Array(n),new Float32Array(n)],B={mel:bus(),dr:bus(),wet:bus()},duck=new Float32Array(n).fill(1);
  const rnd=()=>((seed=(seed*16807)%2147483647)/1073741823.5)-1;
  const put=(b,t,d,g,pan,f,w=0)=>{const s=Math.round(t*sr),N=Math.min(Math.floor(d*sr),n-s);if(s<0)return;const l=g*Math.min(1,1-pan),r=g*Math.min(1,1+pan);for(let i=0;i<N;i++){const v=f(i/sr,i)*Math.min(1,(N-i)/300);B[b][0][s+i]+=v*l;B[b][1][s+i]+=v*r;if(w){B.wet[0][s+i]+=v*l*w;B.wet[1][s+i]+=v*r*w}}};
  const noise=(dec,hp)=>{let l=0,y=0;return x=>{const w=rnd();y=hp*(y+w-l);l=w;return y*Math.exp(-x*dec)}};
  const string=(t,m,d,g,pan,bright=.7,damp=.997,w=.15)=>{const p=sr/hz(m)-(1-bright),N=Math.floor(p),fr=p-N,q=new Float32Array(N+1);let a=0;for(let i=0;i<=N;i++){a+=bright*(rnd()-a);q[i]=a}let j=0,y=0;put('mel',t,d,g,pan,()=>{const u=q[j],v=u*(1-fr)+q[(j+1)%(N+1)]*fr;y=(1-bright)*y+bright*v;q[j]=y*damp;j=(j+1)%(N+1);return v},w)};
  const kick=(t,g=.9,f=48,dec=9,dk=.45)=>{put('dr',t,.35,g,0,x=>Math.tanh(1.4*Math.sin(T*(f*x+4*(1-Math.exp(-x*34))))*Math.exp(-x*dec)));const s=Math.round(t*sr),N=.25*sr|0;for(let i=0;i<N&&s+i<n;i++)duck[s+i]=Math.min(duck[s+i],1-dk*(1-i/N))};
  const clap=(t,g=.4)=>{const z=noise(19,.75);put('dr',t,.24,g,0,x=>z(x)*(x<.03?.4+.6*(Math.floor(x*100)%2):1),.18)};
  const snare=(t,g=.6)=>{const z=noise(17,.55);put('dr',t,.24,g,0,x=>.6*Math.sin(T*(190*x+1.2*(1-Math.exp(-x*60))))*Math.exp(-x*20)+.8*z(x),.12)};
  const hat=(t,g,dec=70,pan=.2)=>put('dr',t,4/dec,g,pan,noise(dec,.3));
  const bass=(t,m,d,g=.3,dr=1.6)=>{const f=hz(m);put('mel',t,d,g,0,x=>Math.tanh(dr*(Math.sin(T*f*x)+.3*Math.sin(2*T*f*x)))*Math.min(x*200,1)*Math.min(1,(d-x)*40)*Math.exp(-x*1.4))};
  const bell=(t,m,g,pan)=>{const f=hz(m);put('mel',t,1.1,g,pan,x=>Math.sin(T*f*x+1.4*Math.sin(T*f*3.98*x)*Math.exp(-x*9))*Math.exp(-x*5),.35)};
  const pad=(t,ms,d,g)=>ms.forEach((m,k)=>[-.06,.07].forEach((c,j)=>{const f=hz(m+c);put('mel',t,d,g,j?.7:-.7,x=>(Math.sin(T*f*x)+.35*Math.sin(2*T*f*x)+.12*Math.sin(3*T*f*x))*Math.min(x*1.8,1,(d-x)*1.8),.5)}));
  function finish(name,drive,wet){
    const R=(x,seedL)=>{const o=new Float32Array(n);for(const L of seedL){const b=new Float32Array(L);let j=0,y=0;for(let i=0;i<n;i++){const v=b[j];y=v*.65+y*.35;b[j]=x[i]+y*.8;j=(j+1)%L;o[i]+=v*.25}}for(const L of[556,441]){const b=new Float32Array(L);let j=0;for(let i=0;i<n;i++){const v=b[j],w=o[i]+v*.5;b[j]=w;o[i]=v-w*.5;j=(j+1)%L}}return o};
    const rl=R(B.wet[0],[1557,1617,1491,1422]),rr=R(B.wet[1],[1580,1640,1514,1445]),o=[new Float32Array(n),new Float32Array(n)];let pk=0;
    [rl,rr].forEach((rv,c)=>{let h=0,p=0;for(let i=0;i<n;i++){const v=Math.tanh(drive*(B.mel[c][i]*duck[i]+B.dr[c][i]+rv[i]*wet));h=.9975*(h+v-p);p=v;o[c][i]=h;pk=Math.max(pk,Math.abs(h))}});
    const b=Buffer.alloc(44+n*4);b.write('RIFF',0);b.writeUInt32LE(36+n*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*4,40);
    for(let i=0;i<n;i++)for(let c=0;c<2;c++)b.writeInt16LE(Math.round(o[c][i]/pk*.9*32767),44+i*4+c*2);fs.writeFileSync(`${out}/${name}.wav`,b);console.log(name,sec.toFixed(2)+'초')}
  return{put,noise,string,kick,clap,snare,hat,bass,bell,pad,finish,rnd};
}

/* 산뜻한 곡: 우쿨렐레, 실로폰, 휘파람, 손뼉. 한 박 0.52초 */
{const b=.52,s=b/4,bar=4*b,S=studio(18*bar,5),C=[[62,67,71,74],[62,66,69,74],[64,67,71,76],[60,64,67,72]],R=[43,38,40,36];
 const strum=(t,c,up,g)=>(up?[...c].reverse():c).forEach((m,k)=>S.string(t+k*.011,m,.7,g*(up?.75:1),(k-1.5)*.18,.62,.992));
 const W=[[[0,79,2],[3,78,1],[4,79,2],[6,83,2],[8,81,3],[12,79,2],[14,78,2]],[[0,74,6],[8,78,2],[10,81,2],[12,78,3]],[[0,79,2],[3,78,1],[4,76,2],[6,79,2],[8,83,3],[12,81,2],[14,79,2]],[[0,76,5],[6,79,2],[8,76,2],[10,74,2],[12,79,4]]];
 const E=[[0,79,3],[4,81,2],[6,83,2],[8,84,3],[12,83,2],[14,81,2]];
 const whistle=(t,m,d,g)=>{const f=hz(m),z=S.noise(0,.2);let ph=0;S.put('mel',t,d+.06,g,.05,x=>{ph+=f*2**((.18*Math.sin(T*5.4*x)*Math.min(1,x*3)-.6*Math.exp(-x*38))/12)/sr;return(Math.sin(T*ph)+.06*Math.sin(2*T*ph)+.03*z(x))*Math.min(x*28,1)*Math.min(1,Math.max(0,(d+.06-x)*16))},.4)};
 for(let k=0;k<18;k++){const t=k*bar,q=k-2,c=C[(k+2)%4],P=q>=0,sec=q>>2;
  (P?[[0,0,1],[4,0,.8],[6,1,.6],[10,1,.6],[12,0,.8],[14,1,.65]]:[[0,0,1],[4,0,.7],[8,0,.8],[12,0,.7],[14,1,.6]]).forEach(([i,u,g])=>strum(t+i*s,c,u,.8*g));
  if(k===1)[8,10,12,13,14,15].forEach((i,j)=>S.clap(t+i*s,.2+.05*j));
  if(!P){[0,6,8,14].forEach((i,j)=>S.bell(t+i*s,c[j]+12,.1,.3));continue}
  S.kick(t,.3,58,14,.2);S.kick(t+8*s,.3,58,14,.2);S.kick(t+10*s,.2,52,13,.15);[4,12].forEach(i=>{S.clap(t+i*s,.8);if(sec%2)S.snare(t+i*s,.4)});
  for(let i=0;i<16;i++)S.hat(t+i*s,i%4===2?.42:.2,i%4===2?38:85,i%2?.4:-.2);
  [[0,3],[6,2],[8,3],[14,2]].forEach(([i,d],j)=>S.bass(t+i*s,R[q%4]+(j===3?7:0),d*s*.95,.12));
  const L=q%8===7?E:W[q%4];if(sec!==2)L.forEach(([i,m,d])=>whistle(t+i*s,m,d*s*.95,.17));
  if(sec>0)(sec===2?[0,2,3,6,8,10,11,14]:[2,6,10,14]).forEach((i,j)=>S.bell(t+i*s,c[(j*(sec===2?3:1))%4]+(sec===2&&j%3===2?24:12),sec===2?.15:.08,j%2?.5:-.5));
  if(q%4===3)[12,13,14,15].forEach((i,j)=>S.clap(t+i*s,.2+.1*j))}
 S.finish('fresh',1.25,.9)}

/* 트렌디한 곡: 전자피아노, 묵직한 저음, 잘게 쪼갠 하이햇. 한 박 0.6초 */
{const b=.6,s=b/4,bar=4*b,S=studio(18*bar,9),C=[[53,60,64,69],[55,59,64,67],[52,59,62,67],[57,60,64,67]],R=[29,31,28,33];
 const ep=(t,c,d,g)=>c.forEach((m,k)=>{const f=hz(m);S.put('mel',t+k*.008,d,g,(k-1.5)*.3,x=>Math.sin(T*f*x+(1.5*Math.exp(-x*6)+.25)*Math.sin(T*f*x)+.35*Math.exp(-x*22)*Math.sin(T*f*14*x))*Math.exp(-x*1.6)*(1+.12*Math.sin(T*4.5*x))*Math.min(1,x*300,(d-x)*30),.3)});
 const sub=(t,m,d,g,to)=>{let ph=0;S.put('mel',t,d,g,0,x=>{ph+=hz(m+(to?to*Math.min(1,Math.max(0,x-d*.5)/(d*.35)):0)+7*Math.exp(-x*45))/sr;return Math.tanh(2.2*Math.sin(T*ph))*Math.min(1,x*400,(d-x)*30)*Math.exp(-x*.9)})};
 const chop=(t,m,d,g,vow)=>{const f=hz(m);let ph=0,a=0,b1=0,c1=0,d1=0;const F=vow?[820,1250]:[430,2100],bp=(fc,q)=>{let l=0,h=0,bn=0;const k=2*Math.sin(Math.PI*fc/sr);return v=>{l+=k*bn;h=v-l-bn/q;bn+=k*h;return bn}},p1=bp(F[0],7),p2=bp(F[1],9);S.put('mel',t,d,g,vow?.25:-.25,x=>{ph+=f*2**((.22*Math.sin(T*5.5*x)-1.2*Math.exp(-x*40))/12)/sr;ph%=1;const v=2*ph-1;return(p1(v)*.5+p2(v)*.32+Math.sin(T*ph)*.25)*Math.min(1,x*120,(d-x)*40)},.45)};
 const H=[[[0,76,2,1],[3,76,1,0],[4,79,3,1],[8,76,2,0],[11,74,1,1],[12,72,3,1]],[[0,74,2,1],[3,74,1,0],[4,79,3,1],[10,76,2,0],[12,74,3,1]],[[0,74,2,1],[3,71,1,0],[4,74,3,1],[8,79,2,0],[11,76,1,1],[12,74,3,0]],[[0,72,3,1],[4,76,2,0],[6,79,2,1],[8,81,4,1],[13,79,1,0],[14,76,2,1]]];
 for(let k=0;k<18;k++){const t=k*bar,q=k-2,c=C[(k+2)%4],P=q>=0,sec=q>>2;
  ep(t,c,bar*.45,.17);ep(t+(k%2?7:6)*s,c,bar*.3,.13);if(k%2)ep(t+12*s,c.map(m=>m+(m===c[0]?12:0)),bar*.22,.1);
  if(!P){for(let i=0;i<16;i+=k?2:4)S.hat(t+i*s,.1,80);if(k)[8,10,12,13,14,15].forEach((i,j)=>S.snare(t+i*s,.15+.07*j));H[2+k].filter((_,i)=>i%2===0).forEach(([i,m,d,v])=>chop(t+i*s,m,d*s,.14,v));continue}
  [0,7,10].forEach(i=>S.kick(t+i*s,1,46,8,.55));if(sec%2)S.kick(t+14*s,.7,46,10,.3);[4,12].forEach(i=>{S.snare(t+i*s,.72);S.clap(t+i*s,.42)});
  sub(t,R[q%4],6.5*s,.42);sub(t+7*s,R[q%4],2.5*s,.36);sub(t+10*s,R[q%4]+12,5.5*s,.34,q%4===3?-5:-12);
  for(let i=0;i<16;i++)S.hat(t+i*s,i%4===0?.2:i%2===0?.26:.13,i===14?22:75,i%2?.4:-.3);
  if(q%2)[0,1,2,3,4,5].forEach(i=>S.hat(t+(8+i/3)*s,.1+.025*i,95,.5-.18*i));
  if(sec!==2||q%4>1)H[q%4].forEach(([i,m,d,v])=>{chop(t+i*s,m,d*s*.9,.23,v);if(sec===3)chop(t+i*s,m+12,d*s*.9,.07,!v)});
  if(sec===2||sec===3)[0,3,6,9,12,14].forEach((i,j)=>S.bell(t+i*s,c[(j*2+1)%4]+24,.07,j%2?.6:-.6));
  if(q%8===7)for(let i=12;i<16;i++)S.snare(t+i*s,.35+.1*(i-12))}
 S.finish('groove',1.3,.75)}

/* 잔잔한 곡: 피아노와 현악. 한 박 0.8초 */
{const b=.8,s=b/2,bar=4*b,S=studio(17*bar,3),C=[[48,55,64,67],[47,55,62,67],[45,52,60,64],[41,53,57,60],[48,55,64,67],[43,55,59,62],[41,53,57,60],[43,55,60,62]];
 const pf=(t,m,g,d=3,pan=0)=>{const f=hz(m),B=.0004,N=m>72?5:8;S.put('mel',t,d,g,pan+(m-64)*.012,x=>{let v=0;for(let k=1;k<=N;k++)v+=Math.sin(T*f*k*Math.sqrt(1+B*k*k)*x)*Math.exp(-x*(.7+k*.55+(m-48)*.025))/(k**1.25);return v*Math.min(1,x*260)+.05*Math.exp(-x*90)*S.rnd()},.4)};
 const M=[[[0,79,2],[2,76,1],[3,79,1],[4,84,3],[7,83,1]],[[0,83,3],[3,79,1],[4,74,4]],[[0,76,2],[2,72,1],[3,76,1],[4,81,3],[7,79,1]],[[0,77,3],[3,76,1],[4,72,4]],[[0,79,2],[2,76,1],[3,79,1],[4,84,2],[6,86,2]],[[0,86,3],[3,83,1],[4,79,4]],[[0,81,2],[2,79,1],[3,77,1],[4,76,2],[6,74,2]],[[0,72,2],[2,74,2],[4,74,4]]];
 for(let k=0;k<17;k++){const t=k*bar,q=k-1,P=q>=0,c=C[P?q%8:7];
  [0,1,2,3,2,1,3,2].forEach((i,j)=>pf(t+j*s,c[i]+(j===6?12:0),j?.085:.14,2.4));if(!P){pf(t+4*s,79,.1);pf(t+6*s,83,.1);continue}
  M[q%8].forEach(([i,m,d])=>{pf(t+i*s,m,.2,3.2);if(q>=8&&d>=2)pf(t+i*s,m-12,.07,3)});
  S.pad(t,c.slice(1).map(m=>m+(q>=8?12:0)),bar+.4,q<4?.016:q<8?.026:.04);if(q>=8)S.pad(t,[M[q%8][0][1]],bar*.55,.03);
  S.bass(t,c[0]-12<33?c[0]:c[0]-12,bar*.9,q<4?.07:.13,1);
  if(q>=4){for(let j=0;j<8;j++)S.hat(t+j*s,j%2?.05:.03,45,.3)}if(q>=8){S.kick(t,.42,50,9,.1);S.kick(t+4*s,.35,50,9,.1);[2,6].forEach(j=>S.put('dr',t+j*s,.18,.16,.1,S.noise(24,.5),.3))}}
 S.finish('calm',1.1,1.1)}

/* 질주하는 곡: 빠른 드럼, 두꺼운 저음, 신스. 한 박 0.43초(140박자) */
{const b=60/140,s=b/4,bar=4*b,S=studio(18*bar,21),C=[[64,67,71,76],[60,64,67,72],[62,67,71,74],[62,66,69,74]],R=[40,36,43,38];
 const saw=(t,ms,d,g,c0,c1)=>{const V=[];ms.forEach(m=>[-.13,-.05,.06,.14].forEach((c,k)=>V.push([hz(m+c)/sr,Math.abs(S.rnd()),k%2?1:-1])));[1,-1].forEach(side=>{const v=V.map(a=>[...a]);let a=0,e=0;S.put('mel',t,d,g,side*.85,x=>{let o=0;for(const q of v){q[1]+=q[0];if(q[1]>=1)q[1]-=1;o+=(2*q[1]-1)*(q[2]===side?1:.35)}const k=1-Math.exp(-T*(c0+(c1-c0)*x/d)/sr);a+=k*(o-a);e+=k*(a-e);return e*Math.min(1,x*400)},.12)})};
 const reese=(t,m,d,g)=>{const f=[hz(m-.14),hz(m+.14),hz(m-12)],p=[0,.3,0];let a=0;S.put('mel',t,d,g,0,x=>{let o=0;f.forEach((q,i)=>{p[i]=(p[i]+q/sr)%1;o+=i<2?(2*p[i]-1)*.6:Math.sin(T*p[i])*1.1});const k=1-Math.exp(-T*(320+900*Math.abs(Math.sin(x*T/(b*4))))/sr);a+=k*(o-a);return Math.tanh(2*a)*Math.min(1,x*300,(d-x)*60)})};
 const lead=(t,m,d,g,from=0)=>{const f=hz(m);let ph=0,a=0;S.put('mel',t,d+.05,g,.1,x=>{ph=(ph+f*2**((-from*Math.max(0,1-x/.07)+.16*Math.sin(T*6*x)*Math.min(1,x*3))/12)/sr)%1;const v=(2*ph-1)+.5*(ph<.5?1:-1);a+=.42*(v-a);return a*Math.min(1,x*300,(d+.05-x)*30)*(.55+.45*Math.exp(-x*5))},.32)};
 const M=[[[0,83,3],[3,79,3],[6,81,2],[8,83,3],[11,86,3],[14,83,2]],[[0,84,3],[3,83,3],[6,79,4],[10,76,2],[12,79,4]],[[0,83,3],[3,79,3],[6,81,2],[8,83,2],[10,86,2],[12,88,4]],[[0,86,4],[4,84,2],[6,81,4],[10,78,2],[12,81,4]]];
 for(let k=0;k<18;k++){const t=k*bar,q=k-2,c=C[(k+2)%4],P=q>=0,sec=q>>2;
  if(!P){saw(t,c,bar,.045,k?700:200,k?7500:700);for(let i=0;i<16;i+=k?(i<8?2:1):4)S.snare(t+i*s,(k?.12:.1)+.02*i*(k?1:.3));if(k){const z=S.noise(0,.4);S.put('dr',t,bar*.94,.5,0,x=>z(x)*(x/bar)**2)}continue}
  [0,10].forEach(i=>S.kick(t+i*s,.95,52,10,.5));if(q%2)S.kick(t+7*s,.8,50,10,.35);[4,12].forEach(i=>{S.snare(t+i*s,.95);S.clap(t+i*s,.5)});[[7,.25],[9,.3],[15,.32]].forEach(([i,g])=>S.snare(t+i*s,g*(q%2?1:.6)));
  for(let i=0;i<16;i++)S.hat(t+i*s,i%4===2?.42:.2,i%4===2?30:90,i%2?.45:-.35);if(q%4===0)S.hat(t,.6,4,-.1);
  reese(t,R[q%4],6*s,.19);reese(t+6*s,R[q%4],4*s,.19);reese(t+10*s,R[q%4]+(q%4===3?-2:12),6*s,.18);
  [0,3,6,8,11,14].forEach(i=>saw(t+i*s,c,2.2*s,sec===2?.09:.13,9500,3200));
  if(sec!==2)M[q%4].forEach(([i,m,d])=>{lead(t+i*s,m,d*s,.34,i===0?2:0);if(sec===3)lead(t+i*s,m-12,d*s,.16)});else for(let i=0;i<16;i++)S.bell(t+i*s,c[(i*3)%4]+(i%8<4?12:24),.24,i%2?.6:-.6);
  if(q%8===7)for(let i=8;i<16;i++)S.snare(t+i*s,.35+.08*(i-8))}
 S.finish('rush',1.3,.6)}
