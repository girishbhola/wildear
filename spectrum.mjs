// Hann-window short-time spectrum. Frequency is logarithmic from 63 Hz to 8 kHz.
function transform(re,im){
 const n=re.length
 for(let i=1,j=0;i<n;i++){
   let b=n>>1
   for(;j&b;b>>=1)j^=b
   j^=b
   if(i<j){const t=re[i];re[i]=re[j];re[j]=t}
 }
 for(let len=2;len<=n;len*=2){
   const half=len/2
   for(let k=0;k<half;k++){
     const angle=-2*Math.PI*k/len,a=Math.cos(angle),b=Math.sin(angle)
     for(let i=k;i<n;i+=len){
       const j=i+half,r=a*re[j]-b*im[j],s=a*im[j]+b*re[j]
       re[j]=re[i]-r;im[j]=im[i]-s;re[i]+=r;im[i]+=s
     }
   }
 }
}
export function drawSpectrum(canvas,x){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d')
 const img=ctx.createImageData(w,h),data=img.data,energy=new Float32Array(w*h),window=new Float32Array(512),re=new Float32Array(512),im=new Float32Array(512)
 for(let i=0;i<512;i++)window[i]=.5-.5*Math.cos(2*Math.PI*i/511)
 let max=.000001
 for(let t=0;t<w;t++){
  const start=Math.round((x.length-1)*t/(w-1))-256
  im.fill(0)
  for(let k=0;k<512;k++)re[k]=(x[start+k]||0)*window[k]
  transform(re,im)
  for(let y=0;y<h;y++){
   const lo=Math.floor(2**(1+7*y/h)),hi=Math.ceil(2**(1+7*(y+1)/h))
   let e=0
   for(let k=lo;k<hi;k++)e=Math.max(e,re[k]**2+im[k]**2)
   energy[(h-y-1)*w+t]=e;max=Math.max(max,e)
  }
 }
 for(let j=0;j<energy.length;j++){
  const v=Math.max(0,1+Math.log10(energy[j]/max+1e-10)/5.5)
  data[j*4]=19+232*v*v;data[j*4+1]=60+157*v;data[j*4+2]=51+74*Math.sin(v*2.6);data[j*4+3]=255
 }
 ctx.putImageData(img,0,0)
}
