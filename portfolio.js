const $ = selector => document.querySelector(selector);
const badges=[...document.querySelectorAll('.icons i')];
const drift=[[-.05,.09],[.04,.14],[.045,.08],[-.02,.13],[-.04,.16],[.03,.06]];

const categories=['All','Web apps','Websites','Portfolio','Social media'];
const projects=[
  ['Blu Media',4,'blu-reels','Video editing & Instagram','I edit short-form videos and manage Instagram accounts for Blu Media and Production.','Video editing · Instagram management','https://www.instagram.com/blumedia.in/reels/'],
  ['Kaumaram Prashanthi Academy',2,'academy','Education · Sole developer','I built the entire website for Kaumaram Prashanthi Academy. Families can explore programs for neurodiverse learners, find admissions information and read student success stories. Supporters can donate through the site.','React · Vite · Node.js · Express','https://kaumaramprashanthiacademy.com/'],
  ['ShopCart',1,'shopcart','Online shopping','Browse products, narrow down the catalog with search and filters, then add items to a shopping cart.','React · JavaScript · CSS','https://shopcart-steel.vercel.app/'],
  ['Blu Wellness',2,'blu','Fitness & nutrition','A responsive wellness website with service details and booking links. I used motion to guide visitors between the sections.','Next.js · Tailwind CSS · Framer Motion','https://bluwellness.in/'],
  ['Real Chat',1,'chat','Live messaging','An authenticated messaging app with instant delivery, emoji support and message management. The preview uses a sample conversation.','React · Node.js · Express · Socket.io · MySQL · JWT'],
  ['ExpertOnc',2,'expertonc','Healthcare website','A product website introducing ExpertOnc, its consultation recording tools and the early access flow. The preview features the app’s home screen.','Next.js · React · TypeScript','https://expertonc.com/'],
  ['La Bonne Vie',2,'Restaurant-','Dining & reservations','A restaurant website with menus, private dining, upcoming events and table reservations.','React · Vite · Tailwind CSS'],
  ['24K Barber',2,'24k-barber','Studio & booking','A grooming studio website with services, a gallery, customer reviews and a booking flow.','React · Vite · Tailwind CSS'],
  ['Town Barber',2,'town-barber','Local business','A responsive barbershop website with service listings, opening hours and quick access to directions and contact information.','React · React Router · Framer Motion'],
  ['My Portfolio',3,'portfolio','Interactive portfolio','A scroll-driven portfolio with a continuous SVG ribbon, filterable project gallery and interactive physics.','HTML · CSS · JavaScript · Matter.js','https://rayyanporto.vercel.app/']
];
const films=[
  ['coach','So You Just Coach?','Character transitions','0:22'],
  ['departures','Departures','Motion graphics','0:07'],
  ['vibe','The Vibe, the Place, the People','Split-screen montage','0:06'],
  ['motivation','Too Much Motivation','Gym partner comedy','0:09'],
  ['instagram','What We Do','Blu Media · Instagram','0:20','Dhc1AXGvLEB','What We Do.'],
  ['lower','When Your Trainer Says “Lower”','Comedy edit','0:11'],
  ['jump','Ready to Jump In?','Action edit','0:12','DhXBb11zKpn','Jump in?'],
  ['speed','Hyperspeed Cameraman','Fast cuts','0:25','DhMuYxivP3W','Hyper<br>speed.'],
  ['build','Let’s Build Together','Brand story','0:12','DhE9SaIPrNa','Let’s build.'],
  ['agency','What Do We Actually Do?','Kinetic type','0:19','DhH5CvbuPE9','Creative agency.'],
  ['brand','Is Your Brand Selling?','Motion graphics','0:16','DhevgHaPjD8','Is your brand selling?']
];
const modal=$('dialog');
function openProject([title,,image,,description,stack,url]){
  const demo=url?'<a class="button" href="'+url+'" target="_blank" rel="noopener">'+(image==='blu-reels'?'Watch Reels':'Visit website')+'</a>':'';
  $('dialog>div').innerHTML='<img src="assets/'+image+'.jpg" alt="'+title+' preview"><div><h3 id="projectTitle">'+title+'</h3><p>'+description+'</p><small>'+stack+'</small>'+demo+'</div>';
  modal.classList.toggle('reel',image==='blu-reels');
  if(image==='blu-reels'){
    const clip=document.createElement('video');
    clip.muted=true;
    clip.loop=true;
    clip.playsInline=true;
    clip.controls=true;
    clip.poster='reels/departures.jpg';
    clip.src='reels/departures.mp4';
    modal.querySelector('img').replaceWith(clip);
    clip.play().catch(()=>{});
  }
  modal.showModal();
}
modal.addEventListener('close',()=>{
  const clip=modal.querySelector('video');
  if(clip)clip.pause();
});
$('dialog button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
projects.forEach(project=>{
  const [title,,image,subtitle]=project;
  const card=document.createElement('button');
  if(image==='blu-reels')card.classList.add('reel');
  if(image==='academy')card.classList.add('academy');
  card.innerHTML='<img width="1100" height="660" src="assets/'+image+'.jpg" alt=""><b>'+title+'</b><small>'+subtitle+'</small>';
  card.onclick=()=>openProject(project);
  $('.grid').append(card);
});
categories.forEach((name,i)=>{
  const tab=document.createElement('button');
  tab.textContent=name;
  tab.setAttribute('aria-pressed',i===0);
  tab.onclick=()=>{
    for(const t of $('.filters').children)t.setAttribute('aria-pressed',t===tab);
    [...$('.grid').children].forEach((card,j)=>card.hidden=!!i&&projects[j][1]!==i);
    requestMeasure();
  };
  $('.filters').append(tab);
  const count=projects.filter(project=>!i||project[1]===i).length;
  $('.stats').insertAdjacentHTML('beforeend','<b>'+String(count).padStart(2,'0')+'<small>'+(i?name:'Total projects')+'</small></b>');
});

// Each curve uses local section coordinates. Cache the measured lengths on layout changes.
const line=$('#line'), tip=$('#tip'), gallery=$('.gallery');
const clamp=x=>Math.min(1,Math.max(0,x));
const sections=[...document.querySelectorAll('main>section')];
let stops=[],total=0,layout={};
const thread=$('#thread');
const instagram=document.createElement('a');
instagram.className='journey-social';
instagram.href='https://www.instagram.com/blumedia.in/reels/';
instagram.setAttribute('aria-label','Blu Media Instagram reels');
instagram.innerHTML=$('.icons i[title="Instagram"]').innerHTML.replace(/insta/g,'journeyGradient');
$('#journey').append(instagram);
// Only load silent previews when a card approaches the visible part of the gallery.
const visibleClips=new Map();
let previewTimer;
function syncPreviews(){
  const limit=matchMedia('(pointer:coarse), (max-width:900px)').matches?2:4;
  const selected=[...visibleClips].sort((a,b)=>b[1]-a[1]).slice(0,limit);
  const playing=new Set(selected.map(entry=>entry[0]));
  document.querySelectorAll('.gallery video').forEach(clip=>{
    if(!playing.has(clip)||document.hidden||document.querySelector('dialog[open]')){
      clip.pause();
      return;
    }
    if(!clip.hasAttribute('src'))clip.src=clip.dataset.src;
    if(clip.paused)clip.play().catch(()=>{});
  });
}
const previews=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.intersectionRatio>=.15)visibleClips.set(entry.target,entry.intersectionRatio);
    else visibleClips.delete(entry.target);
  }
  // Don't start decoders for cards passing through during a quick flick.
  clearTimeout(previewTimer);
  if(visibleClips.size)previewTimer=setTimeout(syncPreviews,100);
  else syncPreviews();
},{threshold:[0,.15,.5,.85]});
document.addEventListener('visibilitychange',syncPreviews);
for(const dialog of document.querySelectorAll('dialog')){
  new MutationObserver(syncPreviews).observe(dialog,{attributes:true,attributeFilter:['open']});
}
for(const index of [0,1,2,3,5]){
  const [file,title]=films[index];
  const card=document.createElement('button');
  card.innerHTML='<video muted playsinline loop preload="none" poster="reels/'+file+'.jpg" data-src="reels/'+file+'-preview.mp4"></video><small>'+title+'</small>';
  card.onclick=()=>playFilm(index);
  gallery.append(card);
  previews.observe(card.firstChild);
}
for(const [slot,image] of [[2,'blu'],[3,'Restaurant-'],[7,'academy']]){
  const project=projects.find(item=>item[2]===image);
  const card=document.createElement('button');
  card.className='wide';
  card.innerHTML='<img src="assets/'+image+'.jpg" alt=""><small>'+project[0]+'</small>';
  card.onclick=()=>openProject(project);
  gallery.insertBefore(card,gallery.children[slot]||null);
}
const galleryCards=[...gallery.children];
let loopStart,loopEnd,chartStart,chartEnd;
let dimensions='',lastGallery=-1,lastHero=-1;
function measure(){
  const w=$('main').clientWidth, h=$('#home').offsetHeight;
  const mobile=getComputedStyle($('#home')).getPropertyValue('--stacked').trim()==='1';
  const stage=$('#edits>div').clientHeight;
  // Ignore visual viewport changes from browser bars unless the page layout changed.
  const signature=[w,h,stage,mobile,thread.clientHeight,gallery.offsetHeight,
    ...sections.map(el=>el.offsetHeight),...galleryCards.map(card=>card.offsetTop),$('.metric').offsetTop,$('#results>h3').offsetTop].join(',');
  if(signature===dimensions){paint();return;}
  dimensions=signature;
  lastGallery=lastHero=-1;
  const travel=Math.max(stage*1.3,gallery.offsetHeight-stage*.45);
  $('#edits').style.height=Math.round(stage+travel)+'px';
  const scale=mobile ? .68 : 1;
  const x=mobile ? .11 : .478;
  const begin=h*scale*397/620;
  const width=w*(mobile ? .038 : .02);
  const thick=w*(mobile ? .094 : .076);
  $('.back path').setAttribute('d',mobile?'M772 -60V210 Q772 295 637 295H300 Q110 295 110 400':'M772 -60V212 Q772 294 683 294H606 Q478 294 478 400');
  // A wide fold in front of the portrait tapers into the page-long stroke.
  const startX=w*x, endX=w*.95, endY=h*1.01;
  const fold=$('#fold');
  const y=h*scale;
  fold.setAttribute('d',mobile ? [
    'M',startX-thick/2,begin,
    'C',startX-thick/2,h*.64,w*.91,h*.46,w*.92,h*.62,
    'C',w*.94,h*.73,endX-width/2,h*.83,endX-width/2,endY,
    'L',endX+width/2,endY,
    'C',w*.97,h*.82,w*.97,h*.71,w*.97,h*.60,
    'C',w*.97,h*.41,startX+thick/2,h*.57,startX+thick/2,begin,'Z'
  ].join(' ') : [
    'M',startX-thick/2,begin,
    'C',startX-thick/2,y*1.01,w*.95,y*.65,endX-width/2,endY,
    'L',endX+width/2,endY,
    'C',w*.98,y*.53,startX+thick/2,y*.9,startX+thick/2,begin,'Z'
  ].join(' '));
  line.style.strokeWidth=width;
  line.textContent='';
  total=0;
  let startPoint=[endX,endY-1];
  let d='M '+endX+' '+(endY-1);
  stops=[{scroll:0,length:0}];
  layout={};
  for(const el of sections)layout[el.id]={top:el.offsetTop,height:el.offsetHeight};
  layout.width=w;
  layout.metricTop=layout.results.top+$('.metric').offsetTop;
  layout.edits.stage=stage;
  layout.edits.cardTops=galleryCards.map(card=>card.offsetTop);
  layout.edits.distance=Math.max(0,gallery.offsetHeight-stage*.551);
  // A fixed layout viewport keeps browser toolbar movement out of the scroll mapping.
  const maxScroll=Math.max(1,$('main').offsetHeight-thread.clientHeight);
  const anchor=stage*.69;
  // Leave room for the rising graph when the phone is held sideways.
  const graphDelay=stage<w*.52 ? Math.min(layout.growth.height*.47,stage*.60) : Math.min(layout.growth.height*.36,stage*.44);
  function curve(id,points,at){
    const {top,height}=layout[id];
    const numbers=points.map((v,i)=>i%2?top+height*v:w*v);
    d+=' C '+numbers.join(' ');
    // Each bend has its own stroke. Only the active bend needs repainting.
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d','M '+startPoint.join(' ')+' C '+numbers.join(' '));
    startPoint=numbers.slice(-2);
    line.appendChild(path);
    const size=path.getTotalLength();
    path.style.strokeDasharray=size+' '+size;
    total+=size;
    stops.push({scroll:Math.min(maxScroll,Math.max(stops[stops.length-1].scroll+1,top+height*at-anchor+(id==='growth'?graphDelay:0))),length:total,path,size});
  }
  const cx=mobile ? .092 : .11, cy=.35;
  const rx=mobile ? .058 : .062, ry=w*rx/layout.journey.height;
  instagram.style.left=cx*100+'%';
  instagram.style.top=cy*100+'%';
  curve('journey',[.95,.32,cx,-.14,cx,cy-ry],cy-ry);
  loopStart=total;
  // Two half circles, ending with a tail that leads into the chart.
  curve('journey',[cx+rx*1.333,cy-ry,cx+rx*1.333,cy+ry,cx,cy+ry],cy+.035);
  curve('journey',[cx-rx*1.333,cy+ry,cx-rx*1.333,cy-ry,cx,cy-ry],cy+.13);
  loopEnd=total;
  curve('journey',[cx+rx*1.333,cy-ry,cx+rx*1.333,cy+ry,cx,cy+ry],cy+.22);
  curve('journey',[.06,cy+ry+.02,.06,.58,.06,.69],.69);
  curve('growth',[.06,-.16,.06,.68,.06,.83],.44);
  chartStart=total;
  const base=layout.growth;
  const start=d.length;
  curve('growth',[.065,.95,.17,.85,.28,.79],.56);
  curve('growth',[.38,.74,.42,.67,.51,.67],.65);
  curve('growth',[.56,.67,.52,.54,.58,.52],.73);
  curve('growth',[.69,.46,.78,.48,.86,.43],.83);
  curve('growth',[.91,.42,.95,.31,.95,.43],.96);
  chartEnd=total;
  $('#slope path').setAttribute('d','M 0 '+(base.top+base.height*.83)+' H '+(w*.06)+d.slice(start)+' H '+w+' V '+(base.top+base.height)+' H 0 Z');
  $('#slope path').setAttribute('transform','translate(0 '+(-base.top)+')');
  curve('results',[.95,-.13,.95,.22,.95,.39],.4);
  const gap=($('#results>h3').offsetTop - w*.055)/layout.results.height;
  curve('results',[.96,gap,.97,gap,.72,gap],gap);
  curve('results',[.28,gap,.04,gap-.02,.04,gap+.055],gap+.09);
  curve('projects',[.04,-.01,.018,.01,.022,.34],.35);
  curve('projects',[.024,.91,.01,.93,.35,.92],.92);
  curve('reels',[.77,-.12,.97,-.09,.97,.22],.22);
  curve('reels',[.97,.55,.98,.83,.84,.93],.93);
  curve('edits',[.65,-.03,.64,.07,.64,.24],.24);
  curve('edits',[.64,.39,.22,.31,.22,.5],.5);
  curve('edits',[.22,.72,.69,.58,.69,.8],.8);
  curve('skills',[.69,-.07,.69,.19,.69,.52],.52);
  curve('skills',[.69,.78,.69,.94,.69,1],1);
  curve('contactme',[.69,.45,.96,.25,.96,.64],1);
  curve('contactme',[.96,.84,.79,.84,.76,.84],2);
  // Reserve scroll distance for each bend, including the return across Experience.
  stops[stops.length-1].scroll=maxScroll;
  const minSpan=Math.min(80,stage*.11,maxScroll/(stops.length*2));
  for(let i=stops.length-2;i>0;i--){
    const next=stops[i+1];
    const span=Math.max(minSpan,Math.min(stage*.36,(next.length-stops[i].length)/2.6));
    stops[i].scroll=Math.max(i*minSpan,Math.min(stops[i].scroll,next.scroll-span));
  }
  // Monotone cubic interpolation gives both sides of a join the same velocity.
  // It depends only on position, so reversing a swipe retraces the exact curve.
  const slopes=stops.slice(1).map((p,i)=>(p.length-stops[i].length)/(p.scroll-stops[i].scroll));
  stops.forEach((p,i)=>{
    const left=slopes[i-1]||slopes[0], right=slopes[i]||slopes[slopes.length-1];
    p.speed=2*left*right/(left+right);
  });

  paint();
}
function distanceAt(y){
  if(y>=stops[stops.length-1].scroll)return total;
  if(y<=0)return 0;
  const i=stops.findIndex(p=>p.scroll>y);
  const a=stops[i-1],b=stops[i],span=b.scroll-a.scroll;
  const t=(y-a.scroll)/span, u=1-t;
  return a.length+(b.length-a.length)*t*t*(3-2*t)+span*t*u*(u*a.speed-t*b.speed);
}
function paint(){
  const h=layout.edits.stage, y=Math.max(0,scrollY);
  const length=distanceAt(y);
  let active=stops[1];
  for(let i=1;i<stops.length;i++){
    const bend=stops[i];
    const drawn=Math.max(0,Math.min(bend.size,length-stops[i-1].length));
    if(drawn>0)active=bend;
    if(drawn===bend.drawn)continue;
    if(!drawn||!bend.drawn)bend.path.style.visibility=drawn?'visible':'hidden';
    bend.path.style.strokeDashoffset=bend.size-drawn;
    bend.drawn=drawn;
  }
  const point=active.path.getPointAtLength(active.drawn);
  tip.setAttribute('cx',point.x);
  tip.setAttribute('cy',point.y);
  tip.style.opacity=length>8?1:0;
  const {growth,edits,contactme}=layout;
  const loop=clamp((length-loopStart)/(loopEnd-loopStart));
  instagram.style.transform='translate(-50%,-50%) scale('+(.65+.35*loop)+')';
  instagram.style.opacity=.4+.6*loop;
  const progress=clamp((length-chartStart)/(chartEnd-chartStart));
  const number=String(Math.round(progress*projects.length)).padStart(2,'0');
  if($('#growth strong').textContent!==number)$('#growth strong').textContent=number;
  const reveal=clamp((progress-.24)*3);
  $('.chart-preview').style.transform='translateY('+(1-reveal)*45+'%) rotate('+((1-reveal)*-9)+'deg)';
  $('.chart-preview').style.opacity=reveal;
  const metricProgress=clamp((y+h-layout.metricTop)/Math.min(h*.65,layout.width*.4));
  const count=String(Math.round(metricProgress*films.length)).padStart(2,'0');
  if($('.metric strong').textContent!==count)$('.metric strong').textContent=count;
  const edge=y+h*.05;
  let label='home';
  for(const section of sections){if(layout[section.id].top>edge)break;label=section.id;}
  const heading={home:'Rayyanuddin A',journey:'Journey',growth:'My work',results:'Experience',projects:'Projects',reels:'Reels',edits:'Edits',skills:'Tools',contactme:'Contact'}[label];
  if(heading&&$('header>a').textContent!==heading)$('header>a').textContent=heading;
  $('header').classList.toggle('dark',(edge>growth.top+growth.height*.7&&edge<edits.top)||(edge>edits.top+edits.height&&edge<contactme.top));
  const heroProgress=clamp(y/layout.home.height);
  if(heroProgress!==lastHero){
    lastHero=heroProgress;
    $('#home').classList.toggle('offscreen',heroProgress===1);
    $('h1').style.transform='translate3d('+(-heroProgress*layout.width*.53)+'px,0,0) rotate(-1deg)';
    $('.portrait').style.transform='translate3d(0,'+heroProgress*layout.home.height*.025+'px,0)';
    badges.forEach((badge,index)=>{
      const [dx,dy]=drift[index];
      badge.style.transform='translate3d('+heroProgress*layout.width*dx+'px,'+(-heroProgress*layout.home.height*dy)+'px,0)';
    });
  }
  const entry=clamp((y+h-layout.journey.top)/(h*.7));
  $('#journey>div').style.transform='translateY('+(1-entry)*90+'px)';
  $('#journey aside').style.transform='translateY('+(1-entry)*160+'px)';
  const cards=clamp((y+h-layout.projects.top)/(h*.65));
  $('.grid').style.transform='translateY('+(1-cards)*90+'px)';
  const t=clamp((y-edits.top)/Math.max(1,edits.height-edits.stage));
  if(t===lastGallery)return;
  gallery.classList.toggle('moving',t>0&&t<1);
  lastGallery=t;
  $('#edits h2').style.transform='translateX('+(.5-t)*12+'vw)';
  galleryCards.forEach((card,index)=>{
    const phase=clamp((t*edits.distance-edits.cardTops[index]+edits.stage*.75)/edits.stage);
    const swing=Math.sin(phase*Math.PI);
    card.style.transform='translateY('+((index%2?1:-1)*swing*edits.stage*.055)+'px) rotate('+((index%2?-1:1)*swing*4)+'deg)';
  });
  gallery.style.transform='translate3d(0,'+(edits.stage*.13-t*edits.distance)+'px,0)';
}
// Scroll events are already delivered before paint. Avoid queuing a second frame.
addEventListener('scroll',paint,{passive:true});
let measureFrame;
function requestMeasure(){
  if(measureFrame)return;
  measureFrame=requestAnimationFrame(()=>{measureFrame=0;measure()});
}
if(window.ResizeObserver){
  const observer=new ResizeObserver(requestMeasure);
  for(const el of [gallery,$('#edits>div'),thread,...sections])observer.observe(el);
}
if(!window.ResizeObserver)addEventListener('resize',requestMeasure);
addEventListener('pageshow',requestMeasure);
addEventListener('load',requestMeasure);
if(document.fonts)document.fonts.ready.then(requestMeasure);
measure();
function initTools(){
const {Engine,Bodies,Composite,Constraint} = window.Matter;
const engine = Engine.create();
const field = $('#field');
const labels = 'Video editing|Instagram|React.js|TypeScript|JavaScript|HTML5|CSS3|Node.js|Express.js|MySQL|GitHub|Socket.io|JWT|Git|REST APIs|MongoDB|Postman|Figma|VS Code|React Router|Next.js|Tailwind CSS|Framer Motion|Vite'.split('|').map(name=>{
  const el = document.createElement('span');
  el.textContent = name;
  field.append(el);
  return el;
});
let bodies=[], active=false, drag;
function reset(){
  drag=null;
  Composite.clear(engine.world,false);
  Matter.Engine.clear(engine);
  const w=field.clientWidth,h=field.clientHeight;
  engine.gravity.scale=.001*h/600;
  const box=Bodies.rectangle;
  Composite.add(engine.world,[
    box(w/2,h+50,w+200,100,{isStatic:true}),
    box(-50,0,100,8*h,{isStatic:true}),
    box(w+50,0,100,8*h,{isStatic:true})
  ]);
  const cols=Math.max(2,Math.floor(w/Math.max(...labels.map(el=>el.offsetWidth+8))));
  bodies=labels.map((el,i)=>{
    const body=box((i%cols+.5)*w/cols,-Math.floor(i/cols)*el.offsetHeight*1.6,el.offsetWidth,el.offsetHeight,
      {angle:Math.random()*.6-.3,restitution:.32,chamfer:{radius:6}});
    el.onpointerdown=e=>{
      if(drag)return;
      el.setPointerCapture(e.pointerId);
      drag=Constraint.create({bodyB:body,pointA:{...body.position},length:0,stiffness:.15});
      Composite.add(engine.world,drag);
    };
    el.onpointermove=e=>{
      if(!drag||drag.bodyB!==body)return;
      const r=field.getBoundingClientRect();
      drag.pointA={x:Math.max(0,Math.min(w,e.clientX-r.left)),y:Math.max(0,Math.min(h,e.clientY-r.top))};
    };
    el.onlostpointercapture=()=>{
      if(drag){Composite.remove(engine.world,drag);drag=null}
    };
    return body;
  });
  Composite.add(engine.world,bodies);
  drawBodies();
}
function drawBodies(){
  bodies.forEach((body,i)=>{
    const {x,y}=body.position;
    labels[i].style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+body.angle+'rad)';
  });
}
const step=1000/60;
let previousTime=0,accumulator=0,physicsFrame;
function tick(now){
  if(!active)return;
  accumulator+=previousTime?Math.min(100,now-previousTime):step;
  previousTime=now;
  if(accumulator>=step){
    while(accumulator>=step){
      Engine.update(engine,step);
      accumulator-=step;
    }
    drawBodies();
  }
  physicsFrame=requestAnimationFrame(tick);
}
new IntersectionObserver(([entry])=>{
  active=entry.isIntersecting;
  cancelAnimationFrame(physicsFrame);
  previousTime=accumulator=0;
  if(active)physicsFrame=requestAnimationFrame(tick);
}).observe(field);
if(window.ResizeObserver)new ResizeObserver(reset).observe(field);
else addEventListener('resize',reset);
if(document.fonts)document.fonts.ready.then(reset);else reset();
$('#drop').onclick=reset;
}
if(window.Matter)initTools();

