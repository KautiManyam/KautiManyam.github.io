import { writeFileSync } from 'node:fs';
const palette = { top: '#97b377', left: '#678858', right: '#486a4b' };
function iso(x, y, z) { return [240 + (x-z)*17, 105 + (x+z)*8 - y*17]; }
function cube(x,y,z,w,h,d,colors) {
  const points = [[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d],[x,y,z+d],[x+w,y,z+d],[x+w,y,z]].map(p=>iso(...p));
  const poly=(ids,c)=>`<polygon points="${ids.map(i=>points[i].join(',')).join(' ')}" fill="${c}"/>`;
  return poly([3,2,5,4],colors[1])+poly([1,6,5,2],colors[2])+poly([0,1,2,3],colors[0]);
}
const green=['#9bb77d','#698d56','#50744e'],wood=['#b89870','#97734f','#735d45'],cream=['#eee0b5','#c6bc99','#a99f7e'],metal=['#82968b','#5d776c','#405b54'];
for(const name of ['roots','engine','data','racing']) {
  let art=cube(-4,-1,-4,8,1,8,wood)+cube(-4,0,-4,8,.4,8,green);
  if(name==='roots') {
    art+=cube(-2,.4,-2,3,2.5,3,cream);
    for(let i=0;i<3;i++)art+=cube(-2.5+i*.45,2.9+i*.45,-2.3,4-i*.9,.5,3.6,['#d8996b','#bd7c50','#9b6147']);
    art+=cube(-.7,.5,1.02,.8,1.6,.1,wood)+cube(2,.5,0,.4,3,.4,wood)+cube(1,2.7,-1,2.5,1.5,2.5,green);
  }else if(name==='engine'){
    art+=cube(-3,.5,-1.5,6,.3,3,metal);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;art+=cube(Math.cos(a)*2,3+Math.sin(a)*2,0,.5,.5,.5,['#e9c27d','#c39457','#a57c4e']);}
    art+=cube(-2.5,1,.3,.7,.7,.7,green)+cube(2,1,.3,.7,.7,.7,['#d59b81','#bc8267','#9e664c']);
  }else if(name==='data'){
    art=cube(-4,-1,-4,8,1,8,['#b8d8db','#87b5bf','#6a99a6'])+cube(-4,0,-4,8,.4,8,['#edf4eb','#c8dddb','#a4c6cf']);
    for(const [x,z,h]of [[-2,-2,5],[1,-3,7],[2,1,4],[-3,1,3]])art+=cube(x,.5,z,1,h,1,['#c9e7e5','#96cbd1','#6ba8b7']);
    art+=cube(-1,.5,1,2,1.3,1.3,wood)+cube(-1,1.8,1,2,.3,1.3,metal);
  }else{
    art+=cube(-3,.5,-3,6,.1,6,metal)+cube(-2,.6,-2,4,.1,4,green);
    art+=cube(-1.8,.8,1.7,2.8,.4,1,['#e6c779','#bc9d50','#927b44']);
    for(const x of [-1.4,.5]) for(const z of [1.5,2.6]) art+=cube(x,.7,z,.6,.7,.3,['#5c655b','#3f4a42','#2f3b35']);
    art+=cube(-.7,1.2,1.8,.8,.5,.8,metal);
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 240"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#e8eddf"/><stop offset="1" stop-color="#d0ddc8"/></linearGradient><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" fill="none" stroke="#809572" opacity=".12"/></pattern></defs><path fill="url(#g)" d="M0 0h480v240H0z"/><path fill="url(#grid)" d="M0 0h480v240H0z"/><ellipse cx="240" cy="188" rx="111" ry="20" fill="#56785b" opacity=".1"/>${art}<path d="M30 30h12m-6-6v12M430 196h12m-6-6v12" stroke="#7a966c" opacity=".7"/></svg>`;
  writeFileSync(new URL(`../public/projects/${name}-voxel.svg`,import.meta.url),svg);
}
console.log('Four original voxel project illustrations generated.');
