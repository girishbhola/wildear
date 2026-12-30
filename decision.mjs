// YAMNet indices. A recognition needs both a species and specific vocalization.
// animal, guide call index, parent class, child class(es), parent minimum, call minimum
export const rules=[
 ['Dog',0,69,[70,73],.70,.54],['Dog',1,69,[74],.72,.54],['Dog',2,69,[75],.72,.54],
 ['Cat',0,76,[78],.61,.36],['Cat',1,76,[77],.66,.50],['Cat',2,76,[79],.69,.53],
 ['Cow',0,85,[86],.72,.67],['Horse',0,82,[84],.73,.65],
 ['Goat',0,90,[91],.72,.55],['Sheep',0,92,[91],.75,.55],
 ['Pig',0,88,[89],.74,.64],['Chicken',0,94,[95],.72,.53],
 ['Chicken',1,94,[96],.87,.65],['Duck',0,99,[100],.88,.68],
 ['Crow',0,112,[113],.73,.57],['Frog',0,127,[128],.77,.65],
]
const other=[69,76,82,85,88,90,92,94,97,99,101,104,110,112,114,119,121,127,129,131]
const val=(f,i)=>f[i]||0
const best=(f,ids)=>Math.max(0,...ids.map(i=>val(f,i)))
export function decide({scores,contrast,reason},hint=''){
 if(reason)return {reason}
 if(!scores?.length)return {reason:'weak'}
 if(contrast<6)return {reason:'noise'}
 const peak=ids=>Math.max(...scores.map(f=>best(f,ids)))
 if(peak([507,509,511,513,514,515])>.62||scores.filter(f=>best(f,[0,132,507,508,514,515])>.62).length>scores.length*.28)return {reason:'noise'}
 const matches=[]
 for(const [animal,call,parent,ids,pmin,cmin] of rules){
   let strongest=0,hits=0,match
   for(const f of scores){
     const p=val(f,parent), c=best(f,ids)
     if(p>pmin*.78 && c>cmin*.66)hits++
     if(p<pmin || c<cmin || best(f,[0,132,507,508,514,515])>.51)continue
     if(best(f,other.filter(i=>i!==parent))>p-.13)continue
     const strength=.46*p+.54*c
     if(strength>strongest){strongest=strength;match={animal,call,strength,parent}}
   }
   if(match && (hits>1 || strongest>=.79 || animal==='Cat'&&strongest>.67))matches.push({...match,hits})
 }
 const [top,next]=matches.sort((a,b)=>b.strength-a.strength)
 if(!top){
  // These are acoustic families only. They never unlock a species or inferred behavior.
  const group=[[104,105,'a big-cat roar'],[117,72,'a canine howl'],[106,108,'a chirping bird'],[106,109,'a squawking bird']]
    .find(([p,c])=>scores.filter(f=>val(f,p)>.68&&val(f,c)>.56).length>=2)
  return {reason:'weak',group:group?.[2]}
 }
 if(next && (next.animal!==top.animal || top.strength-next.strength<.13))return {reason:'mixed'}
 if(peak(other.filter(i=>i!==top.parent))>=.79)return {reason:'mixed'}
 if(hint && hint!==top.animal)return {reason:'conflict'}
 return {animal:top.animal,call:top.call,confidence:top.strength>=.83&&top.hits>=2?'High':'Moderate'}
}