const player=$('#player');
const video=$('#player video');

function clearEmbed(){
  const embed=player.querySelector('.instagram-post');
  if(embed)embed.remove();
  video.hidden=false;
}
let filmIndex=0;
function playFilm(index){
  filmIndex=(index+films.length)%films.length;
  const [file,title,,,postId]=films[filmIndex];
  $('#filmTitle').textContent=title;
  clearEmbed();
  if(postId){
    const post='https://www.instagram.com/reel/'+postId+'/';
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.hidden=true;
    video.insertAdjacentHTML('afterend','<section class="instagram-post"><iframe title="'+title+' by Blu Media" src="'+post+'embed/" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe><a href="'+post+'" target="_blank" rel="noopener">Open on Instagram</a></section>');
    if(!player.open)player.showModal();
    return;
  }
  video.setAttribute('aria-label',title);
  video.poster='reels/'+file+'.jpg';
  video.src='reels/'+file+'.mp4';
  if(!player.open)player.showModal();
  video.play().catch(()=>{ /* Native controls remain available if playback is blocked. */ });
}
films.forEach(([file,title,type,duration,postId,cover],index)=>{
  const button=document.createElement('button');
  button.setAttribute('aria-label','Play '+title+', '+duration);
  const poster=postId?'<div class="ig-cover '+file+'" aria-hidden="true">'+cover+'</div>':'<img width="540" height="960" loading="lazy" alt="" src="reels/'+file+'.jpg">';
  button.innerHTML=poster+'<span>'+duration+'</span><b>'+title+'</b><small>'+type+'</small>';
  button.onclick=()=>playFilm(index);
  $('.filmstrip').append(button);
});
$('#player>button').onclick=()=>player.close();
player.onclick=e=>{if(e.target===player)player.close()};
player.onclose=()=>{
  clearEmbed();
  video.pause();
  video.removeAttribute('src');
  video.load();
};
$('#player footer button:first-child').onclick=()=>playFilm(filmIndex-1);
$('#player footer button:last-child').onclick=()=>playFilm(filmIndex+1);

