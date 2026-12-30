const {chromium}=require('/opt/node22/lib/node_modules/playwright');const assert=require('assert');
const U='http://localhost:8099/index.html?dev=9000';
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[];
 const page=async(o,n)=>{const c=await b.newContext(o);const p=await c.newPage();p.on('pageerror',e=>errs.push(n+': '+e.message));return p};
 const S=(p,n)=>p.screenshot({path:`shots/${n}.png`});
 const tv=await page({viewport:{width:1280,height:720}},'tv');await tv.goto(U);await S(tv,'landing');await tv.click('#as-tv');
 await tv.waitForSelector('.join strong',{timeout:15000});const code=await tv.textContent('.join strong');console.log('room',code);
 const ph=[];for(const n of ['Piotrek','Ania','Łukasz','<b>Żółć']){const p=await page({viewport:{width:375,height:667},hasTouch:true,isMobile:true},n);await p.goto(U+'#'+code);if(!ph.length)await S(p,'join');await p.fill('#nick',n);await p.click('.joinform .main');await p.waitForSelector('.pad',{timeout:15000});ph.push(p)}
 await tv.waitForTimeout(800);await S(tv,'lobby');await S(ph[0],'ph-lobby');
 if(process.argv[2]!='spy'){
 await ph[0].click('main .redb');await tv.waitForTimeout(900);await S(tv,'q-intro');await ph[0].click('main button');
 for(let i=0;i<6;i++){
  if(i==2||i==4){await tv.waitForSelector('.ph-q-power');await tv.waitForTimeout(500);if(i==2)await S(tv,'q-power');
   for(let k=0;k<4;k++){await ph[k].click('.face >> nth='+(k==0?0:0));if(k==1&&i==2)await S(ph[1],'ph-power');await ph[k].click(k%2?'.slime':'.ice')}}
  await tv.waitForSelector('.ph-q-ask');await tv.waitForTimeout(500);await S(tv,'q-ask'+i);
  for(let k=0;k<4;k++){const p=ph[k];if(i==2)await S(p,'ph-ask-hit'+k);while(await p.$('.iceblock'))await p.click('.iceblock');while(await p.$('.goo'))await p.click('.goo >> nth=0');if(!i&&!k)await S(p,'ph-ask');await p.click('.opt >> nth='+((k+i)%4))}
  await tv.waitForSelector('.ph-q-show');await tv.waitForTimeout(500);if(i<3){await S(tv,'q-show'+i);await S(ph[0],'ph-show'+i)}
  if(i==0){ // phone reload mid-game keeps seat
   await ph[3].reload();await ph[3].waitForSelector('.pad',{timeout:15000});assert.equal(await tv.locator('.who').count(),4)}
  await ph[0].click('main > button')}
 await tv.waitForSelector('.ph-q-end');await tv.waitForTimeout(500);await S(tv,'q-end');await S(ph[0],'ph-end');
 await ph[0].click('.stack button >> nth=1')}
 if(process.argv[2]=='spy'){await ph[0].click('.spyb');await tv.waitForTimeout(600);await S(tv,'spy-brief');
 const spyIx=[];for(let k=0;k<4;k++){const t=await ph[k].textContent('.secret .face');if(/Jesteś szpiegiem/.test(t))spyIx.push(k)}assert.equal(spyIx.length,1);const sp=spyIx[0];
 const bx=await ph[sp].locator('.secret').boundingBox();await S(ph[sp],'ph-card');await ph[sp].mouse.move(bx.x+50,bx.y+50);await ph[sp].mouse.down();await S(ph[sp],'ph-peek-spy');await ph[sp].mouse.up();
 const inn=[0,1,2,3].filter(k=>k!=sp);const bi=ph[inn[0]];await bi.mouse.move(bx.x+50,bx.y+50);await bi.mouse.down();await S(bi,'ph-peek');await bi.mouse.up();
 for(const p of ph)await p.click('main > .main');await tv.waitForSelector('.ph-spy-talk');await tv.waitForTimeout(500);await S(tv,'spy-talk');await S(ph[0],'ph-talk');
 for(let n=0;n<3;n++){for(const p of ph){const x=await p.$('main > .main');if(x){await S(p,'ph-asked');await x.click();break}}await tv.waitForTimeout(400)}
 // wrong accusation
 const names=['Piotrek','Ania','Łukasz','<b>Żółć'];await bi.click('.stopb');await tv.waitForSelector('.ph-spy-stop');await tv.waitForTimeout(400);await S(tv,'spy-stop');await S(bi,'ph-accuse');
 await bi.locator('.face',{hasText:names[inn[1]]}).last().click();await tv.waitForTimeout(700);await S(tv,'spy-drum');await tv.waitForSelector('.ph-spy-miss');await tv.waitForTimeout(400);await S(tv,'spy-miss');
 await tv.waitForSelector('.ph-spy-talk',{timeout:9000});assert(await bi.locator('.stopb').isDisabled());
 const sec=await bi.textContent('.secret .face b');await ph[sp].click('.stopb');await ph[sp].waitForSelector('text=Gdzie są wszyscy?');await S(ph[sp],'ph-place');
 await ph[sp].locator('main .grid .face',{hasText:sec}).click();await tv.waitForSelector('.ph-spy-end',{timeout:9000});await tv.waitForTimeout(500);await S(tv,'spy-end');await S(ph[0],'ph-spyend');
 // leaving
 await ph[2].context().close();await tv.waitForSelector('.who.off',{timeout:16000});console.log('leaver noticed')}
 console.log('errors',errs);await b.close();process.exit(errs.length?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
