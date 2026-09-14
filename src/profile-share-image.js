import {imageUrl} from './catalog.js';
import {wrapStoryText,loadImage} from './story-share.js';
export async function shareProfileImage(profile,stats,data={}){
 const url='https://rewatch.world/profile/'+encodeURIComponent(profile.username);
 const titles=[...new Map(['favorites','watched','watchlist'].flatMap(key=>data[key]?.private?[]:data[key]?.rows||[]).map(m=>[m.id,m])).values()].slice(0,6);
 const reviews=(data.reviews?.private?[]:data.reviews?.rows||[]).slice(0,2);
 const images=await Promise.all(titles.map(m=>loadImage(imageUrl(m.poster))));
 if(titles.some(m=>m.poster)&&!images.some(Boolean))throw Error('Posters could not load. Please try Share as image again.');
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const c=canvas.getContext('2d');
 c.fillStyle='#141519';c.fillRect(0,0,1080,1920);
 const text=(value,x,y,size,color='#f5f2ef',bold=false,width=936)=>{c.fillStyle=color;c.font=`${bold?'bold ':''}${size}px sans-serif`;c.fillText(String(value),x,y,width);};
 const lines=(value,x,y,size,width,count)=>{c.font=`${size}px sans-serif`;c.fillStyle='#cecbd1';wrapStoryText(value,t=>c.measureText(t).width,width,count).lines.forEach((line,i)=>c.fillText(line,x,y+i*(size+9)));};
 text('rewatch.world',64,104,46,'#ff9868',true);text(profile.display_name,64,204,54,'#fff',true);text('@'+profile.username,64,255,28,'#aaa5ae');
 lines(profile.bio||'My films. My stories. My rewatches.',64,307,25,936,2);
 [['watched','Watched'],['reviews','Rewatch Reviews'],['followers','Followers'],['following','Following']].forEach(([key,label],i)=>{text(stats?.[key]||0,64+i*240,425,38,'#fff',true);text(label,64+i*240,467,23,'#aaa5ae');});
 text('A glimpse of my collection',64,550,30,'#ff9868',true);
 titles.forEach((m,i)=>{const x=64+(i%3)*320,y=584+Math.floor(i/3)*355;c.fillStyle='#25262c';c.fillRect(x,y,296,285);if(images[i]){const img=images[i],scale=Math.max(296/img.width,285/img.height);c.save();c.beginPath();c.rect(x,y,296,285);c.clip();c.drawImage(img,x+(296-img.width*scale)/2,y,img.width*scale,img.height*scale);c.restore();}else{text('Poster unavailable',x+18,y+150,22,'#aaa5ae',false,260);}text(m.title,x,y+317,21,'#fff',true,296);});
 if(!titles.length)lines('My next favorite story is waiting.',64,650,32,936,2);
 let y=1330;text('My reviews',64,y,30,'#ff9868',true);y+=42;
 for(const r of reviews){text(r.title+(r.rating?` · ${r.rating}/5`:''),64,y,26,'#fff',true);lines(String(r.review||'').replace(/\*\*/g,''),64,y+38,24,936,4);y+=190;}
 if(!reviews.length)lines('Explore my profile for the stories I return to.',64,y+30,26,936,2);
 text('See my full collection and reviews',64,1815,27,'#ff9868',true);text(url.replace('https://',''),64,1870,26);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Could not create profile image.');const file=new File([blob],'rewatch-profile.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:profile.display_name+' on Rewatch',text:'Explore my Rewatch profile: '+url});return;}const a=document.createElement('a'),objectUrl=URL.createObjectURL(blob);a.href=objectUrl;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
}
