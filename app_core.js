const bank=[...motorBank,...plcBank];const standalone=false, db=Object.fromEntries(bank.map(x=>[x.id,x])), $=i=>document.getElementById(i)
const paths={seq:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',random:'M3 6h3q3 0 6 6t6 6h3m-4 -4 4 4 -4 4M3 18h3q2 0 4 -3M14 9q2 -3 4 -3h3m-4 -4 4 4 -4 4',wrong:'M5 3h14a1 1 0 0 1 1 1v17H6a2 2 0 0 1 -2 -2V5a2 2 0 0 1 1 -2M4 18h16M10 8l5 5m0 -5 -5 5',fav:'M12 3l2.9 6 6.6 1-4.8 4.7 1.1 6.5L12 18l-5.8 3.2 1.1 -6.5L2.5 10l6.6 -1z',book:'M12 6Q7 3 2 5v15q5 -2 10 1 5 -3 10 -1V5q-5 -2 -10 1v15',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7 -7 7',yes:'M4 12l5 5L20 6',no:'M6 6l12 12M18 6L6 18',reload:'M3 10a9 9 0 1 1 2 8M3 4v6h6',logo:'M2 12h3a7 7 0 1 0 14 0 7 7 0 1 0 -14 0M19 12h3M9 15V9l3 4 3 -4v6',info:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0 -18 0M12 11v5M12 7v.5'}
function icon(n){return '<svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'}
const motor='<svg aria-hidden="true" class="motor" stroke="#79cbb8" stroke-width="1.35" viewBox="0 0 180 120" fill="none"><g transform="translate(5 10) rotate(-12 80 60)"><ellipse cx="60" cy="57" rx="31" ry="39"/><ellipse cx="60" cy="57" rx="26" ry="33"/><ellipse cx="60" cy="57" rx="15" ry="19"/><ellipse cx="23" cy="60" rx="6" ry="8"/><path d="M23 52l37 -3a7 8 0 0 1 0 16l-37 3M60 18l68 1a31 38 0 0 1 0 76L60 96M120 19a31 38 0 0 1 1 76M103 19a31 38 0 0 1 0 76M71 18V5h35l11 9v5M71 5l11 8h35M82 13v6M44 91l-7 9h41l8 -5M102 95l-3 5h39l-2 -6"/><path d="M79 26h41M85 34h41M89 43h41M91 52h42M91 61h42M89 70h41M86 79h40M80 88h40"/><path stroke="#cff99a" d="M35 41q6 -14 18 -16M70 82q8 -6 11 -17M26 55l32 -3"/></g></svg>'

const modes={seq:'顺序练习',random:'随机练习',wrong:'错题本',fav:'我的收藏'},letters='ABCDE',key='motor-plc-combined.v1'
const escapeHTML=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const btn=(code,txt,cls='',ic='',dis=false)=>'<button class="'+cls+'" onclick="'+code+'" '+(dis?'disabled':'')+'>'+(ic?icon(ic):'')+txt+'</button>'
let brief=false;let S={subject:'motor',mode:'seq',p:'',t:'',pos:0,ids:[],r:{},f:{},w:{},h:[]},book=standalone,bp='',bt='',query='',scrollBack=0,session={},done=false,historyView=false,historyDetail=null,activeHistoryRecord=null,sessionStart=0,sessionMode='',sessionSubject='motor',sessionSeen=new Set()

const subjects={motor:'电机与拖动',plc:'PLC'}
const TRACK_URL='https://cjrxaqgifdpvbjmajjmd.supabase.co/functions/v1/quiz-track'
const TRACK_KEY='sb_publishable__FuLFHbim44MsISppO7reA_DFNB-hrE'
const VISITOR_KEY='xiaoj-quiz-visitor'
let trackingSessionId='',trackedAnswers=new Set()
function visitorId(){let id='';try{id=localStorage.getItem(VISITOR_KEY)||'';if(!id){id=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));localStorage.setItem(VISITOR_KEY,id)}}catch{id='browser-'+Math.random().toString(36).slice(2)}return id}
function sendTrack(payload){try{fetch(TRACK_URL,{method:'POST',headers:{'Content-Type':'application/json','apikey':TRACK_KEY,'Authorization':'Bearer '+TRACK_KEY},body:JSON.stringify(payload),keepalive:true}).catch(()=>{})}catch{}}
function startTrackSession(){trackingSessionId=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));trackedAnswers=new Set();sendTrack({type:'session',session_id:trackingSessionId,visitor_id:visitorId(),subject:S.subject,mode:S.mode,question_total:S.ids.length})}
function trackAnswer(a,r){if(!trackingSessionId||!r?.open)return;const key=trackingSessionId+'|'+a.id;if(trackedAnswers.has(key))return;trackedAnswers.add(key);sendTrack({type:'answer',session_id:trackingSessionId,visitor_id:visitorId(),subject:a.subject||S.subject,question_id:a.id,question_type:a.t,answer_text:Array.isArray(r.d)?r.d.join(' | '):'',answer_index:Number.isInteger(r.pick)?r.pick:null,correct:r.ok===true})}
function finishTrack(ok,err,n){if(!trackingSessionId)return;sendTrack({type:'finish',session_id:trackingSessionId,visitor_id:visitorId(),answered:n,correct:ok,wrong:err,accuracy:n?Math.round(100*ok/n):0});trackingSessionId=''}
const plcGraphic='<svg aria-hidden="true" class="motor" viewBox="0 0 180 120" fill="none" stroke="#7fc2ff" stroke-width="1.5"><rect x="34" y="20" width="112" height="78" rx="8"/><rect x="49" y="34" width="30" height="50" rx="3"/><path d="M88 35h42M88 50h42M88 65h42M88 80h28"/><circle cx="61" cy="47" r="3" fill="#b9e1ff"/><circle cx="61" cy="61" r="3" fill="#b9e1ff"/><circle cx="61" cy="75" r="3" fill="#b9e1ff"/><path d="M17 42h17M17 61h17M17 80h17M146 42h17M146 61h17M146 80h17"/><text x="102" y="93" text-anchor="middle" fill="#d9efff" stroke="none" font-size="12" font-family="Microsoft YaHei,Arial">PLC</text></svg>'
function applySubjectTheme(){document.body.classList.toggle('plcTheme',S.subject==='plc')}
function subjectCount(obj){return Object.keys(obj||{}).filter(id=>db[id]?.subject===S.subject).length}
function subjectName(){return subjects[S.subject]||S.subject}
function openAnswerQuick(){historyView=false;historyDetail=null;openBook()}
function changeSubject(next){
 if(next===S.subject&&!book&&!historyView)return
 recordHistory('切换科目');S.subject=next;S.mode='seq';S.p='';S.t='';book=false;historyView=false;historyDetail=null;buildQueue();show()
}

