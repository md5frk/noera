const $=q=>document.querySelector(q),main=$('main'),get=(k,d)=>{try{return JSON.parse(localStorage.getItem('noera-'+k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem('noera-'+k,JSON.stringify(v))}catch{}}
const saved=get('saved',[]),done=get('done',[]),pos=get('positions',{}),lang=$('#lang')
lang.value=get('language','uk')
const t=(u,e)=>lang.value==='uk'?u:e
const icons={home:'M4 4h4v16H4z M11 4v16 M15 5l4-1 3 15-4 1z',save:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',next:'M3 12h17m-6-6 6 6-6 6',check:'M4 12l5 5L20 6'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const titles=['Вуглеводні','Спирти й етанова кислота','Амінокислоти','Будова та ізомерія','Карбон-карбонові зв’язки','Масові частки елементів','Алкани','Алкени та алкіни','Густина й молярна маса','Арени. Бензен','Продукти реакції','Застосування вуглеводнів','Шпаргалка','Рівняння горіння','Самоперевірка']
const pages=['4–7','8–12','12–14','15–19','19–22','23–25','28–35','36–39','40–44','45–49','50–53','53–57']
function markdown(s){
 let pre=false,table=false,list='',html=''
 const end=()=>{if(table)html+='</table></div>';table=false;if(list)html+='</'+list+'>';list=''}
 for(let line of s.split('\n')){
 if(line.startsWith('```')){end();html+=pre?'</pre>':'<pre>';pre=!pre;continue}
 if(pre){html+=line+'\n';continue}
 let a=line.trim().replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
 if(a.startsWith('|')){if(a.includes('---'))continue;let tag=table?'td':'th';if(!table){end();html+='<div class="tablewrap"><table>';table=true}
 html+='<tr>'+a.slice(1,-1).split('|').map(v=>'<'+tag+'>'+v+'</'+tag+'>').join('')+'</tr>';continue}
 let kind=/^\d+\. /.test(a)?'ol':a.startsWith('- ')?'ul':''
 if(kind){if(kind!==list){end();list=kind;html+='<'+kind+'>'}html+='<li>'+a.replace(/^(\d+\.|-) /,'')+'</li>';continue}
 end();if(!a)continue
 if(a.startsWith('### '))html+='<h3>'+a.slice(4)+'</h3>'
 else if(a.startsWith('## '))html+='<h2>'+a.slice(3).replace(/^\d+\. /,'')+'</h2>'
 else if(a.startsWith('~'))html+='<div class="eq">'+a.slice(1)+'</div>'
 else html+='<p'+(a.includes('→')||a.includes('⇄')?' class="reaction"':'')+'>'+a+'</p>'
 }end();return html.replace('<h3>Відповіді</h3>','<details><summary>Відповіді</summary>')+(html.includes('Відповіді</h3>')?'</details>':'')
}
let groups,all,active,scrollKey
const label=(g)=>[t('Хімія','Chemistry'),t('Англійська','English'),t('Граматика','Grammar'),t('Економіка','Economics')][g]
function library(){
 groups=[chem.map(([title,s],i)=>({id:'chem/'+(i+1),title,short:titles[i],body:markdown(s),section:i<3?'Повторення':i<6?'Будова сполук':i<12?'Вуглеводні':'Додатково'})),
 topics.flatMap((topic,i)=>topic[5].map((l,j)=>{let u=ukrainianTopics[i][2][j],r=[[2,7],[8,10],[12,12],[1,1],[13,13],[11,11]][i][j]
 return {id:i+'/'+j,title:t(u[0],l[0]),section:t(ukrainianTopics[i][0],topic[0]),body:'<p>'+t(u[1],l[1])+'</p><blockquote>'+l[2]+'</blockquote><p>'+t(u[3],l[6])+'</p><h2>'+t('У довіднику','Further reading')+'</h2><a class="row" href="#guide/'+r+'">'+guide[r][0]+icon('next')+'</a>'}})),
 guide.map(([title,body],i)=>({id:'guide/'+i,title:t(title,englishGuideTitles[i]||title),body:body.replace(/<p>\*<em>(.*?)<\/em>(.*?)\*\*\*<\/p>/g,'<h3>$1$2</h3>'),section:t('Довідник','Reference')}))]
 groups.push(economicsCourse())
 all=groups.flatMap((g,k)=>g.map((x,i)=>Object.assign(x,{g:k,i})))
}
const find=id=>all.find(x=>x.id===id)
function row(x){return '<a class="row" href="#'+x.id+'"><small>'+label(x.g)+' · '+(x.i+1)+'</small><span>'+x.title+'</span>'+icon(done.includes(x.id)?'check':'next')+'</a>'}
function chalkCover(g){
 const grain='<svg class="paper" width="100%" height="100%"><defs><filter id="dust'+g+'"><feTurbulence type="fractalNoise" baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter><filter id="chalk'+g+'" x="-30%" y="-40%" width="160%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".36" numOctaves="3" seed="7" result="tooth"/><feDisplacementMap in="SourceGraphic" in2="tooth" scale="2.8" xChannelSelector="R" yChannelSelector="G"/></filter></defs><rect width="100%" height="100%" filter="url(#dust'+g+')"/></svg>'
 const flecks='<svg class="flecks" viewBox="0 0 320 150"><path d="M64 85q5-1 6-10 0 9 6 10-6 0-6 9-1-8-6-9M243 37q6 0 7-9 0 8 6 9-6 0-7 8 0-7-6-8M260 99l1 5m-3-2 6-1M87 42l1 5m-3-2 6-1"/><path stroke-width="3" d="M52 63h.3M234 110h.2M270 67h.1M97 116h.2"/></svg>'
 const paths=(d,w=2)=>'<path d="'+d+'" stroke-width="'+w+'"/><path d="'+d+'" stroke-width="'+(w*.56)+'" opacity=".58" transform="translate(1.1 -.8)"/>'
 const orbit='M72 0C72 14 36 25 -2 24S-73 15 -72 0C-71 -15 -33 -25 3 -24S72 -14 72 0Z'
 const atom='<svg class="atom" viewBox="0 0 180 120"><g transform="translate(90 60)">'+[0,60,-60].map(a=>'<g transform="rotate('+a+')">'+paths(orbit,1.65)+'</g>').join('')+'<circle r="8" fill="currentColor"/><circle class="electron" cx="0" cy="0" transform="translate(66 9.59)" r="4.3" fill="currentColor"/></g></svg>'
 const upper='M5 72Q19 45 40 8Q43 31 52 71M15 51Q32 47 49 47M1 73L13 71M43 72L59 70'
 const lower='M49 36Q40 27 26 36C9 47 7 74 20 72Q34 71 48 35Q38 68 45 71Q50 74 58 62'
 function letter(big){return '<b><svg viewBox="0 0 64 86">'+paths(big?upper:lower,3.6)+paths(big?'M41 13Q43 43 49 70M43 27L53 69':'M46 39Q30 72 44 72M28 34Q8 48 16 68',2.4)+'</svg></b>'}
 const letters='<i class="cases"><span>'+letter(true)+letter(false)+'</span><span>'+letter(false)+letter(true)+'</span></i>'
 const feather='M44 103Q72 68 135 18Q103 18 79 41L78 53L74 46Q56 65 57 88Q88 84 105 64L93 65L111 58Q129 34 135 18'
 const barbs='M61 82l3-16M65 78l4-20M71 73l3-18M77 67l12-31M83 62l14-31M90 56l18-28M100 48l20-24M68 79l23-9M75 73l19-8M83 66l25-12M90 59l24-12M96 52l24-12M103 46l19-11M110 40l16-10'
 const pen='<svg class="quill" viewBox="-68 0 316 120"><path class="ink" pathLength="1" d="M44 103Q74 101 112 105T151 102"/><g class="nib">'+paths(feather,2.5)+paths(barbs,1.65)+'</g></svg>'
 return grain+flecks+'<div class="sketch" style="filter:url(#chalk'+g+')">'+[atom,letters,pen,'<svg class="growth" viewBox="0 0 180 120">'+paths('M32 15L31 98L151 97M45 92V74H61V92M77 92V60H93V92M109 92V45H125V92',2)+'<path class="growth-line" pathLength="1" stroke-dasharray="1" stroke-width="3" d="M41 62Q75 54 95 39T142 13L129 12M142 13L138 25"/></svg>'][g]+'</div>'
}
function cover(g){
 let a=groups[g],n=g>=2?a.length:12,x=find(get('last'+g,''))||a[0],count=a.slice(0,n).filter(y=>done.includes(y.id)).length
 return '<a class="card g'+g+'" href="#'+x.id+'"><div class="art" aria-hidden="true"><span class="edition">0'+(g+1)+'</span>'+chalkCover(g)+'</div><small>'+[t('10 клас · 12 параграфів','Grade 10 · 12 chapters'),t('12 уроків','12 lessons'),t('Довідник','Reference')+' · '+n,t('ОК 15–26 · 9 тем','Units 15–26 · 9 topics')][g]+'</small><h2>'+[t('Органічна хімія','Organic chemistry'),t('Англійська мова','English language'),t('Граматика','Grammar'),t('Економіка','Economics')][g]+'</h2><div class="line"><b style="width:'+100*count/n+'%"></b></div><div class="foot">'+count+' / '+n+icon('next')+'</div></a>'
}
function home(){
 let last=find(get('last',''))
 main.innerHTML='<div class="home"><section class="hero"><div><small>'+icon('book')+t('Особиста бібліотека','Personal library')+'</small><h1>'+t('Що почитаємо?','What shall we read?')+'</h1><p>'+t('Хімія, англійська й економіка у твоєму темпі.','Chemistry, English and economics at your own pace.')+'</p><a class="primary" href="#'+(last?.id||'chem/1')+'">'+(last?t('Продовжити','Resume')+' · '+(last.short||last.title):t('Почати з хімії','Start chemistry'))+icon('next')+'</a></div>'+'<div class="scene">'+$('#drawing').innerHTML+'<b>✦</b><b>✦</b></div>'+'</section><div class="course-heading"><h2>'+t('Мої курси','My courses')+'</h2><button id="motion"></button></div><div class="cards">'+[0,1,2,3].map(cover).join('')+'</div></div>'
 watchCovers()
}
function reader(x){
 active=x;put('last',x.id);put('last'+x.g,x.id)
 let a=groups[x.g],next=a[x.i+1],prev=a[x.i-1]
 main.innerHTML='<div class="layout"><aside><select id="course" aria-label="Course">'+groups.map((g,i)=>'<option value="'+i+'" '+(x.g===i?'selected':'')+'>'+label(i)+'</option>').join('')+'</select>'+a.map((y,i)=>(a[i-1]?.section!==y.section?'<small>'+y.section+'</small>':'')+'<a href="#'+y.id+'" class="'+(y===x?'current':'')+'"><span>'+(done.includes(y.id)?'✓':String(i+1).padStart(2,'0'))+'</span>'+(y.short||y.title)+'</a>').join('')+'</aside><article><div class="tools"><button id="contents">'+icon('book')+t('Зміст','Contents')+'</button><small>'+label(x.g)+' / '+(x.i+1)+'</small><button id="size">Aa</button><button id="save" aria-label="'+t('Закладка','Bookmark')+'">'+icon('save')+'</button></div><h1>'+x.title+'</h1><div class="meta">'+(x.g===0?'М. Савчин · 10 клас · 2018 '+(pages[x.i]?' · с. '+pages[x.i]:'')+'  ·  ':x.g===3?x.section+' · ':x.g===2?'Українською · ':'')+Math.max(1,Math.ceil(x.body.replace(/<[^>]+>/g,' ').split(/\s+/).length/170))+t(' хв читання',' min read')+'</div><div class="prose" lang="'+(x.g===1?lang.value:'uk')+'">'+x.body+'</div><footer><button id="mark"></button><div class="foot">'+(prev?'<a href="#'+prev.id+'">← '+t('Назад','Back')+'</a>':'')+'<a class="primary" href="#'+(next?.id||'home')+'">'+(next?t('Далі','Next'):t('Бібліотека','Library'))+icon('next')+'</a></div></footer></article><div id="meter"></div></div>'
 $('#course').onchange=e=>location.hash=get('last'+e.target.value,groups[e.target.value][0].id)
 $('#contents').onclick=()=>main.classList.toggle('open')
 $('aside').onclick=e=>{if(e.target.closest('a'))main.classList.remove('open')}
 function toggle(el,arr,key){let b=$(el);function refresh(){let on=arr.includes(x.id);b.setAttribute('aria-pressed',on);if(key==='done'){b.textContent=on?t('✓ Прочитано','✓ Read'):t('Позначити прочитаним','Mark as read');$('.current span').textContent=on?'✓':String(x.i+1).padStart(2,'0')}}refresh();b.onclick=()=>{let i=arr.indexOf(x.id);if(i<0)arr.push(x.id);else arr.splice(i,1);put(key,arr);refresh()}}
 toggle('#save',saved,'saved');toggle('#mark',done,'done')
 const resize=n=>{$('.prose').style.fontSize=n+'px';put('size',n)}
 resize(get('size',19));$('#size').onclick=()=>resize(({17:19,19:22,22:17})[get('size',19)]||19)
 $('aside').scrollTop=Math.max(0,$('.current').offsetTop-235)
}
let covers
function render(){
 covers?.disconnect()
 active=null;main.className='';library()
 document.documentElement.lang=lang.value
 let k=location.hash.slice(1)||'home';if(k==='guide')k='guide/0';k=k.replace(/^lesson\//,'').replace(/^topic\/(\d+)$/,'$1/0')
 $('nav').innerHTML='<a href="#home">'+icon('home')+t('Бібліотека','Library')+'</a><a href="#notebook">'+icon('save')+t('Закладки','Bookmarks')+'</a>'
 $('#search').innerHTML=icon('search')+'<span>'+t('Пошук','Search')+'</span>';$('#search').ariaLabel=t('Пошук','Search')
 if(find(k))reader(find(k));else if(k==='notebook')main.innerHTML='<div class="home"><h1>'+t('Закладки','Bookmarks')+'</h1>'+(saved.map(find).filter(Boolean).reverse().map(row).join('')||t('Натисни значок закладки в уроці, щоб зберегти його тут.','Use the bookmark icon in a lesson to save it here.'))+'</div>';else home()
 $('#menu').hidden=!active
 $('#focus').hidden=!active
 document.body.classList.toggle('reading',!!active)
 document.body.classList.toggle('focused',!!active && get('focused',false))
 focusLabel()
 $('nav a').classList.toggle('selected',!active&&k!=='notebook')
 $('nav a:last-child').classList.toggle('selected',k==='notebook')
 document.title='Noera · '+(active?.title||t('Бібліотека','Library'))
 window.scrollTo(0,active?pos[k]||0:0);scrollKey=active?.id;meter()
}
function meter(){if(active)$('#meter').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%'}
function focusLabel(){
 let on=document.body.classList.contains('focused'),el=$('#focus')
 el.title=el.ariaLabel=on?t('Показати зміст','Show contents'):t('Зосереджене читання','Focus mode')
 el.setAttribute('aria-pressed',on)
}
$('#focus').onclick=()=>{put('focused',document.body.classList.toggle('focused'));focusLabel()}
history.scrollRestoration='manual'
window.onscroll=()=>{meter();if(scrollKey)pos[scrollKey]=scrollY}
window.onpagehide=()=>put('positions',pos)
window.onhashchange=()=>{put('positions',pos);render()}
lang.onchange=()=>{put('language',lang.value);render()}
const dlg=$('dialog'),input=$('input')
function results(){const q=input.value.trim().toLowerCase().replace(/[₀-₉]/g,c=>c.charCodeAt(0)-8320),matches=all.filter(x=>(x.title+' '+x.body.replace(/<[^>]*>/g,' ')).toLowerCase().replace(/[₀-₉]/g,c=>c.charCodeAt(0)-8320).includes(q));$('dialog section').innerHTML=matches.map(row).join('')||t('Нічого не знайдено','No results')}
input.oninput=results;$('#search').onclick=()=>{input.placeholder=t('Тема, слово або формула…','Topic, keyword or formula…');input.value='';results();dlg.showModal();input.focus()}
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('a,#close'))dlg.close()}
document.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}if(e.key==='Escape')main.classList.remove('open')}
$('#menu').onclick=()=>active?main.classList.toggle('open'):location.hash='notebook'
render()

// Keep animation clocks paused while a cover is off screen.
function watchCovers(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const control=$('#motion')
 const desktop=matchMedia('(any-hover: hover)').matches
 control.hidden=desktop
 const enabled=()=>get('coverMotion',!reduced.matches)
 function labelMotion(){
  const on=enabled()
  control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(on?'<path d="M8 5v14M16 5v14" stroke-width="3"/>':'<path fill="currentColor" d="M7 4l12 8-12 8z"/>')+'</svg>'+(on?t('Зупинити анімації','Pause animations'):t('Увімкнути анімації','Play animations'))
  control.title=!on&&reduced.matches?t('У системі зменшено рух. Увімкнути лише для карток Noera.','Reduced motion is active. Enable for Noera cards only.'):control.textContent
 }
 labelMotion()
 control.onclick=()=>{
  put('coverMotion',!enabled())
  labelMotion()
  document.querySelectorAll('.card').forEach(card=>card.syncMotion(card.inView))
 }
 const introEnd=$('#splash').getAnimations().some(a=>a.playState==='running')?1760:0
 covers=new IntersectionObserver(entries=>{
  for(const e of entries)e.target.syncMotion(e.isIntersecting)
 },{threshold:0})
 document.querySelectorAll('.card').forEach((card,index)=>{
  let running=[]
  function play(wait){
   const animate=(node,frames,duration,delay=0,easing='cubic-bezier(.32,0,.2,1)')=>{
    const cycle=index===2?5800:duration
    if(index===2){
     frames=frames.map((f,i)=>({...f,offset:(f.offset??i/(frames.length-1))*duration/cycle}))
     frames.push({...frames.at(-1),offset:1})
    }
    running.push(node.animate(frames,{duration:cycle,iterations:desktop?(index===0&&duration===2350?2:1):Infinity,delay:wait+delay,easing}))
   }
   const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
   const lights=card.querySelector('.flecks')
   animate(lights,[{opacity:.76},{opacity:.22},{opacity:1},{opacity:.76}],2100)
   if(index===0){
    const dot=card.querySelector('.electron')
    const track=card.querySelector('.atom path')
    const distance=track.getTotalLength()
    animate(dot,sample(100,t=>{
     const point=track.getPointAtLength(distance*((t+.045)%1))
     return {transform:'translate('+point.x+'px,'+point.y+'px)'}
    }),4700,0,'linear')
    animate(card.querySelector('circle'),[{transform:'scale(1)'},{transform:'scale(1.17)'},{transform:'scale(1)'}],2350)
   }else if(index===1){
    // Each transition replaces exactly one glyph in a fixed-width slot.
    card.querySelectorAll('.cases span').forEach((slot,j)=>{
     const first=.25+j*.25,second=first+.5
     const visible={opacity:1,transform:'translateY(0) scale(1)'}
     const hidden={opacity:0,transform:'translateY(6px) scale(.9)'}
     ;[...slot.children].forEach((node,k)=>{
      const a=k?hidden:visible,b=k?visible:hidden
      animate(node,[{...a,offset:0},{...a,offset:first-.095},{...b,offset:first},{...b,offset:second-.095},{...a,offset:second},{...a,offset:1}].map(f=>({...f,easing:'ease-in-out'})),5200,0,'linear')
     })
    })
   }else if(index===3){
    const trace=card.querySelector('.growth-line')
    animate(trace,[{strokeDashoffset:1},{strokeDashoffset:0,offset:.68},{strokeDashoffset:0}],2450)
   }else{
    const ink=card.querySelector('.ink'),pen=card.querySelector('.nib'),len=ink.getTotalLength()
    animate(ink,[{strokeDashoffset:0},{strokeDashoffset:1,offset:.12},{strokeDashoffset:0}],1250,0,'linear')
    const frames=sample(70,t=>{
     const pt=ink.getPointAtLength(t*len)
     return {offset:.12+(.88*t),transform:'translate('+(pt.x-44)+'px,'+(pt.y-103)+'px) rotate('+(-12*t)+'deg)'}
    })
    frames.unshift({offset:0,transform:'translate(0px,0px) rotate(0deg)'})
    frames.forEach(f=>f.offset*=.72)
    frames.push({offset:.82,transform:'translate(85px,-10px) rotate(-16deg)',easing:'ease-in-out'},{transform:'translate(0px,0px) rotate(0deg)'})
    animate(pen,frames,1250/.72,0,'linear')
   }
  }
  if(desktop){
   const replay=()=>{
    running.forEach(animation=>animation.cancel())
    running=[]
    play(0)
   }
   card.onpointerenter=e=>{if(e.pointerType!=='touch')replay()}
   card.onfocus=()=>{if(card.matches(':focus-visible'))replay()}
   return
  }
  card.labelMotion=labelMotion
  card.syncMotion=visible=>{
   card.inView=visible
   if(!enabled()){running.forEach(a=>a.cancel());running=[];return}
   if(!visible){running.forEach(a=>a.pause());return}
   if(!running.length)play(Math.max(0,introEnd-performance.now())+index*100)
   else running.forEach(a=>a.play())
  }
  covers.observe(card)
 })
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{
 document.querySelectorAll('.card').forEach(card=>{if(!card.labelMotion)return;card.labelMotion();card.syncMotion(card.inView)})
})
// All layers share the original texture, size and registration.
{
 const emblem=document.querySelector('.logo .emblem')
 const moon=emblem.querySelector('img')
 moon.className='crescent'
 for(const name of ['spark','ray upper','ray middle','ray lower']){
  const layer=moon.cloneNode(false)
  layer.className=name
  emblem.append(layer)
 }
}
