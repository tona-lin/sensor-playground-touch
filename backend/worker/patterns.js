;(()=>{
 const pref='sensory.counts.off'
 let enabled=true
 try{enabled=!localStorage.getItem(pref)}catch{}
 let scene='',pending=new Map(),press=null,prev=null,chain=0,gaps=[],round=false,touched=false,completed=false
 function count(key){
  if(!enabled||!scene)return
  const id=scene+':'+key
  pending.set(id,(pending.get(id)||0)+1)
  if(pending.size>=40||pending.get(id)>=100)flush()
 }
 function flush(){
  if(!pending.size)return
  const rows=Array.from(pending,([id,n])=>[...id.split(':'),n])
  pending.clear()
  fetch('/counts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(rows),keepalive:true,credentials:'omit'}).catch(()=>{})
 }
 setInterval(flush,4000)
 addEventListener('pagehide',flush)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();flush()}})
 function reset(){press=prev=null;chain=0;gaps=[]}
 function enter(){
  const index=frame.contentWindow?.sensoryVariant?.()??0
  const next=view==='boxes'?'home':view==='rhythm'?'rhythm'+objectIndex:skin+index
  if(next===scene)return
  scene=next;reset();completed=round=touched=false;count('enter')
  if(running)start()
 }
 function start(){
  if(round)return
  round=true;touched=false;prev=null;chain=0;gaps=[]
  count('start');if(completed)count('replay')
  completed=false
 }
 const original=setRunning
 setRunning=function(on,done){
  original(on,done)
  if(on){enter();start()}
  else{
   if(round&&done){count('finish');if(touched)count('activeFinish');completed=true}
   round=false
  }
 }
 addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||!round)return
  const hit=e.data?.rhythmEvent
  if(hit==='hit'||hit==='perfect')count(hit)
 })
 function down(id){
  if(!enabled||dialog.open||press)return
  enter();press={id,t:performance.now()}
 }
 function up(id){
  if(!press||press.id!==id)return
  const end=performance.now(),t=press.t,ms=end-t
  press=null
  if(ms>60000){reset();return}
  if(round)touched=true
  count(ms<=300?'short':ms>=1500?'long':'medium')
  chain=ms<=300?(prev&&t-prev.end<=600?chain+1:1):0
  if(chain===3)count('burst')
  if(prev&&t-prev.t<=12000){
   gaps.push(t-prev.t)
   if(gaps.length===4){
    const mean=gaps.reduce((a,b)=>a+b)/4
    const cv=Math.sqrt(gaps.reduce((a,b)=>a+(b-mean)**2,0)/4)/mean
    count(cv<=.2?'steady':'varied');gaps=[]
   }
  }else gaps=[]
  prev={t,end}
 }
 function keys(doc){
  doc.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)down('key')},true)
  doc.addEventListener('keyup',e=>{if(e.code==='Space')up('key')},true)
 }
 keys(document)
 frame.addEventListener('load',()=>{
  const doc=frame.contentDocument
  if(!doc)return
  enter();keys(doc)
  doc.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS'&&e.isPrimary&&e.button===0)down(e.pointerId)},true)
  doc.addEventListener('pointerup',e=>up(e.pointerId),true)
  doc.addEventListener('pointercancel',reset,true)
  doc.addEventListener('click',e=>{if(e.target.closest('#variants'))enter()})
 })
 document.addEventListener('click',e=>{if(view==='rhythm'&&e.target.closest('.swatches'))enter()})
 settings.addEventListener('click',()=>{
  content.insertAdjacentHTML('beforeend','<label>匿名互动统计<input type="checkbox" id="shareCounts"></label><p>按天汇总各场景的进入、捏按时长分组、节奏类型和完成次数。不记录身份、原始力度或逐次时间。关闭后停止上报。</p>')
  const field=$('#shareCounts')
  field.checked=enabled
  field.onchange=()=>{
   enabled=field.checked;pending.clear();reset();touched=false
   try{if(enabled)localStorage.removeItem(pref);else localStorage.setItem(pref,'1')}catch{}
  }
 })
})()
