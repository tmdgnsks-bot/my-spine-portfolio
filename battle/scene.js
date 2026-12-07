// Embedded v16 keeps its Spine runtime, inputs and CSS independent of the gallery.
const root=document.getElementById('battle');
const compact=root.classList.contains('battle-feature');
const frame=document.getElementById('battle-demo');
const status=document.getElementById('battle-status');
const viewer=document.getElementById('work-viewer');
let loaded=false,ready=false,visible=false,lastActive=null;
function activity(force=false){
 const active=visible&&!document.hidden&&!viewer?.open;
 if(loaded&&(force||active!==lastActive)){lastActive=active;frame.contentWindow?.postMessage({type:'portfolio:battle-visibility',active},location.origin);}
}
function load(){if(loaded)return;loaded=true;status.textContent='전투 데모를 불러오는 중…';frame.src=frame.dataset.src;}
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||event.source!==frame.contentWindow||!event.data)return;
 const data=event.data;
 if(!compact&&data.type==='battle:resize'&&Number.isFinite(data.height)&&data.height>=200&&data.height<=2400)frame.style.height=Math.ceil(data.height)+'px';
 if(data.type==='battle:ready'){ready=true;status.textContent='화면 클릭 · 방향키 이동 / 점프 · A 공격 · D 스킬';activity(true);}
 if(data.type==='battle:audio'){document.getElementById('battle-audio').textContent=data.enabled?'음소거':'소리 켜기';document.getElementById('battle-audio').setAttribute('aria-pressed',String(data.enabled));}
 if(data.type==='battle:error')status.textContent='데모를 불러오지 못했습니다. 아래 새 탭 링크로 다시 열어 주세요.';
});
frame.addEventListener('load',()=>activity(true));
function observe(){if('IntersectionObserver' in window){
 const loader=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){load();loader.disconnect();}},{rootMargin:'300px'});loader.observe(root);
 new IntersectionObserver(entries=>{const e=entries[0];visible=e.isIntersecting&&e.intersectionRect.height>=Math.min(160,e.boundingClientRect.height/4);activity();},{threshold:[0,.05,.1,.2,.5,1]}).observe(frame);
}else{visible=true;load();}}
if(document.readyState==='complete')observe();else window.addEventListener('load',observe,{once:true});
if(compact)load();
document.addEventListener('visibilitychange',()=>activity());
if(viewer)new MutationObserver(()=>activity()).observe(viewer,{attributes:true,attributeFilter:['open']});
document.getElementById('battle-focus').addEventListener('click',()=>{load();frame.focus();if(ready)status.textContent='← → 이동 · ↑ 점프 · A 공격 · D 스킬 · R 초기화';});
document.getElementById('battle-fullscreen').addEventListener('click',async()=>{load();try{if(frame.requestFullscreen)await frame.requestFullscreen();else throw Error('unsupported');}catch{status.textContent='전체 화면을 지원하지 않습니다. 아래 새 탭 링크를 이용해 주세요.';}});
window.addEventListener('pagehide',()=>{visible=false;activity();});

for(const [id,action] of [['battle-reset','reset'],['battle-audio','audio']])document.getElementById(id).addEventListener('click',()=>{load();frame.contentWindow?.postMessage({type:'portfolio:battle-action',action},location.origin);});