const warn=()=>$('warn').textContent='当前浏览器无法保存进度。请用正常窗口打开，或在离开前导出进度。'
if(!standalone)try{let s=JSON.parse(localStorage.getItem(key));if(s?.r&&s.ids.every(id=>db[id]))S=s}catch{warn()}
S.subject=S.subject||'motor'
function save(){
 if(S.mode=='random')(S.randomRounds??={})[randomScope()]={ids:S.ids,pos:S.pos}
 S.round=S.mode==='wrong'?session:{};if(!standalone)try{localStorage.setItem(key,JSON.stringify(S))}catch{warn()}}
const all=(p,t)=>bank.filter(x=>x.subject===S.subject&&(!p||x.p==p)&&(!t||x.t==t))
const current=()=>db[S.ids[S.pos]]
// 仅在随机练习中合并人工核对过的同义题。相同知识点、不同设问仍分开。
const aliases={'4填3':'1填7','6填3':'1填7','5选10':'2选15','4判10':'3判6','6判10':'3判6','5判6':'4判4'}
function questionKey(id){
 const x=db[aliases[id]||id]
 return x.t+'|'+x.q.normalize('NFKC').toLowerCase().replace(/[\s，。！？、；：,.?!;:（）()“”"'_]/gu,'')
}
function distinct(ids){
 const seen=new Set()
 return ids.filter(id=>{
  const k=questionKey(id)
  if(seen.has(k))return false
  seen.add(k)
  return true
 })
}
function shuffled(ids){
 const a=ids.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function randomScope(){return S.subject+'|'+S.p+'|'+S.t}
function restoreRandom(ids,oldPos){
 // 保持升级前的相对顺序。若当前题已在前面出现，接着显示下一道未重复的题。
 const kept=distinct(ids)
 S.pos=Math.max(0,Math.min(distinct(ids.slice(0,oldPos)).length,kept.length-1))
 S.ids=kept
}
function buildQueue(again=false){
 let base=all(S.p,S.t)
 if(S.mode=='random'&&!S.t&&S.subject=='plc')base=base.filter(x=>x.t=='选'||x.t=='判')
 const ids=base.filter(x=>S.mode=='wrong'?S.w[x.id]:S.mode=='fav'?S.f[x.id]:true).map(x=>x.id)
 const previous=S.randomRounds?.[randomScope()]
 S.pos=0;session={};done=false
 if(S.mode!='random')S.ids=ids
 else if(again)S.ids=shuffled(distinct(ids))
 else if(previous)restoreRandom(previous.ids,previous.pos)
 else S.ids=shuffled(distinct(ids))
 save();beginHistorySession()
}
if(!standalone){
 if(!S.ids.length)buildQueue()
 else if(S.mode=='wrong')session=S.round||{}
 else if(S.mode=='random'){restoreRandom(S.ids,S.pos);save()}
}
function mode(m){
 if(m=='random'&&S.mode=='random')return
 S.mode=m;S.p='';S.t='';buildQueue();show()
}
function pick(p,t){S.p=p;S.t=t;buildQueue();show()}
function opt(v,t,sel){return '<option value="'+v+'" '+(sel==v?'selected':'')+'>'+t+'</option>'}
function filters(p,t,b=false){
 const change=b?'bp=this.value;renderResults()':"pick(this.value,S.t)",change2=b?'bt=this.value;renderResults()':"pick(S.p,this.value)"
 const paperOptions=S.subject=='motor'?[1,2,3,4,5,6].map(n=>opt(n,'第 '+n+' 套',p)).join(''):opt('1','PLC复习题',p)
 const typeOptions=S.subject=='motor'?['填','选','判','简','计','图','设','析']:['选','判','简','设']
 const typeNames={填:'填空题',选:'选择题',判:'判断题',简:'问答参考',计:'计算题',图:'图示题',设:'编程设计',析:'分析题'}
 const paperSelect=S.subject=='motor'?opt('','全部题目',p)+paperOptions:paperOptions
 return '<select aria-label="题库" id="paper" onchange="'+change+'">'+paperSelect+'</select><select aria-label="题型" id="type" onchange="'+change2+'">'+opt('','全部题型',t)+typeOptions.map(t1=>opt(t1,typeNames[t1],t)).join('')+'</select>'
}
function topbar(){
 applySubjectTheme()
 const tabs='<div class="subjectTabs"><span class="muted sm">科目</span>'+Object.entries(subjects).map(([k,n])=>btn("changeSubject('"+k+"')",n,S.subject==k?'on':'plain')).join('')+'</div>'
 if(historyView){const back=historyDetail!==null?btn('historyDetail=null;showHistory()','返回记录','bookbtn','prev'):btn('closeHistory()','返回练习','bookbtn','prev');$('head').innerHTML='<div class="brand"><span class="symbol">'+icon('logo')+'</span>小江刷题</div>'+'<b class="green">练习记录</b>'+back+btn('openAnswerQuick()','答案速查','bookbtn','book');return}
 $('head').innerHTML='<div class="brand"><span class="symbol">'+icon('logo')+'</span>小江刷题</div>'+(book?'':tabs)+(book?'<b class="green">'+subjectName()+' · 参考答案与解析</b>':'<nav>'+Object.entries(modes).map(([m,n])=>btn("mode('"+m+"')",n+(m=='wrong'?' '+subjectCount(S.w):m=='fav'?' '+subjectCount(S.f):''),S.mode==m?'on':'',m)).join('')+btn('openHistory()','练习记录','plain','book')+'</nav>')+(standalone?'':book?btn('closeBook()','返回练习','bookbtn','prev'):btn('openBook()','答案速查','bookbtn','book'))
}
function go(n){if(n<0)return;done=n>=S.ids.length;if(!done)S.pos=n;save();show();window.scrollTo(0,0)}
function fav(){let id=current().id;if(S.f[id])delete S.f[id];else S.f[id]=true;save();if(S.mode=='fav'&&!S.f[id]){S.ids.splice(S.pos,1);S.pos=Math.max(0,Math.min(S.ids.length-1,S.pos));save()}show()}
function status(id){return S.mode=='wrong'?session[id]:S.r[id]}
function totals(){
 let ok=0,err=0
 for(let i of S.ids){let v=status(i)?.ok;if(v===true)ok++;else if(v===false)err++}
 return {ok,err,n:ok+err,len:S.ids.length}
}
function side(){
 let {ok,err,n,len}=totals()
 return '<aside><div class="stats">'+(S.subject=='plc'?plcGraphic:motor)+'<small>'+(S.mode=='wrong'?'本轮重练':'本组进度')+'</small><div><b>'+n+'</b><small>　/ '+len+' 题</small></div><div class="bar"><div style="width:'+100*n/len+'%"></div></div><div class="statrow">'+[[ok,'答对'],[err,'答错'],[n?Math.round(100*ok/n)+'%':'—','正确率']].map(([v,s])=>'<div><strong>'+v+'</strong><small>'+s+'</small></div>').join('')+'</div></div><div class="panel gridbox"><div class="spread"><h3>答题卡</h3><small>'+(S.pos+1)+' / '+len+'</small></div><div class="dots">'+S.ids.map((id,j)=>{let a=db[id],r=status(id);return '<button title="第 '+a.p+' 套 · '+a.kind+' '+a.no+'" class="'+(j===S.pos?'current':r?.ok===true?'good':r?.ok===false?'bad':'')+(S.f[id]?' marked':'')+'" onclick="go('+j+')">'+(j+1)+'</button>'}).join('')+'</div><div class="legend">'+['当前','答对','答错','未答','收藏'].map((t,j)=>'<span><i style="background:'+['#087968','#ade3ce','#f4b7ad','#e5eaed','#eda327'][j]+'"></i>'+t+'</span>').join('')+'</div></div></aside>'
}
function empty(title,desc,buttons){return '<section class="panel empty"><h2>'+title+'</h2><p class="muted">'+desc+'</p><div class="row">'+buttons+'</div></section>'}
function graphic(src){return src?'<div class="graphic"><img alt="电路或题目示意图，点击放大" onclick="zoom(this)" src="'+src+'"></div>':''}
function zoom(el){$('pop').innerHTML='<img alt="放大图" style="width:min(78vw,570px);object-fit:contain" src="'+el.src+'">'+btn('document.querySelector(&quot;dialog&quot;).close()','关闭');$('pop').showModal()}
function loc(a){return (a.subject==='plc'?'':'第 '+a.p+' 套 · ')+a.sec+'、'+a.kind+' '+a.no}
function questionMeta(a){return a.subject==='plc'?'第'+a.sec+'大题 · 第 '+a.no+' 题':'第 '+a.p+' 套 · 第'+a.sec+'大题 · 第 '+a.no+' 题'}
function solution(a){
 return '<div class="answer">'+escapeHTML(a.answer)+(a.note?'<span class="flag">留意条件</span>':'')+'</div><div class="why">'+escapeHTML(a.why)+'</div>'+(a.fig||[]).map(graphic).join('')+(a.ref.length?'<details><summary>参考资料（联网查阅）</summary>'+a.ref.map(([n,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+n+' ↗</a>').join('')+'</details>':'')
}
function record(a){return S.mode=='wrong'?session[a.id]??={}:S.r[a.id]??={}}
function update(r){let id=current().id;sessionSeen.add(id);S.r[id]=r;if(r.ok===true)delete S.w[id];if(r.ok===false)S.w[id]=true;save();if(r.open)trackAnswer(current(),r)}
function draft(el,k){let a=current(),r=record(a);(r.d??=[])[k]=el.value;if(el.tagName=='INPUT')el.style.width=Math.max(96,Math.min(420,el.value.length*18+30))+'px';update(r)}

function normalizeFill(v){return String(v??'').normalize('NFKC').toLowerCase().replace(/(约为|大约|约|估算|估计|取)/g,'').replace(/[\s\u3000，。；;、,：:∶（）()\[\]【】{}'"“”‘’\/／\\|·•°％%．.]/g,'')}
function fillForms(v){const raw=String(v??'').normalize('NFKC').toLowerCase(),forms=[raw,raw.replace(/[（(][^）)]*[）)]/g,''),...(raw.match(/[（(]([^）)]*)[）)]/)||[]).slice(1)];const base=forms.map(normalizeFill).filter(Boolean),numeric=base.filter(x=>/\d/.test(x)).map(x=>x.replace(/(?<=\d)(kw|rmin|rpm|hz|a|v|w|s)/g,''));return [...new Set([...base,...numeric].filter(Boolean))]}
function fillCorrectCell(user,answer){const u=fillForms(user),a=fillForms(answer);return u.some(x=>a.includes(x))}
function fillCorrect(a,r){return Array.isArray(a.bl)&&a.bl.every((ans,i)=>fillCorrectCell(r.d?.[i],ans))}

function submit(i){
 let a=current(),r=record(a)
 if(!a||r.open)return
 r.open=true
 if(i!==undefined){r.pick=i;r.ok=a.right===i}
 else if(a.bl){r.ok=fillCorrect(a,r)}
 update(r);show()
 if(innerWidth<800||$('feedback').getBoundingClientRect().top>innerHeight-100)$('feedback').scrollIntoView({block:'nearest'})
}
function grade(g){let r=record(current());r.ok=g;update(r);show()}
function retry(){let id=current().id;delete S.r[id];delete session[id];save();show();window.scrollTo(0,0)}
function test(a){
 let r=record(a),open=r.open,has=a.o.length>0,favd=S.f[a.id],num=0
 let q=escapeHTML(a.q)
 if(a.bl)q=q.replaceAll('____',()=>{let i=num++,val=r.d?.[i]||'';return '<input class="blank" placeholder="'+String.fromCharCode(9312+i)+'" aria-label="第 '+(i+1)+' 空" autocomplete="off" '+(open?'readonly':'')+' value="'+escapeHTML(val)+'" '+(val?'style="width:'+Math.max(96,Math.min(420,val.length*18+30))+'px"':'')+' oninput="draft(this,'+i+')">'})
 let h='<article class="panel card"><div class="meta spread"><div class="row"><span class="tag">'+a.kind+'</span><span>'+questionMeta(a)+'</span></div>'+btn('fav()',favd?'已收藏':'收藏',favd?'star sm':'plain sm','fav')+'</div><div class="prompt '+(a.bl?'fill':'')+'">'+q+'</div>'+graphic(a.pic)
 if(has)h+='<div class="choices '+(a.t=='判'||a.opics?'short ':'')+(a.opics?'pics':'')+'">'+a.o.map((o,i)=>{
  let letter=(a.letters||letters)[i],c=open?(i==a.right?'good':i===r.pick?'bad':''):''
  return btn('submit('+i+')','<span class="letter">'+letter+'</span>'+(a.opics?'<img alt="'+o+'" src="'+a.opics[i]+'">':escapeHTML(o))+(c?icon(c=='good'?'yes':'no'):''),'choice '+c,'',open)
 }).join('')+'</div>'
 else if(!a.bl)h+='<textarea placeholder="写下解题思路，也可以在纸上作答…" aria-label="我的答案" oninput="draft(this,0)" '+(open?'readonly':'')+'>'+escapeHTML(r.d?.[0])+'</textarea>'
 if(!open)h+='<p class="assist">'+icon('info')+(has?'选择后自动判分，可按字母键或数字键作答。':a.bl?'填写所有空格后点击“提交答案”，系统按标准答案判分。':'查看参考答案后，根据要点自行评分。')+'</p>'
 else h+='<section class="feedback" id="feedback" aria-live="polite"><h3 class="'+(r.ok===false?'red':'green')+'">'+(r.ok===true?'回答正确':r.ok===false?'已记入错题本':'参考答案')+(has&&r.pick!==undefined?' · 你选了 '+(a.letters||letters)[r.pick]:'')+'</h3>'+solution(a)+(!has&&!a.bl?'<div class="row">'+btn('grade(false)','没掌握',r.ok===false?'bad':'danger','no')+btn('grade(true)','答对了',r.ok===true?'good':'primary','yes')+'<small>按要点自评</small></div>':'')+'</section>'
 h+='<div class="cardfoot"><div class="actions">'+btn('go(S.pos-1)','上一题','','prev',S.pos===0)+(open?btn('retry()','重做','plain','reload'):'')+'<span class="end"></span>'+(!open?btn('submit()',has?'看解析':a.bl?'提交答案':'查看答案',has||a.bl?'':'primary'):'')+btn('go(S.pos+1)',S.pos===S.ids.length-1?'查看结果':'下一题',open||has?'primary':'','next')+'</div></div></article>'
 return h
}
function after(){
 recordHistory('完成')
 const {ok,err,n,len}=totals(),idx=S.ids.findIndex(i=>status(i)?.ok==null)
 return empty('本组已完成 '+n+' / '+len+' 题','正确 '+ok+' 题，错误 '+err+' 题，未判分 '+(len-n)+' 题。'+(n?'正确率 '+Math.round(100*ok/n)+'%。':''),(idx>=0?btn('go('+idx+')','继续未答','primary'):'')+btn('go(0)','回看本组')+(Object.keys(S.w).length?btn("mode('wrong')",'重练错题','primary'):'')+btn('restart()','重新练习'))
}
function restart(){
 if(!confirm('重新练习当前筛选的题目？本组作答记录会清空，收藏和错题标记会保留。'))return
 for(let id of S.ids)delete S.r[id];buildQueue(true);show()
}
function nextBlank(){let a=S.ids.findIndex((id,k)=>k>S.pos&&status(id)?.ok==null);if(a<0)a=S.ids.findIndex(id=>status(id)?.ok==null);go(a<0?S.ids.length:a)}

function beginHistorySession(){sessionStart=Date.now();sessionMode=S.mode;sessionSubject=S.subject;sessionSeen=new Set();startTrackSession()}

function historySnapshot(id){
 const v=status(id)||{}
 return {id,pick:v.pick,d:Array.isArray(v.d)?v.d.slice():[],ok:v.ok===true?true:v.ok===false?false:null,open:!!v.open}
}
function recordHistory(reason){
 if(!sessionStart||!sessionSeen.size)return
 let ok=0,err=0,answered=0
 for(const id of sessionSeen){const v=status(id);if(v?.open)answered++;if(v?.ok===true)ok++;else if(v?.ok===false)err++}
 if(!answered)return
 const items=[...sessionSeen].map(historySnapshot).filter(x=>x.open||x.ok!==null)
 const entry={time:sessionStart,subject:sessionSubject,mode:sessionMode,p:S.p||'',t:S.t||'',ids:S.ids.slice(),pos:S.pos,answered,total:S.ids.length,ok,err,accuracy:Math.round(100*ok/answered),reason,items}
 const oldIndex=activeHistoryRecord?S.h.indexOf(activeHistoryRecord):-1
 if(oldIndex>=0)S.h[oldIndex]=entry;else S.h.unshift(entry)
 activeHistoryRecord=null;finishTrack(ok,err,answered);S.h=S.h.slice(0,50);save();sessionStart=0;sessionSeen=new Set()
}
function historyIsComplete(x){if((x.answered||0)>=(x.total||0))return true;const items=Array.isArray(x.items)?x.items:[];return !!x.total&&items.length>=x.total&&items.every(v=>v.open||v.ok!==null)}
function historyQuestion(a,r){
 let q=escapeHTML(a.q),body=''
 if(a.bl){let n=0;q=q.replaceAll('____',()=>'<span class="historyBlank">'+escapeHTML(r.d?.[n++]||'未填写')+'</span>')}
 if(a.o?.length)body='<div class="historyOptions">'+a.o.map((o,i)=>{const c=i===a.right?'correct':i===r.pick?'selected':'';const mark=i===a.right?'✓':i===r.pick?'你的答案':'';return '<div class="historyOption '+c+'"><b>'+((a.letters||letters)[i])+'</b>'+escapeHTML(o)+(mark?'<span>'+mark+'</span>':'')+'</div>'}).join('')+'</div>'
 else if(!a.bl)body='<div class="historyResponse"><b>我的作答</b><p>'+escapeHTML(r.d?.[0]||'未填写')+'</p></div>'
 const state=r.ok===true?'已答对':r.ok===false?'已答错':'已查看'
 return '<article class="record panel historyQuestion"><div class="meta spread"><div class="row"><span class="tag">'+escapeHTML(a.kind)+'</span><span>'+escapeHTML(loc(a))+'</span></div><span class="historyState '+(r.ok===false?'bad':'')+'">'+state+'</span></div><h3>'+q+'</h3>'+graphic(a.pic)+body+'<div class="historyAnswer"><b>答案与解析</b>'+solution(a)+'</div></article>'
}
function showHistoryDetail(index){
 const h=Array.isArray(S.h)?S.h:[],x=h[index]
 if(!x){historyDetail=null;return showHistory()}
 historyView=true;historyDetail=index;topbar()
 const items=Array.isArray(x.items)?x.items:[],cards=items.map(v=>db[v.id]?historyQuestion(db[v.id],v):'').join('')
 $('root').innerHTML='<section class="book"><div class="spread booktop"><div><h1>本次练习详情</h1><small>'+escapeHTML(subjects[x.subject]||x.subject||'未知科目')+' · '+escapeHTML(modes[x.mode]||x.mode)+' · '+new Date(x.time).toLocaleString()+'</small></div></div><div class="panel bookinfo"><b>只读查看</b>　已完成的答案和判定不会在这里修改。　答题 '+x.answered+' / '+x.total+' 题，答对 '+x.ok+' 题，答错 '+x.err+' 题</div>'+(cards||'<section class="panel empty"><h2>没有保存答题明细</h2><p class="muted">这条记录是在启用详情保存前生成的，只保留了统计信息。</p></section>')+'</section>'
}
function continueHistory(index){
 const h=Array.isArray(S.h)?S.h:[],x=h[index]
 if(!x)return
 S.subject=x.subject||'motor';S.mode=x.mode||'seq';S.p=x.p||'';S.t=x.t||'';book=false;historyView=false;historyDetail=null;session={}
 const savedIds=Array.isArray(x.ids)?x.ids.filter(id=>db[id]):[]
 if(savedIds.length)S.ids=savedIds.slice();else buildQueue()
 const target=S.mode==='wrong'?session:S.r,completed=new Set()
 for(const item of Array.isArray(x.items)?x.items:[]){if(!db[item.id])continue;target[item.id]={open:!!item.open,d:Array.isArray(item.d)?item.d.slice():[],pick:Number.isInteger(item.pick)?item.pick:undefined,ok:typeof item.ok==='boolean'?item.ok:undefined};if(item.open||item.ok!==null)completed.add(item.id)}
 if(S.mode!=='wrong')for(const id of S.ids)if(!completed.has(id))delete S.r[id]
 const next=S.ids.findIndex(id=>!target[id]?.open);S.pos=next>=0?next:Math.max(0,Math.min(S.ids.length-1,Number.isInteger(x.pos)?x.pos:0))
 activeHistoryRecord=x;beginHistorySession();for(const id of completed)sessionSeen.add(id);save();show()
}
function showHistoryLegacy(){
 topbar()
 const h=Array.isArray(S.h)?S.h:[], total=h.reduce((n,x)=>n+(x.answered||0),0),right=h.reduce((n,x)=>n+(x.ok||0),0)
 const cards=h.map((x,i)=>'<article class="record panel historyRecord"><div class="spread"><div><b class="tag">'+escapeHTML(subjects[x.subject]||x.subject||'未知科目')+' · '+escapeHTML(modes[x.mode]||x.mode)+'</b><small>　'+new Date(x.time).toLocaleString()+'</small></div>'+btn('showHistoryDetail('+i+')','查看本次答题','sm primary','book')+'</div><h3>答题 '+x.answered+' / '+x.total+' 题　·　答对 '+x.ok+' 题　·　答错 '+x.err+' 题</h3><div class="muted">正确率 '+x.accuracy+'%　'+escapeHTML(x.reason||'')+'</div></article>').join('')
 $('root').innerHTML='<section class="book"><div class="spread booktop"><div><h1>练习记录</h1><small>记录保存在当前浏览器</small></div><div class="row">'+btn('clearHistory()','清空记录','danger')+'</div></div><div class="panel bookinfo"><b>累计练习 '+h.length+' 次</b>　电机与拖动 '+h.filter(x=>x.subject==='motor').length+' 次　PLC '+h.filter(x=>x.subject==='plc').length+' 次　累计答题 '+total+' 题　累计答对 '+right+' 题'+(total?'　累计正确率 '+Math.round(100*right/total)+'%':'')+'</div>'+(cards||'<section class="panel empty"><h2>还没有练习记录</h2><p class="muted">完成几道题后，记录会显示在这里。</p></section>')+'</section>'
}

function openHistory(){recordHistory('查看记录');historyView=true;historyDetail=null;show();window.scrollTo(0,0)}
function closeHistory(){historyView=false;historyDetail=null;beginHistorySession();show();window.scrollTo(0,0)}
function clearHistory(){if(!confirm('清空全部练习记录？'))return;S.h=[];save();showHistory()}
function showHistory(){
 topbar()
 const h=Array.isArray(S.h)?S.h:[], total=h.reduce((n,x)=>n+(x.answered||0),0),right=h.reduce((n,x)=>n+(x.ok||0),0)
 const cards=h.map((x,i)=>{const action=historyIsComplete(x)?'':btn('continueHistory('+i+')','继续练习','sm primary','next');return '<article class="record panel historyRecord"><div class="spread"><div><b class="tag">'+escapeHTML(subjects[x.subject]||x.subject||'未知科目')+' · '+escapeHTML(modes[x.mode]||x.mode)+'</b><small>　'+new Date(x.time).toLocaleString()+'</small></div><div class="row">'+action+btn('showHistoryDetail('+i+')','查看本次答题','sm plain','book')+'</div></div><h3>答题 '+x.answered+' / '+x.total+' 题　·　答对 '+x.ok+' 题　·　答错 '+x.err+' 题</h3><div class="muted">正确率 '+x.accuracy+'%　'+escapeHTML(x.reason||'')+'</div></article>'}).join('')
 $('root').innerHTML='<section class="book"><div class="spread booktop"><div><h1>练习记录</h1><small>记录保存在当前浏览器</small></div><div class="row">'+btn('clearHistory()','清空记录','danger')+'</div></div><div class="panel bookinfo"><b>累计练习 '+h.length+' 次</b>　电机与拖动 '+h.filter(x=>x.subject==='motor').length+' 次　PLC '+h.filter(x=>x.subject==='plc').length+' 次　累计答题 '+total+' 题　累计答对 '+right+' 题'+(total?'　累计正确率 '+Math.round(100*right/total)+'%':'')+'</div>'+(cards||'<section class="panel empty"><h2>还没有练习记录</h2><p class="muted">完成几道题后，记录会显示在这里。</p></section>')+'</section>'
}
function show(){
 if(historyView)return historyDetail===null?showHistory():showHistoryDetail(historyDetail)
 if(book)return showBook()
 topbar()
 const a=current(),none=!a
 let emptyMsg=S.t||S.p?'当前筛选下没有题目':S.mode=='fav'?'还没有收藏题目':'暂时没有错题'
 let tip=S.mode=='wrong'?'本轮保留已答题，答对后会从下轮移除。':S.mode=='random'?'已去重 · 共 '+S.ids.length+' 题':'共 '+S.ids.length+' 题'
 $('root').innerHTML='<div class="spread tool"><div class="row">'+filters(S.p,S.t)+'<span class="wide muted sm">'+tip+'</span></div><div class="row">'+(a?btn('nextBlank()','找未答','plain')+btn('restart()','重练本组','plain','reload'):'')+'</div></div>'+(none?empty(emptyMsg,S.p||S.t?'试试调整试卷或题型。':S.mode=='fav'?'点击题目旁的星标即可收藏。':'答错或自评为没掌握的题目会出现在这里。',btn("mode('seq')",'全部练习','primary')+((S.p||S.t)?btn("pick('','')",'清除筛选'):'')):'<div class="layout">'+(done?after():test(a))+side()+'</div>')+'<div class="fine spread"><span>在线练习中心　·　电机与拖动 + PLC　·　题目和记录按科目独立保存</span><span>'+btn('help()','使用说明与进度备份','plain','info')+'</span></div>'
 let c=document.querySelector('.dots .current');if(c){let b=c.parentElement;b.scrollTop=Math.max(0,Math.floor((c.offsetTop-b.offsetTop-85)/42)*42)}
}

function openBook(){brief=false;scrollBack=scrollY;bp=S.p;bt=S.t;query='';book=true;show();window.scrollTo(0,0)}
function closeBook(){book=false;show();window.scrollTo(0,scrollBack)}
function practice(id){book=false;S.subject=db[id].subject||'motor';S.p=String(db[id].p);S.mode='seq';S.t='';buildQueue();go(S.ids.indexOf(id))}
function showBook(){
 topbar()
 $('root').innerHTML='<section class="book"><div class="spread booktop"><div><h1>'+subjectName()+' · 参考答案</h1><small>'+subjectCount(db)+' 道题　含答案与解析</small></div><div class="row">'+btn('window.print()','打印当前结果','primary')+'</div></div><div class="row booktools">'+filters(bp,bt,true)+'<input type="search" id="search" aria-label="搜索" placeholder="搜索题目、选项或解析" value="'+escapeHTML(query)+'" oninput="query=this.value;renderResults()">'+btn('clearFilters()','全部')+'<b id="count" class="green"></b><button class="sm" onclick="brief=!brief;this.textContent=brief?&quot;显示解析&quot;:&quot;仅看答案&quot;;renderResults()">'+(brief?'显示解析':'仅看答案')+'</button></div><div class="panel bookinfo">按 '+subjectName()+' 题序整理，题目提供参考答案与解析。答案仅供学习参考。</div><div id="results"></div></section>'
 renderResults()
}
function clearFilters(){bp=bt=query='';showBook();window.scrollTo(0,0)}
function showDetail(id){
 brief=false;showBook()
 document.getElementById('r'+id).scrollIntoView({block:'start'})
}
function renderResults(){
 let q=query.toLowerCase().trim(),a=all(bp,bt).filter(x=>[x.q,x.answer,x.why,...x.o,loc(x)].join(' ').toLowerCase().includes(q))
 $('count').textContent=a.length+' 题'
 if(brief&&a.length){
  let last=''
  $('results').innerHTML='<div class="panel quick">'+a.map(x=>{
   let k=x.p+x.t,head=k===last?'':'<h3>第 '+x.p+' 套 · '+x.sec+'、'+x.kind+'</h3>';last=k
   let text=x.t=='判'?(x.right===0?'√':'×'):x.t=='选'?(x.id=='2选12'?'图 B、图 A':(x.letters||letters)[x.right]):x.answer
   return head+'<button class="'+(x.o.length?'tiny':'full')+'" onclick="showDetail(\''+x.id+'\')"><small>'+x.no+'</small><b>'+escapeHTML(text)+'</b>'+(x.note?'<span class="flag">条件</span>':'')+'</button>'
  }).join('')+'</div>'
  window.scrollTo(0,0);return
 }
 $('results').innerHTML=a.map(x=>'<article id="r'+x.id+'" class="record panel"><div class="spread"><b class="tag">'+loc(x)+'</b>'+(standalone?'':btn("practice('"+x.id+"')",'去练习','sm plain','next'))+'</div><h3>'+escapeHTML(x.q)+'</h3>'+graphic(x.pic)+(x.t=='选'?'<div class="oplist">'+x.o.map((o,i)=>'<span>'+(x.letters||letters)[i]+'　'+(x.opics?'<img alt="'+o+'" src="'+x.opics[i]+'">':escapeHTML(o))+'</span>').join('')+'</div>':'')+'<div class="answer"><small>参考答案</small></div>'+solution(x)+'</article>').join('')||empty('未找到匹配题目','可清除筛选，或改用较短的关键词。',btn('clearFilters()','显示全部'))
 window.scrollTo(0,0)
}
function help(){
 $('pop').innerHTML='<h2>练习说明</h2><p>程序包含“电机与拖动”和“PLC”两门科目。顶部切换科目后，题目、答题卡、错题本、收藏、随机队列和练习记录都会按科目独立处理。</p><p>顺序练习包含当前科目的全部题型。PLC 随机练习默认只抽取选择题和判断题，同一轮不会重复。答错会进入当前科目的错题本。</p><p>每次练习的答题数、正确数、正确率和练习类型会保存到“练习记录”。记录只保存在当前浏览器，清理浏览器数据后会丢失。</p><p class="muted sm">原文件未附独立答案表，选择题和判断题答案按 PLC 基础知识整理。请以任课教师公布的答案为最终依据。程序无需联网。</p><div class="row">'+btn('backup()','导出进度')+btn("document.querySelector('dialog').close()",'关闭','primary')+'</div>'
 $('pop').showModal()
}
function backup(){
 let url=URL.createObjectURL(new Blob([JSON.stringify({version:key,r:S.r,w:S.w,f:S.f,h:S.h})],{type:'application/json'})),el=document.createElement('a')
 el.href=url;el.download='电机与拖动-PLC-进度备份.json';el.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function restoreFile(el){
 if(!el.files[0])return
 try{
 let x=JSON.parse(await el.files[0].text()),valid=o=>o&&typeof o=='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>Object.hasOwn(db,k))
 if(x.version!==key||![x.r,x.w,x.f].every(valid))throw Error()
 let r={}
 for(let [id,a] of Object.entries(x.r)){
 if(!a||typeof a!='object'||a.d&&(!Array.isArray(a.d)||!a.d.every(s=>s==null||typeof s=='string')))throw Error()
 r[id]={open:!!a.open,d:a.d,pick:Number.isInteger(a.pick)?a.pick:undefined,ok:typeof a.ok=='boolean'?a.ok:undefined}
 }
 if(confirm('导入后将替换本机作答、错题和收藏记录，确定导入？')){S.r=r;S.f=x.f;S.w=x.w;S.h=Array.isArray(x.h)?x.h:[];S.randomRounds={};$('pop').close();mode('seq')}
 }catch{alert('备份文件无法识别。请选择本程序导出的 JSON 文件。')}
 el.value=''
}
window.addEventListener('pagehide',()=>recordHistory('离开页面'))
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||book||$('pop').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||!current()||done)return
 let a=current(),k=e.key
 if(k=='ArrowRight'||k=='ArrowLeft'){e.preventDefault();go(S.pos+(k=='ArrowRight'?1:-1));return}
 let i=/^[1-5]$/.test(k)?Number(k)-1:(a.letters||letters).indexOf(k.toUpperCase())
 if(i>=0&&i<a.o.length)submit(i)
})
show()



