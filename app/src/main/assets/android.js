/* Android WebView bridge: downloads + update check */
(function(){
  if(!window.AndroidBridge) return;
  var B=window.AndroidBridge;
  function save(name,blob){
    var fr=new FileReader();
    fr.onload=function(){ var s=String(fr.result), i=s.indexOf(','); try{ B.save(name||'file', blob.type||'application/octet-stream', s.slice(i+1)) }catch(e){} };
    fr.readAsDataURL(blob);
  }
  var oc=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    var a=this;
    if(a.hasAttribute('download') && /^(blob|data):/.test(a.href)){
      fetch(a.href).then(function(r){return r.blob()}).then(function(b){ save(a.getAttribute('download'),b) });
      return;
    }
    return oc.apply(a,arguments);
  };
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[download]');
    if(a && /^(blob|data):/.test(a.href)){ e.preventDefault(); fetch(a.href).then(function(r){return r.blob()}).then(function(b){ save(a.getAttribute('download'),b) }) }
  },true);
  // update check (only if UPDATE_URL configured)
  try{
    var u=B.updateUrl&&B.updateUrl();
    if(u){
      fetch(u+'version.json?'+Date.now()).then(function(r){return r.json()}).then(function(j){
        var cur=String(B.version?B.version():'0');
        if(j&&j.version&&String(j.version)!==cur){
          var d=document.createElement('div');
          d.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;z-index:99999;background:#222;color:#fff;padding:12px;border-radius:12px;text-align:center;font:600 15px sans-serif;direction:rtl';
          d.textContent='يوجد تحديث جديد — اضغط للتحميل';
          d.onclick=function(){ try{B.openUrl(B.downloadUrl&&B.downloadUrl()||u)}catch(e){} };
          document.body.appendChild(d);
        }
      }).catch(function(){});
    }
  }catch(e){}
})();
