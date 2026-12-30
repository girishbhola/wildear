import {prepare,rate} from './sound.mjs'
import {decide} from './decision.mjs'
let cached
async function model(){
  const {AudioClassifier,FilesetResolver}=await import('./model/audio_bundle.mjs')
  const root=new URL('./model/',import.meta.url).href.slice(0,-1)
  const files=await FilesetResolver.forAudioTasks(root)
  return AudioClassifier.createFromOptions(files,{baseOptions:{modelAssetPath:root+'/yamnet.tflite'},scoreThreshold:0.001})
}
export async function analyze(pcm,hint,progress=()=>true){
  const data=prepare(pcm)
  if(data.reason)return data
  cached??=model().catch(e=>{cached=null;throw e})
  const net=await cached, scores=[]
  for(const frame of data.windows){
    if(!progress(scores.length,data.windows.length))throw Error('canceled')
    const out=net.classify(frame,rate)
    const cats=out[0]?.classifications?.[0]?.categories
    if(!cats)throw Error('Audio engine did not return scores')
    scores.push(Object.fromEntries(cats.map(c=>[c.index,c.score])))
    if(scores.length%3===0)await new Promise(r=>setTimeout(r,0))
  }
  return decide({...data,scores},hint)
}
