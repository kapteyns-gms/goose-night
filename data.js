/* All the content lives here: add questions and places freely. */
(function (G) {
  G.DATA = {
  pl: {
    // Quiz: pierwsza odpowiedź jest zawsze poprawna, gra sama je miesza.
    questions: [
      { q: 'Ile serc ma ośmiornica?', a: ['Trzy', 'Jedno', 'Pięć', 'Osiem'], fact: 'Trzy serca, a i tak nie dzwoni do mamy.' },
      { q: 'Na której planecie doba trwa dłużej niż rok?', a: ['Wenus', 'Mars', 'Jowisz', 'Neptun'], fact: 'Wenus! Wyobraźcie sobie poniedziałek dłuższy niż rok.' },
      { q: 'Dlaczego flamingi są różowe?', a: ['Od jedzenia', 'Od słońca', 'Ze wstydu', 'Od zimnej wody'], fact: 'Od jedzenia! Ja jem trawę i proszę, śnieżna biel.' },
      { q: 'Co może się nie zepsuć nawet przez tysiące lat?', a: ['Miód', 'Ser', 'Chleb', 'Banany'], fact: 'Miód! W przeciwieństwie do tego czegoś w głębi waszej lodówki.' },
      { q: 'Jaki kolor ma skóra niedźwiedzia polarnego pod futrem?', a: ['Czarny', 'Biały', 'Różowy', 'Niebieski'], fact: 'Czarny. Bardzo proszę tego nie sprawdzać.' },
      { q: 'Jaki kształt ma kupa wombata?', a: ['Kostki', 'Kulki', 'Gwiazdki', 'Sprężynki'], fact: 'Kostki! A mówili, że to program na poziomie.' },
      { q: 'Który ptak potrafi latać do tyłu?', a: ['Koliber', 'Pingwin', 'Orzeł', 'Gęś'], fact: 'Koliber. Straszny z niego pozer.' },
      { q: 'Jak nazywa się stolica Australii?', a: ['Canberra', 'Sydney', 'Melbourne', 'Perth'], fact: 'Canberra. Sydney do dziś się obraża.' },
      { q: 'Który owoc nosi pestki na zewnątrz?', a: ['Truskawka', 'Jabłko', 'Pomarańcza', 'Melon'], fact: 'Truskawka. Zero wstydu.' },
      { q: 'Które zwierzę jest najwyższe na świecie?', a: ['Żyrafa', 'Słoń', 'Struś', 'Wielbłąd'], fact: 'Żyrafa. Beznadziejna w chowanego.' },
      { q: 'Jaki kolor powstanie z niebieskiej i żółtej farby?', a: ['Zielony', 'Fioletowy', 'Pomarańczowy', 'Brązowy'], fact: 'Zielony! Albo zniszczony dywan.' },
      { q: 'Ile nóg ma pająk?', a: ['Osiem', 'Sześć', 'Dziesięć', 'Dwanaście'], fact: 'Osiem. Pomyślcie, ile wydaje na skarpetki.' }
    ],
    // Teksty prowadzącego. {n} to imię gracza, zawsze w mianowniku.
    host: {
      intro: ['Dobry wieczór! Jestem Gąsław Gęgała. Mam mikrofon, muchę i zero kwalifikacji.', 'Witam! Gąsław Gęgała, jedyny prowadzący, który szczypie.'],
      ask: ['Palce w gotowości. Mózg opcjonalnie.', 'To łatwe. Sam musiałem sprawdzić.', 'Spokojnie, bez pośpiechu. Żartuję, szybciej!', 'Mój kuzyn kaczor na tym poległ.', 'Nie podpowiadamy! Tak, {n}, widzę cię.', '{n}, myśl ciszej. Słyszę cię aż tutaj.'],
      power: ['Czas na podłość! Zrób przykrość komuś, kogo kochasz.', 'Pora zepsuć wieczór komuś z rodziny. Wybieraj mądrze.'],
      all: ['Wszyscy dobrze? Czuję się oszukany.', 'Komplet poprawnych! Kto wam podpowiada?'],
      none: ['Nikt. Ani jedna osoba. Jestem taki dumny.', 'Zero poprawnych. Kanapa poradziłaby sobie lepiej.'],
      some: ['Brawo, {n}! Z resztą porozmawiam później.', 'Najszybciej: {n}. Proszę sprawdzić rękawy.', '{n} to wie! Albo zgaduje. Ja nie oceniam. No dobra, oceniam.'],
      tie: ['Remis! Żądam pojedynku. Na poduszki.'],
      end: ['Wygrywa {n}! Proszę o brawa. Mam to w umowie.', 'Mistrzostwo zdobywa {n}! W nagrodę zero zmywania.'],
      brief: ['Jedno z was jest szpiegiem. Zerknij na telefon i zachowaj kamienną twarz.'],
      stop: ['Stop! {n} ma coś do powiedzenia.'],
      drum: ['Uuu. Odważnie. Poproszę werble.'],
      miss: ['Pudło! {n} nie jest szpiegiem. I trochę się obraża.'],
      caught: ['Mamy cię, {n}! Najgorszy szpieg od czasów mojego wujka.'],
      escaped: ['Szpieg to {n}, a wy nic! Kompletnie nic!'],
      placeRight: ['{n} zna to miejsce! Co za przebiegły szpieg.'],
      placeWrong: ['Oj, {n}. Było blisko. A nie, wcale nie było.']
    },
    // Szpieg: podpowiedzi mówią tylko roboty.
    places: [
      { id: 'beach', name: 'Plaża', hints: ['Zawsze biorę coś do leżenia.', 'Jeszcze tydzień później sypało mi się z butów.', 'Najlepiej latem.'] },
      { id: 'zoo', name: 'Zoo', hints: ['Niektórzy dziwnie się na mnie gapili.', 'Nie wolno nikogo karmić.', 'Zapach zależy od tego, gdzie staniesz.'] },
      { id: 'space', name: 'Stacja kosmiczna', hints: ['Trudno tam odstawić kubek.', 'Widok jest niesamowity.', 'Nie da się wyskoczyć na chwilę na dwór.'] },
      { id: 'pirate', name: 'Statek piracki', hints: ['Stroje są tam trochę staromodne.', 'Trochę mnie mdliło.', 'Nie każdemu można tam ufać.'] },
      { id: 'market', name: 'Supermarket', hints: ['Miała być jedna rzecz, a wyszło jak zawsze.', 'Kolejka jest najgorsza.', 'Czyjeś dziecko płakało.'] },
      { id: 'castle', name: 'Zamek', hints: ['Zimą musi tam być chłodno.', 'Strasznie dużo schodów.', 'Bez zaproszenia trudno wejść.'] },
      { id: 'dentist', name: 'Dentysta', hints: ['Trochę się tam stresuję.', 'Głównie się leży.', 'Trudno tam rozmawiać.'] },
      { id: 'cinema', name: 'Kino', hints: ['Trzeba tam być cicho.', 'Przekąski kosztują majątek.', 'Nie widać, kto siedzi obok.'] }
    ],
    vague: ['No wiecie. Jak zwykle.', 'To zależy od dnia.', 'Raczej tak. Chyba.', 'Moja ciocia wie lepiej.', 'Bardzo dobre pytanie. Następne!'],
    spyQuestions: ['Czym tam pachnie?', 'W co się tam ubrać?', 'Czy warto zabrać tam babcię?', 'Co jest tam najgłośniejsze?', 'Jak długo chcesz tam zostać?', 'Czego lepiej tam nie zabierać?', 'Jak się czujesz, kiedy trzeba już iść?', 'Co widać tam najpierw?', 'Kto tam pracuje?', 'Czy to dobre miejsce na pierwszą randkę?', 'Co może tam pójść bardzo źle?', 'Co ludzie robią tam rękami?', 'Lepiej iść tam w dzień czy w nocy?', 'Co można tam zjeść?', 'Czy psu by się tam podobało?', 'Po co się tam chodzi?'],
    family: ['Szef', 'Babcia', 'Tata', 'Zosia'],
    robots: ['Bip', 'Trybik', 'Toster', 'Śrubka', 'Blaszak', 'Kabelek', 'Dynamo']
  },
  en: {
    // Quiz: the first answer is always the right one, the game shuffles them.
    questions: [
      { q: 'How many hearts does an octopus have?', a: ['Three', 'One', 'Five', 'Eight'], fact: 'Three hearts, and still it never calls its mother.' },
      { q: 'On which planet does one day last longer than one year?', a: ['Venus', 'Mars', 'Jupiter', 'Neptune'], fact: 'Venus! Imagine a Monday that lasts longer than a year.' },
      { q: 'What do you call a group of flamingos?', a: ['A flamboyance', 'A disco', 'A tutu', 'A pinkness'], fact: 'A flamboyance. A group of geese is called management.' },
      { q: 'Which food can stay good for thousands of years?', a: ['Honey', 'Cheese', 'Bread', 'Bananas'], fact: 'Honey! Unlike the thing at the back of your fridge.' },
      { q: 'What colour is the skin under a polar bear\'s fur?', a: ['Black', 'White', 'Pink', 'Blue'], fact: 'Black. Please do not go and check.' },
      { q: 'What shape is wombat poo?', a: ['Cubes', 'Balls', 'Stars', 'Spirals'], fact: 'Cubes! And they told me this was a classy show.' },
      { q: 'Which bird can fly backwards?', a: ['Hummingbird', 'Penguin', 'Eagle', 'Goose'], fact: 'The hummingbird. Show-off.' },
      { q: 'What is the capital of Australia?', a: ['Canberra', 'Sydney', 'Melbourne', 'Perth'], fact: 'Canberra. Sydney is still upset about it.' },
      { q: 'Which fruit wears its seeds on the outside?', a: ['Strawberry', 'Apple', 'Orange', 'Melon'], fact: 'The strawberry. No shame at all.' },
      { q: 'What is the tallest animal in the world?', a: ['Giraffe', 'Elephant', 'Ostrich', 'Camel'], fact: 'The giraffe. Terrible at hide and seek.' },
      { q: 'What do you get if you mix blue and yellow paint?', a: ['Green', 'Purple', 'Orange', 'Brown'], fact: 'Green! Or a ruined carpet.' },
      { q: 'How many legs does a spider have?', a: ['Eight', 'Six', 'Ten', 'Twelve'], fact: 'Eight. Think of the money it spends on socks.' }
    ],
    // What the host says. {n} is a player's name.
    host: {
      intro: ['Good evening! I am Monty Honk. I have a microphone, a bow tie and no qualifications.', 'Welcome! I am Monty Honk, the only host who bites.'],
      ask: ['Fingers ready. Brains optional.', 'This one is easy. I had to look it up.', 'Take your time. Actually, do not.', 'My cousin the duck got this wrong.', 'No shouting the answer. Looking at you, {n}.', 'Think hard, {n}. I can hear it from here.'],
      power: ['Power play! Be horrible to somebody you love.', 'Time to ruin a relative\'s evening. Choose wisely.'],
      all: ['Everybody was right? I feel cheated.', 'All correct! Who gave you the answers?'],
      none: ['Nobody. Not one. I am so proud.', 'Zero correct. The sofa would have done better.'],
      some: ['Well done, {n}! The rest of you, we will talk later.', '{n} was fastest. Somebody check those sleeves.', '{n} knew it! Or guessed. I do not judge. I do.'],
      end: ['{n} wins! Please clap. I am contractually required to ask.', 'The champion is {n}! The prize is not doing the dishes.'],
      tie: ['A tie! I demand a duel. With pillows.'],
      brief: ['One of you is a spy. Peek at your phone, and keep a straight face.'],
      stop: ['Stop everything! {n} has something to say.'],
      drum: ['Ooh. Bold. Drum roll please.'],
      miss: ['Wrong! {n} is innocent, and a little hurt.'],
      caught: ['Got you, {n}! Worst spy since my uncle.'],
      escaped: ['{n} was the spy all along, and nobody noticed!'],
      placeRight: ['{n} worked it out! What a sneaky spy.'],
      placeWrong: ['Oh, {n}. So close. Actually, not close at all.']
    },
    // Spy: hints are only used by robot players, who cannot talk.
    places: [
      { id: 'beach', name: 'Beach', hints: ['I always bring something to lie on.', 'I found bits of it in my shoes a week later.', 'Better in summer.'] },
      { id: 'zoo', name: 'Zoo', hints: ['Some of them stared at me.', 'You should not feed anyone.', 'The smell depends on where you stand.'] },
      { id: 'space', name: 'Space station', hints: ['It is hard to put your cup down.', 'The view is excellent.', 'You cannot just pop outside.'] },
      { id: 'pirate', name: 'Pirate ship', hints: ['The dress code is a bit old-fashioned.', 'I felt slightly sick.', 'I would not trust everybody there.'] },
      { id: 'market', name: 'Supermarket', hints: ['I went in for one thing.', 'The queue is the worst part.', 'Somebody\'s child was crying.'] },
      { id: 'castle', name: 'Castle', hints: ['Cold in winter, I imagine.', 'So many stairs.', 'It is hard to get in without an invitation.'] },
      { id: 'dentist', name: 'Dentist', hints: ['I was quite nervous.', 'You mostly lie there.', 'I could not really talk.'] },
      { id: 'cinema', name: 'Cinema', hints: ['Please be quiet there.', 'I paid too much for a snack.', 'I could not see who was next to me.'] }
    ],
    vague: ['Oh, you know. The usual.', 'It depends on the day, really.', 'I would say yes. Mostly.', 'My aunt would know better.', 'That is a very good question. Next!'],
    spyQuestions: ['What can you smell there?', 'What would you wear there?', 'Would you take your grandma there?', 'What is the loudest thing there?', 'How long would you like to stay?', 'What would be strange to bring along?', 'How do you feel when it is time to leave?', 'What is the first thing you see?', 'Who works there?', 'Would you go there on a first date?', 'What could go badly wrong there?', 'What do people do there with their hands?', 'Is it better by day or by night?', 'What would you eat there?', 'Would a dog enjoy it?', 'Why were you there last time?'],
    family: ['Boss', 'Grandma', 'Dad', 'Mia'],
    robots: ['Beep', 'Gizmo', 'Toaster', 'Bolt', 'Widget', 'Sprocket', 'Dynamo']
  }
  };
})(typeof window === 'undefined' ? globalThis : window);
