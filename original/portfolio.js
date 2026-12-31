const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
['react','js','node-js','html5','css3-alt','github'].forEach((icon,i)=>{
  const badge = document.createElement('i');
  badge.style.setProperty('--icon','url(assets/'+icon+'.svg)');
  badge.style.setProperty('--color',['#62daff','#ffd633','#83d561','#ff623a','#45abff','white'][i]);
  $('.icons').append(badge);
});

const projects = [
  ['Real-Time Chat','<span>Hey, you there?</span><span>Just joined!</span>','I built a messaging app with secure sign-in, instant message delivery and message management.','React · Node.js · Express · Socket.io · MySQL · JWT'],
  ['E-Commerce Platform','<span>ShopCart</span>','Shoppers can sign in, search the catalog and filter products on desktop or mobile.','React · JavaScript · HTML · CSS · REST APIs','https://shopcart-steel.vercel.app/'],
  ['Portfolio Website','RAYYAN','A responsive portfolio with scroll animations, interactive project previews and a physics playground.','HTML · CSS · JavaScript · Matter.js','https://rayyanporto.vercel.app/']
];
const modal = $('dialog');
projects.forEach(([title,art,description,stack,url],i)=>{
  const preview = '<div aria-hidden="true" class="preview '+['chat','shop','site'][i]+'">'+art+'</div>';
  const card = document.createElement('button');
  card.innerHTML = preview+'<b>'+title+' <span>↗</span></b>';
  card.onclick = ()=>{
    $('dialog>div').innerHTML = preview+'<div><h3>'+title+'</h3><p>'+description+'</p><small>'+stack+'</small>'+
      (url?'<a class="button" href="'+url+'" target="_blank" rel="noopener">Live demo ↗</a>':'')+'</div>';
    modal.showModal();
  };
  $('.grid').append(card);
});
$('dialog button').onclick = ()=>modal.close();
modal.onclick = event=>{if(event.target===modal)modal.close()};

function scrollEffects(){
  const progress = reduced?1:Math.min(1,Math.max(0,(innerHeight-$('#aboutme').getBoundingClientRect().top)/innerHeight));
  $('#aboutme path').style.strokeDashoffset = 1-progress;
  $('strong').textContent = String(Math.round(projects.length*progress)).padStart(2,'0');
  if(!reduced) $('h1').style.translate = -Math.min(scrollY*.7,innerWidth*.52)+'px 0';
}
addEventListener('scroll',scrollEffects,{passive:true});
scrollEffects();

const {Engine,Bodies,Composite,Body,Constraint} = Matter;
const engine = Engine.create();
const field = $('#field');
const labels = 'React.js TypeScript JavaScript HTML5 CSS3 Node.js Express.js MySQL GitHub Socket.io JWT Git REST MongoDB'.split(' ').map(name=>{
  const el = document.createElement('span');
  el.textContent = name;
  field.append(el);
  return el;
});
let bodies=[], active=false, drag;
function reset(){
  Composite.clear(engine.world,false);
  const w=field.clientWidth,h=field.clientHeight;
  const box=Bodies.rectangle;
  Composite.add(engine.world,[
    box(w/2,h+50,w+200,100,{isStatic:true}),
    box(-50,0,100,4*h,{isStatic:true}),
    box(w+50,0,100,4*h,{isStatic:true})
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
      if(drag?.bodyB!==body)return;
      const r=field.getBoundingClientRect();
      drag.pointA={x:Math.max(0,Math.min(w,e.clientX-r.left)),y:Math.max(0,Math.min(h,e.clientY-r.top))};
    };
    el.onlostpointercapture=()=>{
      if(drag){Composite.remove(engine.world,drag);drag=null}
    };
    return body;
  });
  Composite.add(engine.world,bodies);
  if(reduced)for(let i=0;i<240;i++)Engine.update(engine,1000/60);
}
function tick(){
  if(!active)return;
  Engine.update(engine,1000/60);
  bodies.forEach((body,i)=>{
    const {x,y}=body.position;
    labels[i].style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+body.angle+'rad)';
  });
  requestAnimationFrame(tick);
}
new IntersectionObserver(([entry])=>{
  active=entry.isIntersecting;
  if(active)tick();
}).observe(field);
document.fonts.ready.then(()=>new ResizeObserver(reset).observe(field));
$('#drop').onclick=reset;
