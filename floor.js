(() => {
const map=document.querySelector('#map'), ctx=map.querySelector('canvas').getContext('2d');
const colors=['#466d9b','#b66945','#6f884b','#88609b','#41877d'];
const homes=[[78,93],[238,93],[398,93],[78,231],[238,231]];
const seats=[[355,203],[379,204],[414,204],[397,242],[365,240]];
const names=['Baş agent','Orqanik dropshipping','Valeh Nexus X','Satış','Video montaj','Görüş otağı'];
const agents=[], labels=[];
let started=null;
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function plant(x,y){box(x-6,y,13,7,'#b46d4c');box(x-4,y+7,9,3,'#88533f');for(const [dx,dy,w,h,c] of [[-9,-10,7,8,'#577c54'],[-4,-17,7,17,'#326654'],[3,-12,7,9,'#66945b'],[-1,-8,6,9,'#447958']])box(x+dx,y+dy,w,h,c)}
function desk(x,y){box(x+3,y+4,55,19,'#ad9f88');box(x,y,55,17,'#a57150');box(x,y,55,13,'#d99e6b');box(x+4,y+17,4,7,'#765c4a');box(x+47,y+17,4,7,'#765c4a');box(x+12,y-12,25,16,'#293d40');box(x+14,y-10,21,11,'#84b5ad');box(x+16,y-8,10,2,'#c0dcd0');box(x+22,y+4,6,2,'#4c5754');box(x+16,y+8,19,3,'#eed3a6');box(x+43,y+4,5,5,'#fff0c7')}
function person(x,y,i){x=Math.round(x);y=Math.round(y);box(x-7,y+1,15,3,'#a49981');box(x-5,y-5,4,7,'#37494b');box(x+2,y-5,4,7,'#37494b');box(x-6,y-13,13,10,colors[i]);box(x-8,y-12,3,7,colors[i]);box(x+6,y-12,3,7,colors[i]);box(x-5,y-22,11,10,['#e3ae83','#ba886a','#edc699'][i%3]);box(x-6,y-24,12,5,['#504338','#5e463c','#37413c'][i%3]);box(x+2,y-18,2,2,'#463f37')}
function drawFloor(){
 box(0,0,480,270,'#b9bfaf');
 for(let i=0;i<6;i++){
  const x=i%3*160,y=i<3?0:150;
  box(x+2,y,156,120,'#e7d7b9');
  for(let row=0;row<10;row++){
   box(x+2,y+row*12,156,1,'#d6c6ad');
   for(let seam=18+(row%2)*28;seam<155;seam+=56)box(x+seam,y+row*12,1,12,'#d6c6ad');
  }
  box(x+2,y,156,17,'#94aea1');box(x+2,y+16,156,3,'#667e70');
  box(x+15,y+3,41,10,'#d3e5d8');box(x+35,y+3,2,10,'#829f91');plant(x+139,y+53);
  if(i<5)desk(homes[i][0]-27,homes[i][1]-24);
  else {box(x+22,y+39,112,59,'#9fb4a4');box(x+27,y+63,99,21,'#8f694f');box(x+27,y+60,99,20,'#ba9064');box(x+62,y+64,15,9,'#f3e7c9')}
 }
}
function choose(i){
 if(!rooms.some(r=>r.id===i))return;
 selectRoom(i);
 if(room===i)document.querySelector('.grid').scrollIntoView({block:'nearest',behavior:'instant'});
}
names.forEach((name,i)=>{
 const label=document.createElement(i===5?'span':'button');label.className='mapLabel';label.textContent=name;
 label.style.left=(i%3*160+80)/480*100+'%';label.style.top=(i<3?20:170)/270*100+'%';
 map.append(label);if(i===5)return;
 label.onclick=()=>choose(i);labels.push(label);
 const hit=document.createElement('button');hit.className='personHit';hit.setAttribute('aria-label',name+' — agent');hit.onclick=()=>choose(i);agents.push(hit);map.append(hit);
});
new MutationObserver(()=>labels.forEach((l,i)=>l.setAttribute('aria-pressed',room===i))).observe(document.querySelector('nav'),{attributes:true,subtree:true,childList:true});
function walk(i,t){
 const [x,y]=homes[i],[sx,sy]=seats[i];
 const path=[[x,y],[x,134],[sx,134],[sx,sy]];
 const total=Math.abs(y-134)+Math.abs(sx-x)+Math.abs(sy-134);let d=t*total;
 for(let k=1;k<path.length;k++){
  const [a,b]=path[k-1],[c,e]=path[k],len=Math.hypot(c-a,e-b);
  if(d<=len&&len)return [a+(c-a)*d/len,b+(e-b)*d/len];
  d-=len;
 }
 return seats[i];
}
function frame(now){
 const age=started===null?0:now-started,phase=age<2500?age/2500:age<4500?1:Math.max(0,1-(age-4500)/2500);
 drawFloor();
 agents.forEach((button,i)=>{
  const [x,y]=walk(i,phase);
  person(x,y+(phase>0&&phase<1?Math.round(Math.sin(now/90+i)):0),i);
  button.style.left=x/480*100+'%';button.style.top=y/270*100+'%';
 });
 if(started!==null){
  const msg=age<2500?'Agentlər görüşə gedir.':age<4500?'Sınaq görüşü keçirilir.':age<7000?'Agentlər masalarına qayıdır.':'Sınaq bitdi. Agentlər masalarındadır.';
  if(el('activity').textContent!==msg)el('activity').textContent=msg;
  if(age<7000){requestAnimationFrame(frame);return}
  started=null;el('meet').disabled=false;
 }
}
el('meet').onclick=()=>{if(started!==null)return;started=performance.now();el('meet').disabled=true;frame(started)};
frame(0);
})();
