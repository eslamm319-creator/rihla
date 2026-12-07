/* PWA bootstrap: registers the service worker, shows an update banner, and offers an install button. */
(function(){
  var VER='1.0.0';
  var bar=function(html,cls){ var d=document.getElementById('pwaBar'); if(!d){ d=document.createElement('div'); d.id='pwaBar'; d.setAttribute('role','status'); document.body.appendChild(d) } d.className=cls||''; d.innerHTML=html; d.hidden=false; return d };
  var css=document.createElement('style'); css.textContent='#pwaBar{position:fixed;inset-inline:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:99999;background:#2b2150;color:#fff;border-radius:18px;padding:12px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 8px 28px rgba(0,0,0,.35);font:600 15px/1.5 system-ui,sans-serif}#pwaBar[hidden]{display:none}#pwaBar span{flex:1 1 180px}#pwaBar button{font:700 15px system-ui;border:0;border-radius:12px;padding:9px 14px;background:#ffd23f;color:#2b2150;cursor:pointer}#pwaBar button.g{background:transparent;color:#fff;border:2px solid rgba(255,255,255,.5)}#pwaVer{text-align:center;opacity:.65;font:13px system-ui;padding:14px 8px 90px}#pwaVer button{font:inherit;background:none;border:0;text-decoration:underline;color:inherit;cursor:pointer}';
  document.head.appendChild(css);
  /* version footer + manual update check */
  var ft=document.createElement('div'); ft.id='pwaVer'; ft.innerHTML='إصدار التطبيق '+VER+' · <button type="button" id="pwaChk">التحقق من تحديث</button><span id="pwaMsg"></span>'; document.body.appendChild(ft);
  var reg=null, waiting=null;
  function showUpdate(w){ waiting=w; bar('<span>🎉 يوجد تحديث جديد للتطبيق</span><button type="button" id="pwaUp">حدّث الآن</button><button type="button" class="g" id="pwaLater">لاحقًا</button>','up');
    document.getElementById('pwaUp').onclick=function(){ try{ waiting.postMessage('SKIP_WAITING') }catch(e){} };
    document.getElementById('pwaLater').onclick=function(){ document.getElementById('pwaBar').hidden=true } }
  if(!window.AndroidBridge && 'serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
    var reloading=false; navigator.serviceWorker.addEventListener('controllerchange',function(){ if(reloading) return; reloading=true; location.reload() });
    navigator.serviceWorker.register('sw.js').then(function(r){ reg=r;
      if(r.waiting&&navigator.serviceWorker.controller) showUpdate(r.waiting);
      r.addEventListener('updatefound',function(){ var n=r.installing; if(!n) return; n.addEventListener('statechange',function(){ if(n.state==='installed'&&navigator.serviceWorker.controller) showUpdate(n) }) });
      document.addEventListener('visibilitychange',function(){ if(!document.hidden) r.update().catch(function(){}) });
      setInterval(function(){ r.update().catch(function(){}) },30*60*1000) }).catch(function(){});
    document.getElementById('pwaChk').onclick=function(){ var m=document.getElementById('pwaMsg'); m.textContent=' جارٍ التحقق…'; if(!reg){ m.textContent=' التحديث التلقائي يعمل فقط عند فتح التطبيق من رابط https'; return }
      reg.update().then(function(){ setTimeout(function(){ if(reg.waiting) showUpdate(reg.waiting); else m.textContent=' ✓ أنت على آخر إصدار' },900) }).catch(function(){ m.textContent=' تعذّر التحقق، تأكد من الإنترنت' }) };
  } else { document.getElementById('pwaChk').onclick=function(){ document.getElementById('pwaMsg').textContent=' افتح التطبيق من رابط https ليعمل التحديث' } }
  /* install prompt (Android / desktop Chrome) */
  var dp=null; window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); dp=e; if(!localStorage.getItem('pwa:noinstall')){ bar('<span>📲 ثبّت «رحلة المعرفة» على شاشتك الرئيسية</span><button type="button" id="pwaIn">تثبيت</button><button type="button" class="g" id="pwaNo">لا، شكرًا</button>','in');
      document.getElementById('pwaIn').onclick=function(){ dp.prompt(); dp.userChoice.finally(function(){ document.getElementById('pwaBar').hidden=true; dp=null }) };
      document.getElementById('pwaNo').onclick=function(){ try{ localStorage.setItem('pwa:noinstall','1') }catch(e){} document.getElementById('pwaBar').hidden=true } } });
  window.addEventListener('appinstalled',function(){ var b=document.getElementById('pwaBar'); if(b) b.hidden=true });
  /* iPhone: no install prompt exists, so show a one-time hint inside Safari */
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream, standalone=window.navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  if(ios&&!standalone&&!localStorage.getItem('pwa:iosHint')){ setTimeout(function(){ bar('<span>📲 لتثبيت التطبيق: اضغط زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»</span><button type="button" class="g" id="pwaOk">تمام</button>','ios'); document.getElementById('pwaOk').onclick=function(){ try{ localStorage.setItem('pwa:iosHint','1') }catch(e){} document.getElementById('pwaBar').hidden=true } },2500) }
})();
