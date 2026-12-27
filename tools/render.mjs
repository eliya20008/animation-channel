// node render.mjs <episode.html> <out.mp4> [extra query]
import p from 'puppeteer-core';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const [,,file,out,qs='ss=1&br=12000000']=process.argv;
const b=await p.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',protocolTimeout:2e7,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling']});
let code=1;try{const g=await b.newPage();g.on('pageerror',e=>console.log('page error:',e.message));await g.goto(pathToFileURL(path.resolve(file)).href+'?'+qs);
  await g.waitForFunction('window.READY||window.FAIL',{timeout:180000});await g.evaluate(()=>{make()});const t=Date.now();let n=0;
  for(;;){await new Promise(r=>setTimeout(r,3000));const s=await g.evaluate(()=>[window.PROG,window.FAIL,!!window.RESULT]);if(++n%20===0)console.log('frame',s[0],Math.round((Date.now()-t)/1000)+'s');if(s[1])throw Error(s[1]);
    if(s[2]){const size=await g.evaluate(()=>RESULT.size),fd=fs.openSync(out,'w');for(let i=0;i<size;i+=6e6){const c=await g.evaluate(async i=>{const u=new Uint8Array(await RESULT.slice(i,i+6e6).arrayBuffer());let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode(...u.subarray(j,j+32768));return btoa(s)},i);fs.writeSync(fd,Buffer.from(c,'base64'))}fs.closeSync(fd);console.log('done',size,Math.round((Date.now()-t)/1000)+'s');code=0;break}}
}catch(e){console.error(e)}finally{await b.close()}process.exit(code);