// Run once on a fresh home load. Add the entrance to the live scroll transforms.
async function enterPortfolio(){
  const root=document.documentElement;
  if(!root.classList.contains('entering'))return;
  const photo=$('.portrait');
  const source=photo.querySelector('image');
  const portrait=new Image();
  portrait.fetchPriority='high';
  portrait.src=source.getAttribute('href');
  const ready=async()=>{
    try{
      await portrait.decode();
    }catch{
      // Keep the original PNG as a fallback for browsers without WebP.
      if(!portrait.naturalWidth){
        source.setAttribute('href','photo8888.png');
        portrait.src='photo8888.png';
        if(portrait.decode)await portrait.decode().catch(()=>{});
      }
    }
  };
  const loaded=ready();
  root.classList.remove('entering');
  if(scrollY>8)return;
  root.classList.add('waiting-portrait');

  function drop(element,delay,duration,distance,bounce){
    const options={delay,duration,fill:'backwards'};
    element.animate([
      {transform:'translateY(-'+distance+'px)',offset:0,easing:'cubic-bezier(.22,.68,.25,1)'},
      {transform:'translateY('+bounce+'px)',offset:.73,easing:'ease-out'},
      {transform:'translateY('+(-bounce*.23)+'px)',offset:.89,easing:'ease-in-out'},
      {transform:'translateY(0)',offset:1}
    ],{...options,composite:'add'});
    element.animate([{opacity:0},{opacity:1,offset:.42},{opacity:1}],options);
  }
  const height=Math.min(innerHeight,$("#home").clientHeight);
  drop($('header'),0,580,105,3);
  drop($('h1'),40,850,height*.48,7);
  [...$('.intro').children].forEach((el,i)=>drop(el,350+i*85,650,54,3));
  for(const part of [$('.back'),$('#fold')]){
    part.animate([{opacity:0},{opacity:1}],{delay:80,duration:550,fill:'backwards'});
  }
  // Launch all seven animations on one browser frame, regardless of download time.
  await loaded;
  await new Promise(requestAnimationFrame);
  root.classList.remove('waiting-portrait');
  if(scrollY>8||document.hidden)return;
  const distance=Math.min(innerHeight,$('#home').clientHeight);
  const bounce=Math.min(12,distance*.015);
  drop(photo,0,1050,distance,bounce);
  const stagger=[160,310,220,380,440,90];
  badges.forEach((badge,i)=>drop(badge,stagger[i],900,distance,bounce*1.2));
}
enterPortfolio().catch(()=>document.documentElement.classList.remove('entering','waiting-portrait'));
