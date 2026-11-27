// RS Capital Engineering — interactions
(function(){
  var btn=document.getElementById('menu-btn'),mnav=document.getElementById('mnav');
  if(btn&&mnav){
    btn.addEventListener('click',function(){
      var open=mnav.classList.toggle('open');
      btn.setAttribute('aria-expanded',open?'true':'false');
      document.body.style.overflow=open?'hidden':'';
    });
    mnav.addEventListener('click',function(e){
      if(e.target.closest('a')){mnav.classList.remove('open');document.body.style.overflow='';}
    });
  }
  var head=document.querySelector('.site-head');
  function onScroll(){if(head)head.classList.toggle('scrolled',window.scrollY>10);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STATIC=location.search.indexOf('static')>-1;
  if(STATIC)document.documentElement.classList.add('static');

  // reveal on scroll, with a safety net so content is never stuck hidden
  var reveals=document.querySelectorAll('[data-reveal]');
  function showAll(){reveals.forEach(function(el){el.classList.add('in');});}
  if(reduced||STATIC||!('IntersectionObserver' in window)){showAll();}
  else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:.1,rootMargin:'0px 0px -4% 0px'});
    reveals.forEach(function(el){
      var p=el.parentElement;
      if(p&&p.hasAttribute('data-stagger')){
        el.style.setProperty('--d',(Array.prototype.indexOf.call(p.children,el)%6)*0.07+'s');
      }
      io.observe(el);
    });
    setTimeout(showAll,1600);
  }

  // animated counters (skip to final value if reduced motion or slow devices)
  function finalise(el){el.textContent=(el.dataset.count.indexOf('.')>-1?el.dataset.count:parseInt(el.dataset.count,10))+(el.dataset.suffix||'');}
  var counters=document.querySelectorAll('[data-count]');
  if(reduced||STATIC||!('IntersectionObserver' in window)){counters.forEach(finalise);}
  else{
    var cio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;cio.unobserve(e.target);
        var el=e.target,target=parseFloat(el.dataset.count),suffix=el.dataset.suffix||'';
        if(isNaN(target))return;
        var t0=null,dur=1300;
        function step(t){
          if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),ease=1-Math.pow(1-p,3);
          el.textContent=(target%1?(target*ease).toFixed(1):Math.round(target*ease))+suffix;
          if(p<1)requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    },{threshold:.4});
    counters.forEach(function(el){cio.observe(el);});
    setTimeout(function(){counters.forEach(finalise);},2600);
  }

  // project filters
  var fbar=document.querySelector('[data-filters]');
  if(fbar){
    var state={region:'all',industry:'all'};
    fbar.addEventListener('click',function(e){
      var b=e.target.closest('button[data-f]');if(!b)return;
      var parts=b.dataset.f.split(':'),kind=parts[0],val=parts.slice(1).join(':');
      state[kind]=val;
      fbar.querySelectorAll('button').forEach(function(x){
        if(x.dataset.f.indexOf(kind+':')===0)x.classList.toggle('on',x===b);
      });
      document.querySelectorAll('[data-region][data-industry]').forEach(function(card){
        var ok=(state.region==='all'||card.dataset.region===state.region)&&(state.industry==='all'||card.dataset.industry===state.industry);
        card.style.display=ok?'':'none';
      });
    });
  }

  // copy buttons
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var t=b.getAttribute('data-copy');
      if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy';},1600);});
    });
  });
})();
