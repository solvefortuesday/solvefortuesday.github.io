/* Solve for Tuesday · shared behavior for every page. */
(function(){
  /* ===== ONE SETTING: your Substack address ===== */
  var SUBSTACK = "https://solvefortuesday.substack.com";
  /* ============================================== */

  var CATS = {
    movement:{name:"Movement",excuse:"Living in a hotel",key:"on-the-road",pos:"center 20%"},
    mind:{name:"Mind",excuse:"Meetings ate my life",key:"back-to-back",pos:"center 25%"},
    fuel:{name:"Fuel",excuse:"Chained to a desk",key:"desk-all-day",pos:"center 30%"},
    recovery:{name:"Recovery",excuse:"Running on no sleep",key:"no-sleep",pos:"center 30%"},
    habit:{name:"Habit",excuse:"Total dumpster fire",key:"chaos",pos:"center 15%"},
    "honest-truth":{name:"Honest Truth",excuse:"The sixth card",key:"honest-truth",pos:"center 20%"}
  };
  var TODAY = new Date().toLocaleDateString("en-CA",{timeZone:"America/Chicago"});
  // Proofing aid: add ?preview=2027-01-19 to any page to see the site as it will look that day.
  var pv = (location.search.match(/[?&]preview=(\d{4}-\d{2}-\d{2})/) || [])[1];
  if(pv) TODAY = pv;
  // Posts publish 4 a.m. Central; links go live at the same moment, not midnight.
  var HOUR = pv ? 12 : Number(new Date().toLocaleString("en-US",{timeZone:"America/Chicago",hour:"numeric",hour12:false})) % 24;
  var all = window.SOLVES || [];
  var tuesdays = all.map(function(p){return p.tue;}).filter(function(v,i,a){return a.indexOf(v)===i;}).sort();
  // The week on show: the latest Tuesday that has arrived. Before launch, week 1.
  var currentTue = tuesdays[0];
  tuesdays.forEach(function(t){ if(t<=TODAY) currentTue=t; });

  function esc(t){ return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];}); }
  function isLive(p){ return p.tue < TODAY || (p.tue === TODAY && HOUR >= 4); }
  function subscribeUrl(medium, tag){
    var u = new URL(SUBSTACK + "/subscribe");
    u.searchParams.set("utm_source","website");
    u.searchParams.set("utm_medium", medium || "link");
    if(tag) u.searchParams.set("utm_campaign", tag);
    return u.toString();
  }
  // Before a post's Tuesday, its card sends readers to subscribe instead of a page that doesn't exist yet.
  function postUrl(p){ if(isLive(p)) return SUBSTACK + "/p/" + p.slug; return p.tue === TODAY ? "not-yet.html" : subscribeUrl("card"); }
  function niceDate(iso){
    var d = new Date(iso+"T12:00:00");
    return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}).replace(",","");
  }
  function weekNum(tue){ return String(tuesdays.indexOf(tue)+1).padStart(3,"0"); }

  window.SFT = {SUBSTACK:SUBSTACK,CATS:CATS,TODAY:TODAY,all:all,tuesdays:tuesdays,currentTue:currentTue,
    esc:esc,isLive:isLive,postUrl:postUrl,subscribeUrl:subscribeUrl,niceDate:niceDate,weekNum:weekNum,excuse:null};

  // Links that point at Substack
  document.querySelectorAll("[data-sub]").forEach(function(a){
    var k = a.getAttribute("data-sub");
    a.href = k==="subscribe" ? subscribeUrl(a.getAttribute("data-medium")||"link") : SUBSTACK + "/" + k;
    a.target = "_blank"; a.rel = "noopener";
  });

  // Email forms: hand the address to Substack's subscribe page in a new tab.
  function isEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  document.querySelectorAll("form.signup").forEach(function(f){
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var inp = f.querySelector("input[type=email]");
      var v = inp.value.trim();
      if(!isEmail(v)){ inp.focus(); inp.setAttribute("aria-invalid","true"); return; }
      inp.removeAttribute("aria-invalid");
      var u = new URL(subscribeUrl(f.getAttribute("data-medium")||"signup", window.SFT.excuse));
      u.searchParams.set("email", v);
      window.open(u.toString(),"_blank","noopener");
      var done = f.parentNode.querySelector(".signup-done");
      if(done){ f.hidden = true; done.hidden = false; }
      else { var b = f.querySelector("button"); var t = b.textContent; b.textContent = "Done."; inp.value = ""; setTimeout(function(){ b.textContent = t; },2200); }
    });
  });

  // Mobile menu
  var btn = document.querySelector(".menu-btn"), nav = document.querySelector("header.site nav");
  if(btn && nav){
    btn.addEventListener("click",function(){
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
    });
    nav.querySelectorAll("a").forEach(function(a){ a.addEventListener("click",function(){ nav.classList.remove("open"); btn.setAttribute("aria-expanded","false"); btn.textContent="Menu"; }); });
  }

  // Photos marked data-pull ease back (zoom out) as their section scrolls through the screen
  var pulls = document.querySelectorAll("img[data-pull]");
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(pulls.length && !still){
    var pullTick = function(){
      var vh = window.innerHeight;
      pulls.forEach(function(img){
        var r = img.parentNode.getBoundingClientRect();
        if(r.bottom < 0 || r.top > vh) return;
        var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        img.style.transform = "scale(" + (1.14 - 0.14 * p).toFixed(4) + ")";
      });
    };
    window.addEventListener("scroll", pullTick, {passive:true}); window.addEventListener("resize", pullTick); pullTick();
  }

  // Fade sections in as they scroll into view
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("seen"); io.unobserve(e.target); } }); },{threshold:.12});
    document.querySelectorAll(".in-view").forEach(function(el){ io.observe(el); });
  } else {
    document.querySelectorAll(".in-view").forEach(function(el){ el.classList.add("seen"); });
  }
})();
