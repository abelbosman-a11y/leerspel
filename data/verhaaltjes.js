var VERHAALTJES = {
  "levels": [
    {
      "level": 1, "beschrijving": "2 zinnen, een duidelijk ander woord",
      "verhaaltjes": [
        {"zinnen": ["Tim heeft een hond.", "De hond eet een bos."], "foutje": {"zin": 1, "woord": 4, "goed": "bot", "klanken": {"goed": ["b", "o", "t"], "fout": ["b", "o", "s"]}}},
        {"zinnen": ["Oma bakt een taart.", "Wij eten de kaart op."], "foutje": {"zin": 1, "woord": 3, "goed": "taart", "klanken": {"goed": ["t", "aa", "r", "t"], "fout": ["k", "aa", "r", "t"]}}},
        {"zinnen": ["Ik ga naar bel.", "Ik doe mijn ogen dicht."], "foutje": {"zin": 0, "woord": 3, "goed": "bed", "klanken": {"goed": ["b", "e", "d"], "fout": ["b", "e", "l"]}}},
        {"zinnen": ["Het is warm.", "Wij gaan naar zie."], "foutje": {"zin": 1, "woord": 3, "goed": "zee", "klanken": {"goed": ["z", "ee"], "fout": ["z", "ie"]}}},
        {"zinnen": ["Het regent.", "Ik pak mijn gas."], "foutje": {"zin": 1, "woord": 3, "goed": "jas", "klanken": {"goed": ["j", "a", "s"], "fout": ["g", "a", "s"]}}},
        {"zinnen": ["De koe staat in de wei.", "De koe eet glas."], "foutje": {"zin": 1, "woord": 3, "goed": "gras", "klanken": {"goed": ["g", "r", "a", "s"], "fout": ["g", "l", "a", "s"]}}},
        {"zinnen": ["Ik zie een boot.", "De boot vaart op het kater."], "foutje": {"zin": 1, "woord": 5, "goed": "water", "klanken": {"goed": ["w", "a", "t", "e", "r"], "fout": ["k", "a", "t", "e", "r"]}}},
        {"zinnen": ["De hond is moe.", "Hij gaat in zijn hand liggen."], "foutje": {"zin": 1, "woord": 4, "goed": "mand", "klanken": {"goed": ["m", "a", "n", "d"], "fout": ["h", "a", "n", "d"]}}},
        {"zinnen": ["Ik heb een bal.", "Ik gooi de bal hoop."], "foutje": {"zin": 1, "woord": 4, "goed": "hoog", "klanken": {"goed": ["h", "oo", "g"], "fout": ["h", "oo", "p"]}}},
        {"zinnen": ["Papa rijdt in de auto.", "De auto is spel."], "foutje": {"zin": 1, "woord": 3, "goed": "snel", "klanken": {"goed": ["s", "n", "e", "l"], "fout": ["s", "p", "e", "l"]}}},
        {"zinnen": ["Ik heb honger.", "Ik eet een boek."], "foutje": {"zin": 1, "woord": 3, "goed": "koek", "klanken": {"goed": ["k", "oe", "k"], "fout": ["b", "oe", "k"]}}},
        {"zinnen": ["De vogel zit in de boom.", "Hij zingt een lief."], "foutje": {"zin": 1, "woord": 3, "goed": "lied", "klanken": {"goed": ["l", "ie", "d"], "fout": ["l", "ie", "f"]}}},
        {"zinnen": ["Ik was mijn handen.", "Ik doe dat met zeer."], "foutje": {"zin": 1, "woord": 4, "goed": "zeep", "klanken": {"goed": ["z", "ee", "p"], "fout": ["z", "ee", "r"]}}},
        {"zinnen": ["Ik heb een fiets.", "Mijn fiets heeft twee vielen."], "foutje": {"zin": 1, "woord": 4, "goed": "wielen", "klanken": {"goed": ["w", "ie", "l", "e", "n"], "fout": ["v", "ie", "l", "e", "n"]}}},
        {"zinnen": ["De bal is weg.", "Hij ligt ander de bank."], "foutje": {"zin": 1, "woord": 2, "goed": "onder", "klanken": {"goed": ["o", "n", "d", "e", "r"], "fout": ["a", "n", "d", "e", "r"]}}}
      ]
    },
    {
      "level": 2, "beschrijving": "3 zinnen, een duidelijk ander woord",
      "verhaaltjes": [
        {"zinnen": ["Ik heb een hond.", "Hij heet Max.", "Max eet uit zijn tak."], "foutje": {"zin": 2, "woord": 4, "goed": "bak", "klanken": {"goed": ["b", "a", "k"], "fout": ["t", "a", "k"]}}},
        {"zinnen": ["Wij gaan naar het bos.", "Daar staan veel zomen.", "Ik zie een eekhoorn."], "foutje": {"zin": 1, "woord": 3, "goed": "bomen", "klanken": {"goed": ["b", "o", "m", "e", "n"], "fout": ["z", "o", "m", "e", "n"]}}},
        {"zinnen": ["Oma woont in een huis.", "Het huis heeft een rood dal.", "Ik ga vaak naar oma."], "foutje": {"zin": 1, "woord": 5, "goed": "dak", "klanken": {"goed": ["d", "a", "k"], "fout": ["d", "a", "l"]}}},
        {"zinnen": ["Het is mijn verjaardag.", "Ik krijg een cadeau.", "Ik word zeven haar."], "foutje": {"zin": 2, "woord": 3, "goed": "jaar", "klanken": {"goed": ["j", "aa", "r"], "fout": ["h", "aa", "r"]}}},
        {"zinnen": ["De zoen schijnt.", "Wij gaan naar het strand.", "Ik bouw een kasteel van zand."], "foutje": {"zin": 0, "woord": 1, "goed": "zon", "klanken": {"goed": ["z", "o", "n"], "fout": ["z", "oe", "n"]}}},
        {"zinnen": ["Ik heb een vis.", "Hij is oranje.", "Ik geef hem elke dak eten."], "foutje": {"zin": 2, "woord": 4, "goed": "dag", "klanken": {"goed": ["d", "a", "g"], "fout": ["d", "a", "k"]}}},
        {"zinnen": ["Papa kookt soep.", "De soep is heet.", "Ik blaat op mijn lepel."], "foutje": {"zin": 2, "woord": 1, "goed": "blaas", "klanken": {"goed": ["b", "l", "aa", "s"], "fout": ["b", "l", "aa", "t"]}}},
        {"zinnen": ["Ik ga naar school.", "Mijn juf heet Ans.", "Zij leest ons een boer voor."], "foutje": {"zin": 2, "woord": 4, "goed": "boek", "klanken": {"goed": ["b", "oe", "k"], "fout": ["b", "oe", "r"]}}},
        {"zinnen": ["Het regent hard.", "Ik pak mijn paraplu.", "Nu word ik niet nap."], "foutje": {"zin": 2, "woord": 4, "goed": "nat", "klanken": {"goed": ["n", "a", "t"], "fout": ["n", "a", "p"]}}},
        {"zinnen": ["Ik heb een konijn.", "Het eet kraag wortels.", "Het konijn heeft lange oren."], "foutje": {"zin": 1, "woord": 2, "goed": "graag", "klanken": {"goed": ["g", "r", "aa", "g"], "fout": ["k", "r", "aa", "g"]}}},
        {"zinnen": ["Wij spelen buiten.", "Ik ben de tikker.", "Ik ren heer snel."], "foutje": {"zin": 2, "woord": 2, "goed": "heel", "klanken": {"goed": ["h", "ee", "l"], "fout": ["h", "ee", "r"]}}},
        {"zinnen": ["De baby huilt.", "Hij heeft honger.", "Mama geeft hem kap."], "foutje": {"zin": 2, "woord": 3, "goed": "pap", "klanken": {"goed": ["p", "a", "p"], "fout": ["k", "a", "p"]}}},
        {"zinnen": ["Ik zie een spin.", "Hij maakt een wel.", "Het web is heel mooi."], "foutje": {"zin": 1, "woord": 3, "goed": "web", "klanken": {"goed": ["w", "e", "b"], "fout": ["w", "e", "l"]}}},
        {"zinnen": ["Opa heeft een boot.", "Wij varen op het beer.", "Ik zie een eend."], "foutje": {"zin": 1, "woord": 4, "goed": "meer", "klanken": {"goed": ["m", "ee", "r"], "fout": ["b", "ee", "r"]}}},
        {"zinnen": ["Het is koud.", "Ik doe mijn mits op.", "Ook mijn das gaat om."], "foutje": {"zin": 1, "woord": 3, "goed": "muts", "klanken": {"goed": ["m", "u", "t", "s"], "fout": ["m", "i", "t", "s"]}}}
      ]
    },
    {
      "level": 3, "beschrijving": "4 zinnen, een woord dat erop lijkt",
      "verhaaltjes": [
        {"zinnen": ["Sam gaat naar de bakker.", "Hij koopt een brood.", "Het brood is nog worm.", "Het ruikt heel lekker."], "foutje": {"zin": 2, "woord": 4, "goed": "warm", "klanken": {"goed": ["w", "a", "r", "m"], "fout": ["w", "o", "r", "m"]}}},
        {"zinnen": ["Wij hebben een tuin.", "In de tuin staat een boom.", "In de zoom hangt een bal.", "Hoe komt die daar nou?"], "foutje": {"zin": 2, "woord": 2, "goed": "boom", "klanken": {"goed": ["b", "oo", "m"], "fout": ["z", "oo", "m"]}}},
        {"zinnen": ["Noor heeft een pop.", "De pop heeft een jurk aan.", "De jurk is geel.", "Noor kamt het baar van de pop."], "foutje": {"zin": 3, "woord": 3, "goed": "haar", "klanken": {"goed": ["h", "aa", "r"], "fout": ["b", "aa", "r"]}}},
        {"zinnen": ["Ik ga met papa vissen.", "We zitten aan de kans.", "Ik heb beet!", "Het is een grote vis."], "foutje": {"zin": 1, "woord": 4, "goed": "kant", "klanken": {"goed": ["k", "a", "n", "t"], "fout": ["k", "a", "n", "s"]}}},
        {"zinnen": ["De hond van Bas is ziek.", "Hij boet naar de dokter.", "De dokter geeft hem een prik.", "Daarna is hij weer blij."], "foutje": {"zin": 1, "woord": 1, "goed": "moet", "klanken": {"goed": ["m", "oe", "t"], "fout": ["b", "oe", "t"]}}},
        {"zinnen": ["Het is herfst.", "De blaadjes ballen van de bomen.", "Ik spring in een berg blad.", "Dat is leuk!"], "foutje": {"zin": 1, "woord": 2, "goed": "vallen", "klanken": {"goed": ["v", "a", "l", "l", "e", "n"], "fout": ["b", "a", "l", "l", "e", "n"]}}},
        {"zinnen": ["Mama maakt pannenkoeken.", "Ik doe er stroom op.", "Ik eet er drie.", "Mijn buik is vol."], "foutje": {"zin": 1, "woord": 3, "goed": "stroop", "klanken": {"goed": ["s", "t", "r", "oo", "p"], "fout": ["s", "t", "r", "oo", "m"]}}},
        {"zinnen": ["Er staat een paard in de wei.", "Het baard eet gras.", "Ik geef het een wortel.", "Het paard is mijn vriend."], "foutje": {"zin": 1, "woord": 1, "goed": "paard", "klanken": {"goed": ["p", "aa", "r", "d"], "fout": ["b", "aa", "r", "d"]}}},
        {"zinnen": ["Wij gaan op reis.", "We gaan met het vliegtuig.", "Ik zit bij het room.", "Ik zie de wolken."], "foutje": {"zin": 2, "woord": 4, "goed": "raam", "klanken": {"goed": ["r", "aa", "m"], "fout": ["r", "oo", "m"]}}},
        {"zinnen": ["Ik heb een nieuwe bal.", "De bal is rand en rood.", "Ik schop de bal over het hek.", "Oei, weg is de bal!"], "foutje": {"zin": 1, "woord": 3, "goed": "rond", "klanken": {"goed": ["r", "o", "n", "d"], "fout": ["r", "a", "n", "d"]}}},
        {"zinnen": ["In de klas is het stil.", "Wij lezen een boek.", "Ik lees over een draak.", "De draak spuwt duur."], "foutje": {"zin": 3, "woord": 3, "goed": "vuur", "klanken": {"goed": ["v", "uu", "r"], "fout": ["d", "uu", "r"]}}},
        {"zinnen": ["Het is zomer.", "Wij eten een ijsje.", "Mijn ijsje smelt in de zin.", "Mijn handen zijn plakkerig."], "foutje": {"zin": 2, "woord": 5, "goed": "zon", "klanken": {"goed": ["z", "o", "n"], "fout": ["z", "i", "n"]}}},
        {"zinnen": ["Ik help papa in de tuin.", "We planten een boom.", "Ik graad een gat.", "Papa zet de boom erin."], "foutje": {"zin": 2, "woord": 1, "goed": "graaf", "klanken": {"goed": ["g", "r", "aa", "f"], "fout": ["g", "r", "aa", "d"]}}},
        {"zinnen": ["De hond zoekt zijn bot.", "Het dot ligt onder de bank.", "De hond kruipt eronder.", "Hij is er heel blij mee."], "foutje": {"zin": 1, "woord": 1, "goed": "bot", "klanken": {"goed": ["b", "o", "t"], "fout": ["d", "o", "t"]}}},
        {"zinnen": ["Wij gaan naar de dierentuin.", "Ik zie een aap.", "De aas eet een banaan.", "Hij gooit de schil naar ons."], "foutje": {"zin": 2, "woord": 1, "goed": "aap", "klanken": {"goed": ["aa", "p"], "fout": ["aa", "s"]}}}
      ]
    },
    {
      "level": 4, "beschrijving": "5 zinnen, een woord dat erop lijkt, vaker b/d",
      "verhaaltjes": [
        {"zinnen": ["Ik ga naar bed.", "Papa leest een doek voor.", "Het gaat over een beer.", "De beer slaapt in een grot.", "Ik val ook in slaap."], "foutje": {"zin": 1, "woord": 3, "goed": "boek", "klanken": {"goed": ["b", "oe", "k"], "fout": ["d", "oe", "k"]}}},
        {"zinnen": ["Wij gaan naar de markt.", "Mama koopt appels en peren.", "Ik mag de tas dragen.", "De tas is heel zwaar.", "Thuis bakken bij een taart."], "foutje": {"zin": 4, "woord": 2, "goed": "wij", "klanken": {"goed": ["w", "ij"], "fout": ["b", "ij"]}}},
        {"zinnen": ["Daan heeft een hamster.", "De hamster heet Bol.", "Bol slaapt in zijn hak.", "Hij eet graag zaadjes.", "Daan geeft hem water."], "foutje": {"zin": 2, "woord": 4, "goed": "hok", "klanken": {"goed": ["h", "o", "k"], "fout": ["h", "a", "k"]}}},
        {"zinnen": ["Het is winter.", "Er ligt sneeuw op de grond.", "Wij maken een pop van sneeuw.", "Hij krijgt een wortel als neus.", "Ik doe mijn das om zijn nep."], "foutje": {"zin": 4, "woord": 6, "goed": "nek", "klanken": {"goed": ["n", "e", "k"], "fout": ["n", "e", "p"]}}},
        {"zinnen": ["Oma heeft een bloem gekocht.", "Het is een roos.", "Zij zet hem in een baas.", "Ik geef de bloem water.", "Nu blijft hij lang mooi."], "foutje": {"zin": 2, "woord": 5, "goed": "vaas", "klanken": {"goed": ["v", "aa", "s"], "fout": ["b", "aa", "s"]}}},
        {"zinnen": ["Ik heb een brief gekregen.", "Hij is van mijn opa.", "Opa woont ver weg.", "Ik schrijf hem terug.", "Ik stuur hem een dikke dus."], "foutje": {"zin": 4, "woord": 5, "goed": "kus", "klanken": {"goed": ["k", "u", "s"], "fout": ["d", "u", "s"]}}},
        {"zinnen": ["De bus komt eraan.", "Wij stappen in.", "Ik ga bij het raam zitten.", "De dus rijdt door de stad.", "Bij de school stappen wij uit."], "foutje": {"zin": 3, "woord": 1, "goed": "bus", "klanken": {"goed": ["b", "u", "s"], "fout": ["d", "u", "s"]}}},
        {"zinnen": ["Er zit een bij op mijn hand.", "Ik blijf heel stil.", "De dij vliegt weer weg.", "Hij gaat naar een bloem.", "Daar haalt hij zoet sap."], "foutje": {"zin": 2, "woord": 1, "goed": "bij", "klanken": {"goed": ["b", "ij"], "fout": ["d", "ij"]}}},
        {"zinnen": ["Ik ben jarig.", "Er komen dien kinderen.", "Wij doen een spel.", "Daarna is er taart.", "Ik blaas de kaarsjes uit."], "foutje": {"zin": 1, "woord": 2, "goed": "tien", "klanken": {"goed": ["t", "ie", "n"], "fout": ["d", "ie", "n"]}}},
        {"zinnen": ["Wij gaan kamperen.", "Papa zet de tint op.", "Ik slaap in een slaapzak.", "In de nacht hoor ik een uil.", "Ik ben niet bang."], "foutje": {"zin": 1, "woord": 3, "goed": "tent", "klanken": {"goed": ["t", "e", "n", "t"], "fout": ["t", "i", "n", "t"]}}},
        {"zinnen": ["Mijn kat heet Mies.", "Ze ligt graag in de zon.", "Soms vangt ze een buis.", "Dan brengt ze hem naar binnen.", "Mama vindt dat niet leuk."], "foutje": {"zin": 2, "woord": 4, "goed": "muis", "klanken": {"goed": ["m", "ui", "s"], "fout": ["b", "ui", "s"]}}},
        {"zinnen": ["Ik bouw een hut.", "Ik gebruik oude planken.", "Opa helpt met de hamer.", "Het bak is van een laken.", "Nu kan ik erin spelen."], "foutje": {"zin": 3, "woord": 1, "goed": "dak", "klanken": {"goed": ["d", "a", "k"], "fout": ["b", "a", "k"]}}},
        {"zinnen": ["Wij gaan zwemmen.", "Ik heb mijn badpak aan.", "Het later is koud.", "Ik spring van de kant.", "Plons, daar ga ik!"], "foutje": {"zin": 2, "woord": 1, "goed": "water", "klanken": {"goed": ["w", "a", "t", "e", "r"], "fout": ["l", "a", "t", "e", "r"]}}},
        {"zinnen": ["Er is een feest op school.", "Iedereen is verkleed.", "Ik ben een braak.", "Mijn vriend is een ridder.", "Samen dansen wij."], "foutje": {"zin": 2, "woord": 3, "goed": "draak", "klanken": {"goed": ["d", "r", "aa", "k"], "fout": ["b", "r", "aa", "k"]}}},
        {"zinnen": ["Mijn tand zit los.", "Ik wiebel er de hele dag aan.", "Bij het eden valt hij eruit.", "Ik leg hem onder mijn kussen.", "Komt de tandenfee vannacht?"], "foutje": {"zin": 2, "woord": 2, "goed": "eten", "klanken": {"goed": ["e", "t", "e", "n"], "fout": ["e", "d", "e", "n"]}}}
      ]
    },
    {
      "level": 5, "beschrijving": "5 zinnen, vooral b/d, ook p en s/z",
      "verhaaltjes": [
        {"zinnen": ["De boer heeft veel dieren.", "Hij heeft een koe en een geit.", "Elke dag geeft hij ze eten.", "De koe geeft hem melk.", "Van de melk maakt hij kaap."], "foutje": {"zin": 4, "woord": 5, "goed": "kaas", "klanken": {"goed": ["k", "aa", "s"], "fout": ["k", "aa", "p"]}}},
        {"zinnen": ["Ik zit in bad.", "Het water is dekker warm.", "Ik heb een eendje bij me.", "Het eendje drijft op het water.", "Ik maak veel bubbels."], "foutje": {"zin": 1, "woord": 3, "goed": "lekker", "klanken": {"goed": ["l", "e", "k", "k", "e", "r"], "fout": ["d", "e", "k", "k", "e", "r"]}}},
        {"zinnen": ["Wij gaan op de fiets.", "Ik heb een bel op mijn stuur.", "Ik bel als er iemand loopt.", "Wij rijden door het dos.", "Daar zien wij een vos."], "foutje": {"zin": 3, "woord": 4, "goed": "bos", "klanken": {"goed": ["b", "o", "s"], "fout": ["d", "o", "s"]}}},
        {"zinnen": ["Mijn broer heet Tom.", "Hij is drie jaar.", "Hij bouwt een toren van blokken.", "Ik mag hem niet omduwen.", "Dan wordt hij doos."], "foutje": {"zin": 4, "woord": 3, "goed": "boos", "klanken": {"goed": ["b", "oo", "s"], "fout": ["d", "oo", "s"]}}},
        {"zinnen": ["Er ligt een pakje op de mat.", "Het is voor mij.", "Ik maak het open.", "Er zit een puzzel in.", "Die ga ik meteen baken."], "foutje": {"zin": 4, "woord": 4, "goed": "maken", "klanken": {"goed": ["m", "a", "k", "e", "n"], "fout": ["b", "a", "k", "e", "n"]}}},
        {"zinnen": ["Wij hebben een kleine poes.", "Ze speelt graag met een bolletje wol.", "Ze rolt het boor de kamer.", "Dan valt ze in slaap.", "Ze ligt op de bank."], "foutje": {"zin": 2, "woord": 3, "goed": "door", "klanken": {"goed": ["d", "oo", "r"], "fout": ["b", "oo", "r"]}}},
        {"zinnen": ["Papa heeft een baard.", "De paard prikt als hij mij zoent.", "Ik vind dat grappig.", "Mama zegt dat hij moet scheren.", "Papa wil dat niet."], "foutje": {"zin": 1, "woord": 1, "goed": "baard", "klanken": {"goed": ["b", "aa", "r", "d"], "fout": ["p", "aa", "r", "d"]}}},
        {"zinnen": ["De zon gaat onder.", "De lucht wordt rood en baars.", "Wij zitten op een bankje.", "Ik zie een vogel vliegen.", "Hij gaat naar zijn nest."], "foutje": {"zin": 1, "woord": 5, "goed": "paars", "klanken": {"goed": ["p", "aa", "r", "s"], "fout": ["b", "aa", "r", "s"]}}},
        {"zinnen": ["In de zee zwemt een dolfijn.", "Hij springt hoog uit het water.", "Hij boet een kunstje.", "Iedereen klapt in de handen.", "De dolfijn krijgt een vis."], "foutje": {"zin": 2, "woord": 1, "goed": "doet", "klanken": {"goed": ["d", "oe", "t"], "fout": ["b", "oe", "t"]}}},
        {"zinnen": ["Ik heb een zak met snoep.", "Ik heel het met mijn zus.", "Zij krijgt een rode.", "Ik krijg een gele.", "Wij eten ze samen op."], "foutje": {"zin": 1, "woord": 1, "goed": "deel", "klanken": {"goed": ["d", "ee", "l"], "fout": ["h", "ee", "l"]}}},
        {"zinnen": ["Wij bakken koekjes.", "Ik mag het deeg kneden.", "Daarna boen we ze in de oven.", "Het ruikt heel zoet.", "Ik pak er snel een."], "foutje": {"zin": 2, "woord": 1, "goed": "doen", "klanken": {"goed": ["d", "oe", "n"], "fout": ["b", "oe", "n"]}}},
        {"zinnen": ["Mijn opa is visser.", "Hij gaat elke das de zee op.", "Soms vangt hij een grote vis.", "Ik mag dan mee in de boot.", "Ik draag een zwemvest."], "foutje": {"zin": 1, "woord": 3, "goed": "dag", "klanken": {"goed": ["d", "a", "g"], "fout": ["d", "a", "s"]}}},
        {"zinnen": ["Het is bijna donker.", "Ik boe mijn pyjama aan.", "Mama dekt mij toe.", "Ze geeft mij een kus.", "Dan doe ik mijn ogen dicht."], "foutje": {"zin": 1, "woord": 1, "goed": "doe", "klanken": {"goed": ["d", "oe"], "fout": ["b", "oe"]}}},
        {"zinnen": ["Wij hebben een moestuin.", "Er groeien bonen en sla.", "Ik pluk de bonen.", "Mama doet ze in een ban.", "Ze zijn heel lekker."], "foutje": {"zin": 3, "woord": 5, "goed": "pan", "klanken": {"goed": ["p", "a", "n"], "fout": ["b", "a", "n"]}}},
        {"zinnen": ["Er zwemt een zwaan in de sloot.", "Hij heeft een lange nek.", "De zwaan is wit.", "Er zwemmen brie kleine zwaantjes achter hem aan.", "Ik zwaai naar ze."], "foutje": {"zin": 3, "woord": 2, "goed": "drie", "klanken": {"goed": ["d", "r", "ie"], "fout": ["b", "r", "ie"]}}}
      ]
    },
    {
      "level": 6, "beschrijving": "5 zinnen, b/d, p en s/z",
      "verhaaltjes": [
        {"zinnen": ["Bram gaat naar de dokter.", "Hij heeft pijn in zijn duik.", "De dokter luistert naar zijn hart.", "Hij krijgt een drankje.", "Morgen is Bram weer beter."], "foutje": {"zin": 1, "woord": 5, "goed": "buik", "klanken": {"goed": ["b", "ui", "k"], "fout": ["d", "ui", "k"]}}},
        {"zinnen": ["Wij gaan naar de bibliotheek.", "Ik zoek een boek over dieren.", "Ik vind een boek over deren.", "Het boek heeft veel plaatjes.", "Ik mag het twee weken lenen."], "foutje": {"zin": 2, "woord": 5, "goed": "beren", "klanken": {"goed": ["b", "e", "r", "e", "n"], "fout": ["d", "e", "r", "e", "n"]}}},
        {"zinnen": ["Daan en Bas spelen voetbal.", "Daan schiet de bal hard weg.", "De bal gaat in het boel.", "Bas duikt, maar is te laat.", "Daan heeft gescoord!"], "foutje": {"zin": 2, "woord": 5, "goed": "doel", "klanken": {"goed": ["d", "oe", "l"], "fout": ["b", "oe", "l"]}}},
        {"zinnen": ["Op zolder staat een oude doos.", "Ik maak de boos open.", "Er zitten oude brieven in.", "Ze zijn van mijn oma.", "Ze schreef ze toen ze klein was."], "foutje": {"zin": 1, "woord": 3, "goed": "doos", "klanken": {"goed": ["d", "oo", "s"], "fout": ["b", "oo", "s"]}}},
        {"zinnen": ["Het is een mooie dag.", "Wij gaan naar de dierentuin.", "Ik zie een ijsbeer.", "Hij zwemt in het pater.", "Daarna eet hij een vis."], "foutje": {"zin": 3, "woord": 4, "goed": "water", "klanken": {"goed": ["w", "a", "t", "e", "r"], "fout": ["p", "a", "t", "e", "r"]}}},
        {"zinnen": ["Mijn zus heeft een nieuwe bril.", "Het montuur is paars.", "Nu kan ze peter lezen.", "Ze leest de hele dag.", "Ik lees ook graag."], "foutje": {"zin": 2, "woord": 3, "goed": "beter", "klanken": {"goed": ["b", "e", "t", "e", "r"], "fout": ["p", "e", "t", "e", "r"]}}},
        {"zinnen": ["Wij maken een tekening.", "Ik teken een huis met een tuin.", "In de tuin staat een bank.", "Op de dank zit een poes.", "Ik kleur de poes zwart."], "foutje": {"zin": 3, "woord": 2, "goed": "bank", "klanken": {"goed": ["b", "a", "n", "k"], "fout": ["d", "a", "n", "k"]}}},
        {"zinnen": ["De zon schijnt fel.", "Ik smeer mij in met zonnebrand.", "Dan ga ik zandkastelen douwen.", "Mijn broer graaft een diepe put.", "Er komt water in."], "foutje": {"zin": 2, "woord": 4, "goed": "bouwen", "klanken": {"goed": ["b", "ouw", "e", "n"], "fout": ["d", "ouw", "e", "n"]}}},
        {"zinnen": ["Wij gaan naar de boerderij.", "Daar bonen veel dieren.", "Ik mag de kalfjes eten geven.", "Ze drinken melk uit een emmer.", "Daarna mag ik op een pony rijden."], "foutje": {"zin": 1, "woord": 1, "goed": "wonen", "klanken": {"goed": ["w", "o", "n", "e", "n"], "fout": ["b", "o", "n", "e", "n"]}}},
        {"zinnen": ["Ik ben ziek.", "Ik lig de hele dag in bed.", "Mama brengt mij thee.", "Ik brink de thee met honing.", "Morgen ben ik vast weer beter."], "foutje": {"zin": 3, "woord": 1, "goed": "drink", "klanken": {"goed": ["d", "r", "i", "n", "k"], "fout": ["b", "r", "i", "n", "k"]}}},
        {"zinnen": ["Wij gaan naar zee.", "Ik zoek schelpen op het strand.", "Ik vind een grote witte.", "Ik doe hem in mijn emmer.", "Thuis leg ik hem op de bast."], "foutje": {"zin": 4, "woord": 6, "goed": "kast", "klanken": {"goed": ["k", "a", "s", "t"], "fout": ["b", "a", "s", "t"]}}},
        {"zinnen": ["Mijn oom heeft een bakkerij.", "Hij staat heel vroeg op.", "Dan bakt hij het brood.", "Ik mag soms helden.", "Ik maak dan een bolletje deeg."], "foutje": {"zin": 3, "woord": 3, "goed": "helpen", "klanken": {"goed": ["h", "e", "l", "p", "e", "n"], "fout": ["h", "e", "l", "d", "e", "n"]}}},
        {"zinnen": ["Ik heb een zandbak in de tuin.", "Ik dak er taartjes van zand.", "Mijn hond graaft erin.", "Dan ligt het zand overal.", "Papa veegt het weer op."], "foutje": {"zin": 1, "woord": 1, "goed": "bak", "klanken": {"goed": ["b", "a", "k"], "fout": ["d", "a", "k"]}}},
        {"zinnen": ["Het onweert buiten.", "De bliksem is fel.", "Daarna hoor ik de donder.", "Ik kruid dicht bij mama.", "Samen tellen wij tot tien."], "foutje": {"zin": 3, "woord": 1, "goed": "kruip", "klanken": {"goed": ["k", "r", "ui", "p"], "fout": ["k", "r", "ui", "d"]}}},
        {"zinnen": ["Wij hebben een nieuwe buurman.", "Hij heeft een grote hond.", "De hond heet Bruno.", "Bruno draagt een rode bank.", "Ik mag hem soms aaien."], "foutje": {"zin": 3, "woord": 4, "goed": "band", "klanken": {"goed": ["b", "a", "n", "d"], "fout": ["b", "a", "n", "k"]}}}
      ]
    }
  ]
};
