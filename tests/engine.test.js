const vm=require('vm'),fs=require('fs'),assert=require('assert');
for(const f of ['questions','data','i18n','engine'])vm.runInThisContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'));
const mk=n=>{const h=new Host();for(let i=0;i<n;i++)h.join('k'+i,'P'+i);return h};
// secrets
let h=mk(4);h.act('p1',{a:'start',game:'spy'});let r=h.r;
h.players.forEach(p=>{if(p.id===r.spy){assert(!h.view(p.id).secret);assert(!('place'in h.view(p.id)))}else{assert.equal(h.view(p.id).secret,r.place);assert(!('spy'in h.view(p.id)))}});
{const v=h.view('tv');assert(!('place'in v)&&!('secret'in v)&&!('spy'in v));assert(v.wall.includes(r.place));assert.equal(v.wall.length,12)}
h.players.forEach(p=>h.act(p.id,{a:'ready'}));assert.equal(h.s.phase,'spy-talk');
const inn=r.ids.filter(i=>i!==r.spy);
h.act(inn[0],{a:'stop'});assert.equal(h.s.phase,'spy-stop');h.act(inn[1],{a:'accuse',who:r.spy});assert.equal(h.s.phase,'spy-stop');
h.act(inn[0],{a:'place',place:r.place});assert.equal(h.s.phase,'spy-stop');
h.act(inn[0],{a:'accuse',who:inn[1]});h.verdict(inn[0],inn[1]);assert.equal(h.s.phase,'spy-miss');h.turn();
h.act(inn[0],{a:'stop'});assert.equal(h.s.phase,'spy-talk','one guess each');
h.act(inn[1],{a:'stop'});h.act(inn[1],{a:'accuse',who:r.spy});h.verdict(inn[1],r.spy);assert.equal(h.s.why,'caught');assert.equal(h.get(inn[1]).spy,2);assert.equal(h.get(r.spy).spy,0);
// spy guesses the place
h.act('tv',{a:'start',game:'spy'});r=h.r;h.turn();h.act(r.spy,{a:'stop'});h.act(r.spy,{a:'place',place:r.place});h.endSpy('placeRight',r.spy);assert(h.get(r.spy).spy>=3);
// asked player leaves -> moves on; two players can't start spy
h.act('tv',{a:'start',game:'spy'});h.turn();const a=h.s.asked;h.leave(h.get(a).key);assert.notEqual(h.s.asked,a);clearTimeout(h.timer);
let h2=mk(2);h2.act('p1',{a:'start',game:'spy'});assert.equal(h2.s.phase,'lobby');
// quiz
h2.act('p2',{a:'start',game:'quiz'});assert.equal(h2.s.phase,'lobby','only captain starts');
h2.act('p1',{a:'start',game:'quiz'});
const seenQ=new Set();for(let i=0;i<8;i++){h2.nextQ();
 if(i%2===0){assert.equal(h2.s.phase,'q-pick');const by=h2.s.by,o=by==='p1'?'p2':'p1',c=h2.s.cats[1];h2.act(o,{a:'cat',cat:c});assert(!h2.s.cat);h2.act(by,{a:'cat',cat:c});assert.equal(h2.s.cat,c);clearTimeout(h2.timer);h2.before()}
 if(i===2||i===4||i===6){assert.equal(h2.s.phase,'q-power');const no=Host.KINDS.find(k=>!h2.s.offer.p1.includes(k));h2.act('p1',{a:'power',who:'p2',kind:no});assert(!h2.s.picks.p1,'only offered kinds');const k=i===2?'ice':i===4?'bet':'steal';h2.s.offer.p1=[k];h2.act('p1',{a:'power',who:'p2',kind:k});h2.hits();assert.equal(h2.s.phase,'q-hit');h2.ask();assert.equal(h2.view('p2').hit.length,1);assert.equal(h2.view('p1').hit.length,0)}
 assert.equal(h2.s.phase,'q-ask');assert(!seenQ.has(h2.s.q));seenQ.add(h2.s.q);assert(!('right'in h2.view('p2')));const good=i===6;h2.act('p1',{a:'answer',i:h2.s.right});h2.act('p1',{a:'answer',i:0});h2.act('p2',{a:'answer',i:good?h2.s.right:(h2.s.right+1)%4});h2.show();
 if(i===4)assert.deepEqual(h2.s.fx.map(f=>f.n),[400]);if(i===6){assert.equal(h2.s.fx[0].n,500);assert.equal(h2.s.gain.p1,1500);assert.equal(h2.s.gain.p2,500)}}
