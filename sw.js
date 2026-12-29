/* Airs · 极简 Service Worker
   1) 让网页可安装到桌面（Chromium 要求 SW 带 fetch 处理器）
   2) 手机上发真正的系统通知（showNotification），点通知回到对应消息
   用法：和 index.html 放同一目录、同一 https 站点即可，页面会自动注册。 */
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){ /* 直通：不缓存、不改写，只为满足可安装条件 */ });
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var d=(e.notification&&e.notification.data)||{};
  var chat=d.chat||'', mid=d.mid||'';
  var qs='';
  if(chat) qs='?chat='+encodeURIComponent(chat)+(mid?('&mid='+encodeURIComponent(mid)):'');
  e.waitUntil(
    self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
      for (var i=0;i<cs.length;i++){
        var c=cs[i];
        if(c.focus){
          try{ c.postMessage({type:'airs-open',chat:chat,mid:mid}); }catch(err){}
          return c.focus();
        }
      }
      if(self.clients.openWindow) return self.clients.openWindow('./'+qs);
    })
  );
});
