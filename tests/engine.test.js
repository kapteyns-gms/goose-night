const vm=require('vm'),fs=require('fs'),assert=require('assert');
for(const f of ['data','i18n','engine'])vm.runInThisContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'));
const mk=n=>{const h=new Host();for(let i=0;i<n;i++)h.join('k'+i,'P'+i);return h};
// secrets
let h=mk(4);h.act('p1',{a:'start',game:'spy'});let r=h.r;
h.players.forEach(p=>{const v=JSON.stringify(h.view(p.id));if(p.id===r.spy){assert(!h.view(p.id).secret);assert(!v.includes('"place"'))}else{assert.equal(h.view(p.id).secret,r.place);assert(!('spy'in h.view(p.id)))}});
assert(!JSON.stringify(h.view('tv')).includes(r.place));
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
for(let i=0;i<6;i++){h2.nextQ();if(i==2||i==4){assert.equal(h2.s.phase,'q-power');h2.act('p1',{a:'power',who:'p2',kind:'ice'});h2.ask();assert.equal(h2.view('p2').hit.length,1)}
 assert.equal(h2.s.phase,'q-ask');assert(!('right'in h2.view('p2')));h2.act('p1',{a:'answer',i:h2.s.right});h2.act('p1',{a:'answer',i:0});h2.act('p2',{a:'answer',i:(h2.s.right+1)%4});h2.show()}
h2.nextQ();assert.equal(h2.s.phase,'q-end');assert.equal(h2.get('p1').q,6000);assert.equal(h2.get('p2').q,0);
h2.act('p1',null);h2.act('p1',{a:'answer',i:'x'});
// language: same shape in both, room can switch in the lobby
const {pl,en}=DATA;for(const k of ['questions','places','spyQuestions','robots','family','vague'])assert.equal(pl[k].length,en[k].length,k);
assert.deepEqual(Object.keys(pl.host).sort(),Object.keys(en.host).sort());assert.deepEqual(pl.places.map(p=>p.id),en.places.map(p=>p.id));
for(const d of [pl,en])d.questions.forEach(q=>assert.equal(new Set(q.a).size,4));
assert.deepEqual(Object.keys(TEXT.pl).sort(),Object.keys(TEXT.en).sort());for(const k in TEXT.en)assert.equal(typeof TEXT.pl[k],typeof TEXT.en[k],k);
const h3=mk(2);h3.act('p1',{a:'robot'});assert.equal(h3.players[2].name,'Bip');h3.act('p1',{a:'lang',lang:'en'});assert.equal(h3.players[2].name,'Beep');assert.equal(h3.players[0].name,'P0');h3.act('p2',{a:'lang',lang:'pl'});assert.equal(h3.lang,'en');
console.log('rules ok');process.exit(0);