h2.nextQ();assert.equal(h2.s.phase,'q-end');assert.equal(h2.get('p1').q,8900);assert.equal(h2.get('p2').q,500);
assert.equal(h2.evening()[0].pts,6);assert.equal(h2.evening()[1].pts,4);
// who is most likely to
const m=mk(4);m.act('p1',{a:'start',game:'likely'});assert.equal(m.s.phase,'m-intro');m.nextVote();
m.act('p1',{a:'vote',who:'p3'});m.act('p1',{a:'vote',who:'p2'});m.act('p2',{a:'vote',who:'p3'});m.act('p3',{a:'vote',who:'p1'});
assert(!JSON.stringify(m.view('tv')).includes('votes'));assert.equal(m.view('p2').mine,'p3');m.reveal();assert.deepEqual(m.s.top,['p3']);assert.equal(m.get('p1').m,1);assert.equal(m.get('p3').m,0);
for(let i=0;i<8;i++)m.nextVote();assert.equal(m.s.phase,'m-end');
// evening table and gala: everybody gets one award, then a clean slate
m.act('p1',{a:'eve'});assert.equal(m.s.phase,'eve');m.act('p1',{a:'gala'});assert.equal(m.s.list.length,4);assert.equal(new Set(m.s.list.map(x=>x.id)).size,4);
clearTimeout(m.timer);m.s.i=4;m.act('p1',{a:'fresh'});assert.equal(m.eve.games,0);
// a player who comes back keeps the evening points
h2.leave('k0');h2.act('p2',{a:'start',game:'quiz'});const back=h2.join('k0','P0');assert.equal(h2.eve.all.k0.pts,6);assert.equal(h2.eve.all.k0.id,back.id);clearTimeout(h2.timer);
// midnight stops any game and gives it back
{const n=mk(3);n.act('p1',{a:'start',game:'quiz'});n.nextQ();n.picked(n.s.cats[0]);clearTimeout(n.timer);n.before();const q=n.s.q;n.midnight(Date.now()+20);assert.equal(n.s.phase,'ny');n.act('p1',{a:'home'});assert.equal(n.s.phase,'ny');n.next();assert(n.view('p2').boom);n.next();assert.equal(n.s.phase,'q-ask');assert.equal(n.s.q,q);assert(n.left()>15000);clearTimeout(n.timer)}
h2.act('p1',null);h2.act('p1',{a:'answer',i:'x'});
// language: same shape in both, room can switch in the lobby
const {pl,en}=DATA;for(const k of ['likely','places','spyQuestions','robots','family','vague'])assert.equal(pl[k].length,en[k].length,k);
assert.deepEqual(Object.keys(pl.host).sort(),Object.keys(en.host).sort());assert.deepEqual(pl.places.map(p=>p.id),en.places.map(p=>p.id));
QUESTIONS.forEach(q=>[1,2].forEach(l=>{assert.equal(q[l].length,3);assert.equal(new Set(q[l][1].split('|')).size,4,q[l][0])}));for(const k in pl.host)for(const d of [pl,en])d.host[k].forEach(x=>assert(!x.includes('{n}')||x.includes('||')&&!x.split('||')[1].includes('{n}'),x));
assert.deepEqual(Object.keys(TEXT.pl).sort(),Object.keys(TEXT.en).sort());for(const k in TEXT.en)assert.equal(typeof TEXT.pl[k],typeof TEXT.en[k],k);
const h3=mk(2);h3.act('p1',{a:'robot'});assert.equal(h3.players[2].name,'Bip');h3.act('p1',{a:'lang',lang:'en'});assert.equal(h3.players[2].name,'Beep');assert.equal(h3.players[0].name,'P0');h3.act('p2',{a:'lang',lang:'pl'});assert.equal(h3.lang,'en');
console.log('rules ok');process.exit(0);
