import p from 'puppeteer-core';import fs from 'fs';const [,,dir,scale,...ts]=process.argv;
const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files','--ignore-gpu-blocklist']});
const g=await b.newPage();g.on('console',m=>console.log(m.text().slice(0,600)));g.on('pageerror',e=>console.log('ERR',e.message));
await g.goto('file://'+process.cwd()+'/dev.html');const d=JSON.parse(fs.readFileSync(dir+'/data.json'));
console.log(JSON.stringify(await g.evaluate(async(d,s)=>{await document.fonts.load('600 50px Fredoka');await document.fonts.load('700 50px Fredoka');F.CAP.push(...d.cap);return F.init(document.getElementById('c'),s,d.env)},d,+scale)));
fs.mkdirSync('shots',{recursive:true});for(const t of ts){const T=Date.now();const u=await g.evaluate(t=>{F.renderAt(t);return document.getElementById('c').toDataURL('image/jpeg',.88)},+t);fs.writeFileSync(`shots/${(+t).toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));console.log(t,Date.now()-T)}await b.close();
