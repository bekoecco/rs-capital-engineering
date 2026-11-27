// RS Capital Engineering — interactions v2
(function(){
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STATIC=location.search.indexOf('static')>-1;
  if(STATIC)document.documentElement.classList.add('static');

  // page transition veil
  var veil=document.querySelector('.veil');
  if(veil){
    if(reduced||STATIC){veil.style.display='none';}
    if(!reduced&&!STATIC){
      document.addEventListener('click',function(e){
        var a=e.target.closest('a[href]');
        if(!a)return;
        var href=a.getAttribute('href');
        if(!href||href.charAt(0)==='#'||a.target==='_blank'||/^(https?:|mailto:|tel:)/.test(href))return;
        if(href.indexOf('javascript')===0)return;
        e.preventDefault();
        veil.classList.add('out');
        setTimeout(function(){location.href=href;},380);
      });
    }
  }

  // mobile nav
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

  // header: shrink + hide on scroll down
  var head=document.querySelector('.site-head'),lastY=0;
  function onScroll(){
    var y=window.scrollY;
    if(head){
      head.classList.toggle('scrolled',y>10);
      head.classList.toggle('hide',y>320&&y>lastY&&!mnavOpen());
      lastY=y;
    }
    parallax();
  }
  function mnavOpen(){return mnav&&mnav.classList.contains('open');}
  window.addEventListener('scroll',onScroll,{passive:true});

  // parallax layers
  var pxEls=[].slice.call(document.querySelectorAll('[data-parallax] img, .hero .bg img'));
  function parallax(){
    if(reduced||STATIC)return;
    var vh=window.innerHeight;
    pxEls.forEach(function(img){
      var box=img.parentElement.getBoundingClientRect();
      if(box.bottom<0||box.top>vh)return;
      var p=(box.top+box.height/2-vh/2)/vh;
      img.style.transform='translate3d(0,'+(p*-9).toFixed(2)+'%,0) scale(1.06)';
    });
  }
  parallax();onScroll();

  // reveal on scroll, with a safety net so content is never stuck hidden
  var reveals=document.querySelectorAll('[data-reveal],[data-imgreveal],.mask-h');
  function showAll(){reveals.forEach(function(el){el.classList.add('in');});}
  if(reduced||STATIC||!('IntersectionObserver' in window)){showAll();}
  else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:.12,rootMargin:'0px 0px -4% 0px'});
    reveals.forEach(function(el){
      var p=el.parentElement;
      if(p&&p.hasAttribute('data-stagger')){
        el.style.setProperty('--d',(Array.prototype.indexOf.call(p.children,el)%6)*0.08+'s');
      }
      io.observe(el);
    });
    setTimeout(showAll,1800);
  }

  // animated counters
  function finalise(el){el.textContent=(el.dataset.count.indexOf('.')>-1?el.dataset.count:parseInt(el.dataset.count,10))+(el.dataset.suffix||'');}
  var counters=document.querySelectorAll('[data-count]');
  if(reduced||STATIC||!('IntersectionObserver' in window)){counters.forEach(finalise);}
  else{
    var cio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;cio.unobserve(e.target);
        var el=e.target,target=parseFloat(el.dataset.count),suffix=el.dataset.suffix||'';
        if(isNaN(target))return;
        var t0=null,dur=1400;
        function step(t){
          if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),ease=1-Math.pow(1-p,4);
          el.textContent=(target%1?(target*ease).toFixed(1):Math.round(target*ease))+suffix;
          if(p<1)requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    },{threshold:.4});
    counters.forEach(function(el){cio.observe(el);});
    setTimeout(function(){counters.forEach(finalise);},2800);
  }

  // industry list hover preview (desktop)
  var fine=window.matchMedia&&window.matchMedia('(pointer:fine)').matches;
  var prev=document.querySelector('.ind-preview');
  if(prev&&fine&&!reduced){
    var pimg=prev.querySelector('img'),raf=null,mx=0,my=0;
    document.addEventListener('mousemove',function(e){
      mx=e.clientX;my=e.clientY;
      if(!raf)raf=requestAnimationFrame(function(){
        prev.style.left=Math.min(mx+28,window.innerWidth-prev.offsetWidth-16)+'px';
        prev.style.top=Math.max(16,Math.min(my-prev.offsetHeight/2,window.innerHeight-prev.offsetHeight-16))+'px';
        raf=null;
      });
    });
    document.querySelectorAll('.ind-row[data-img]').forEach(function(row){
      row.addEventListener('mouseenter',function(){pimg.src=row.dataset.img;prev.classList.add('on');});
      row.addEventListener('mouseleave',function(){prev.classList.remove('on');});
    });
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
