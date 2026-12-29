(()=>{"use strict";
const $=s=>document.querySelector(s);
function refresh(){
 document.body.classList.add("gw-spotify-layout");
 const h=$("#view-home");
 if(h){
  const title=h.querySelector(".v3-welcome h1");
  if(title){const hr=new Date().getHours();title.textContent=hr<12?"Good morning!":hr<18?"Good afternoon!":"Good evening!";}
  const welcome=h.querySelector(".v3-welcome");
  if(welcome&&!welcome.querySelector(".gw-home-subtitle")){const p=document.createElement("p");p.className="gw-home-subtitle";p.textContent="Your music, your mood, your GreenWave.";welcome.querySelector("div")?.append(p);}
 }
 const search=$("#view-search");
 if(search){const heading=search.querySelector(".page-title h1");if(heading)heading.textContent="Search";const label=search.querySelector(".page-title label");if(label)label.textContent="FIND MUSIC, ARTISTS, ALBUMS AND PLAYLISTS";}
 const lib=$("#view-library");if(lib){const heading=lib.querySelector(".page-title h1");if(heading)heading.textContent="Your Library";}
 document.querySelectorAll(".mobile-nav [data-view]").forEach(b=>b.setAttribute("aria-label",b.textContent.trim()));
 document.querySelectorAll(".sidebar [data-view]").forEach(b=>b.setAttribute("aria-label",b.textContent.trim()));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh);else refresh();
window.addEventListener("greenwave:updated",refresh);
document.addEventListener("keydown",e=>{
 if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"")){e.preventDefault();window.GreenWaveApp?.setView("search");$("#searchInput")?.focus();}
 if(e.code==="Space"&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement?.tagName||"")&&!$("#fullPlayer")?.classList.contains("open")){e.preventDefault();const b=$("#play");b?.click();}
});
const home=$("#view-home");if(home){const mo=new MutationObserver(refresh);mo.observe(home,{childList:true,subtree:true});}
})();