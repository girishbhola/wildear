// Input is resampled mono PCM at 16 kHz. Thresholds are engineering heuristics.
export const rate=16000, width=15600, hop=7800;
export function prepare(input){
  const n=input.length;
  if(n<5600)return {reason:'short'};
  const x=new Float32Array(n),env=[];
  let p=0,r=0,max=0,clip=0;
  for(let i=0;i<n;i++){
    if(Math.abs(input[i])>=.998)clip++;
    r=input[i]-p+0.990*r; // DC blocker with a corner near 26 Hz
    p=input[i]; x[i]=r;max=Math.max(max,Math.abs(r));
  }
  for(let i=0;i<n;i+=320){
    let sum=0,stop=Math.min(i+320,n);
    for(let j=i;j<stop;j++)sum+=x[j]**2;
    env.push(Math.sqrt(sum/(stop-i)));
  }
  const s=[...env].sort((a,b)=>a-b), floor=s[Math.floor(.12*s.length)], top=s[Math.floor(.96*s.length)], contrast=20*Math.log10((top+.000001)/(floor+.000001));
  if(max<.006||top<.001||!Number.isFinite(max))return {reason:'quiet'};
  if(clip/n>.016)return {reason:'clip'};
  if(contrast<4)return {reason:'noise'};
  const gain=Math.min(10,.89/max),level=Math.min(floor*1.45,top*.21);
  let gate=1;
  for(let i=0;i<n;i++){
    const rms=env[Math.floor(i/320)],goal=level>0?.36+.64*Math.min(1,rms/level):1;
    gate+=(goal-gate)*(goal>gate?.025:.004);
    x[i]*=gate*gain;
  }
  const windows=[];
  if(n<width){
    const buf=new Float32Array(width);
    buf.set(x,Math.floor((width-n)/2));windows.push(buf);
  }else{
    for(let start=0;start+width<=n;start+=hop)windows.push(x.slice(start,start+width));
    if((n-width)%hop>1600)windows.push(x.slice(n-width));
  }
  return {windows,contrast};
}
