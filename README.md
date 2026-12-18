# Ogrodje za igre pri RGTI
main.ts: Glavna zanka igre, upravljanje kamere in interakcija s kocko
Input.ts: Zaznavanje pritisnjenih tipk
Scene.ts: Upravljanje entitet v sceni
Entity.ts: Predstavitev posameznih objektov igre
Transform.ts: Položaj, rotacija in transformacije objektov

## Podrobnosti glede ogrodja


## dodajanje na Github:
Pred začetkom dela:
git pull


Ko nekaj implementiraš:
git status
git add .
git commit -m "Kratek opis sprememb"
git push

git status - Pokaže spremenjene datoteke in trenutno vejo.
git add .   -	Pripravi vse spremembe v trenutni mapi za commit.
git commit -m "Kratek opis sprememb"     - Lokalno shrani spremembe z opisom.
git push    -Pošlje shranjene commite na GitHub.

## Kaj je treba spremeniti:
 - ob spreminjanju objekta ki se premika je v PlayerController treba spremeniti veliksot - zato da je preavilno poskrbljeno za trke

 če želimo dadti objekte skozi katere igralka ne sme moramo narediti tako:
 Naprimer da bi dodali mizo:
    const table = scene.getEntityByName("KitchenTable");

    if (table) {
        table.addComponent(new Collider(
            vec3.fromValues(-1.5, 0, -0.8),
            vec3.fromValues(1.5, 1.2, 0.8),
        ));
    }

    


#TO DO:
- boundaries na tleh da ne more it dlje kot so narisana tla - damo samo steno 

- izbira levelov (različne težavnosti, naprimer hard level ko kuhaš se skrije timer da ne moreš na tisti timer gledat, manjše dovoljeno odstopanje od časa) - ko izbereš level moreš na pravo nadstropje (vsak level novo nadstropje)
 - ljudje hodijo v našo gostilno in naročajo hrano
 - več nadstropij
 - več receptov
 - - ko prideš blizu omare ali lonca,... se doda neka namig na dnu ekrana: "SPACE" itd.
 - omejen inventory in potem upgrades da imaš večji inventory
 - novi skills več kot kuhaš, tečeš hitreje, lahko skačeš, večji inventory, lahko neseš knjigo s sabo,...
 - popravek napake med kuhanjem - lahko vržeš stran kar imaš trenutno - naprimer če daš noter korenček ga lahko ven pobereš, če daš pa mleko pa ne moreš
 - dodamo koš kamor vržeš celo juho lahko emd igranjem in začneš znova
 - prirpava sestavin, rezanje, umivanje,...
 - mešanje juhe
 - element lahko večkrat vzameš (imaš basket korenčka in lahko naprier 20 korenčkov vzameš)
 - dodamo zvočne effekte
 - gumb za: "I GIVE UPPP"


 **TODO GLEDE NA KRITERIJ:**

*BASIC STUFF*


 +1 Ključi in vrata	Določen ključ odpre določena vrata (maybe določen ključ odpre neko omaro - da dobiš več sestavin); vrata se premaknejo ali zavrtijo in sprostijo prehod

 +1 Pogovor z osebkom	Dialog z izbirami ali naloga, ki vpliva na potek igre (npr. odklene novo območje) - npc's ki pridejo naročar hrano. lahko če izpolniš njihov quest ti dajo dodaten recepta






 +3 Umetna inteligenca nasprotnikov	Končni avtomat in iskanje poti (A* po mreži ali navigacijski mreži)	lahko naredimo pathfinding za npc's ki naročajo hrano - VIDA


 *FIZIKA:*
 


 +3 - 5Fizika togih teles: rotacije, impulzni odziv, trenje, odboji, potiskanje in zlaganje predmetov, simulacija tkanin ali kapljevine	- to lahko naredimo naprimer za nalivanje vode, ali pa ko bomo imeli premikanje pručke da lahko nekjaj dosežeš - ali pa različna implementacija odbijanja ko vržeš sestavine

 +4 Napredna fizika (npr. kompleksni sistemi sil, poligonsko zaznavanje trkov)????? nevem če se nam da ampak lahko		

 *STRUKTURA IGRE:*
 +2 Vmesnik in zvok	HUD (življenja, točke, čas ali inventar) – NE HTML, meniji (začetni zaslon z navodili, pavza, konec igre) in zvočni učinki

 Zvok - LEA



 *GRAFIKA:*
 +2 Sistem delcev (ogenj, dim, iskre, eksplozije), posodabljanje v računskem senčilniku 
 +1 Globinska megla - preden prideš do kotla je v megli in potem se megla razblini ko prideš do njega. 


 +1-3 Preslikava normal (normal mapping)	odvisno od implementacije (objektni ali tangentni prostor)
 +2 PBR materiali: napredni osvetlitveni modeli (kovinskost in hrapavost, npr. iz glTF) -  Lahko naredimo kovinski kotel
 	 
 +3 - 4	odvisno od dodelanosti Sence s senčnimi preslikavami (shadow mapping) in mehkimi robovi (PCF) za vsaj eno luč	- LEA


 Teksture: UV-koordinate, vzorčevalnik, teksturirana tla in predmeti	1	 
	 
	 
Osnovna naknadna obdelava (postprocessing) z izrisom v teksturo, vsaj dva učinka (npr. gamma korekcija, tone mapping, …)	1 za vsakega	 
Napredna naknadna obdelava (postprocessing) z izrisom v teksturo, vsaj dva učinka (npr. bloom, globinska ostrina, konture, …)	2 za vsakega	 

Preslikava paralakse (parallax mapping)	2	 
Preslikava obzorja (horizon mapping)	2	
Napredne animacije: avtomat stanj, mešanje …	2	 
Animiran senčilnik	2	 
Ambientno zastiranje v prostoru zaslona (Screen Space Ambient Occlusion)	3	 
Preslikava okolja (environment mapping)	3 - 4	odvisno od implementacije
Glajenje robov (Antialiasing)	3	 
	 
Nalepke (decals)	3	 
Odloženo upodabljanje	5	 
Upodabljanje na več platnih	2	 	
	
 

**ŽE NAREJENO GLEDE NA KRIERIJ:** (14?? Maybe nevem kako bojo šteli kaj je dobra implementacija in kaj slaba)
 Interakcija	Premikanje igralca po 3D prostoru s tipkovnico in miško, neodvisno od hitrosti sličic	1
 Uporaba predmetov iz inventarja	Pobrani predmet se kasneje namensko uporabi (svetilka, bomba, orodje)	1
 Zaznavanje trkov z ovirami in odziv: igralec ne prehaja skozi stene	1 - 3	odvisno od izbrane implementacije
 Prožilna območja: zaznavanje dotika predmeta ali vstopa v območje (pobiranje, cilj, past)	1 - 3	odvisno od implementacije
 Cilj igre – zmaga	Jasen cilj; igro je mogoče uspešno dokončati	1
 Cilj igre – poraz	Možen poraz ali ponoven poskus (življenja, časovna omejitev, padec, ponovni zagon)	1
 Osvetlitev po Phongovem ali Blinn-Phongovem modelu: ambientna, razpršitvena in zrcalna komponenta	2	Če kombinirate več modelov osvetlitve, se točke posameznih modelov seštejejo (vendar le enkrat, torej če imate dve različni implementaciji Phonga, še vedno dobite zgolj 2 točki) 2
 Osvetlitev po Lambertovem modelu: ambientna in difuzna komponenta	1
 Metanje žarkov (raycasting): izbiranje z miško, streljanje z žarki, preverjanje vidnosti	1
  +1 Težnost in skakanje: padanje, pristanek na tleh, skok le s tal	
   +1 Posebne sposobnosti gibanja	Vsaj dve od: dvojni skok, šprint, pomik (dash), plezanje, plavanje (to smo rekle da lahko damo kot skills ki jih lahko unlockaš - šprint, letenje, dash,...)
    +1 Več vrst luči (usmerjena, točkovne, reflektor), vsaj 4 hkrati
+2 : Streljanje ali metanje (metanje sestavin v kotel maybe)	Izstrelki z lastno trajektorijo (lahko s težnostjo), trki s svetom in tarčami; zadetek vpliva na tarčo (poškoduje, uniči, odbije) -EMA

 +1 Več stopenj	Stopnje opisane v podatkovnih datotekah (npr. JSON), s shranjevanjem napredka

  +1 Potiskanje predmetov	Škatle upoštevajo trke s svetom; z njimi igralec doseže višje mesto (nbaprimer polico ki je visoko na steni) ali obremeni pritisno ploščo (**upam da pod to šteje to da lahko sestavine ki so na tleh brcamo, ali pa na piramidi stojimo**)

 +1 Pobiranje predmetov	Predmeti ob dotiku izginejo in spremenijo stanje (za nas naprimer ko vzamemo jajce iz stojala izgine tisto jajce pač - oziroma kirakoli hrana pač bo) (točke, življenja, inventar), ki je prikazano igralcu (**upam da pod to šteje to da ko vržemo predmete na tla jih lahko potem spet poberemo**)

  +1 Pasti in nevarnosti	Bodice, lava ali padajoče ploščadi igralcu vzamejo življenje ali ga vrnejo na kontrolno točko (Lahko naredimo da te oggenj poškoduje če greš po njem)




  


 **VPRAŠLJIVO ČE BI SE DALO ZA NAŠO IGRCO:**
 Nasprotniki	Nasprotniki patruljirajo ali sledijo igralcu in mu jemljejo življenja; igralec jih lahko premaga	2
 Stikala in uganke	Stikala ali pritisne plošče spremenijo svet (odprejo prehod, premaknejo predmet); uganka zahteva pravilno zaporedje ali kombinacijo	2

Spreminjanje sveta	Gradnja ali rušenje (bloki, uničljive stene), ki trajno spremeni sceno in trke	2
Premične ploščadi	Ploščadi se gibljejo po poti; igralec se pelje z njimi in ne zdrsne z njih	1
Proceduralno generiranje	Proceduralno generiranje sveta/elementov +3


### Vhodni podatki

Ogrodje privzeto podpira datoteke formata [glTF](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html). Razčlenjevalnik formata je preprost, zato ne podpira vseh funkcionalnosti, omogoča pa prebiranje:
* mrežnih predmetov (_meshes_),
* materialov z eno teksturo razpršitve (_diffuse texture_),
* animacij transformacij,
* osnovne okostitve (_skinning_),
* kamer.

Podatki oglišč, ki se naložijo, so:
* položaji,
* prve teksturne koordinate (`TEXCOORD_0`),
* normale,
* tangente,
* uteži za kosti (`WEIGHTS_0` in `JOINTS_0`).

Razčlenjevalnik predpostavlja, da ima vsak predmet točno en material!

### Struktura

Arhitektura ogrodja se zgleduje po [ECS (Entity-Component-System)](https://en.wikipedia.org/wiki/Entity_component_system). 3D prizor sestavljajo entitete. Posamezno entiteto določajo komponente, ki entiteti dajejo posamezne lastnosti. Entitete in komponente so primerki razredov. Sistemi, ki so oblikovani kot funkcije, obdelujejo sceno, posodabljo podatke in stanje igre ter upodabljajo prizor na platno.

Vsa koda je v imeniku `src`:
* Imenik `components` hrani razrede komponent. Vsaka komponenta implementira vmesnik `Component` (iz datoteke `Component.ts`).
* Imenik `data` hrani podatkovne razrede, ki niso komponente (npr. materiali).
* Imenik `parsers` hrani razčlenjevalnik glTF.
* Imenik `renderers` hrani upodabljalnike: strukture, ki določajo, kako se posamezne entitete upodabljajo.
* Imenik `shaders` hrani senčilniške programe (datoteke s končnico .wgsl).
* Imenik `systems` hrani sisteme (npr. transformacijski, animacijski, upodabljalni ...).
* V korenskem imeniku so še ostali nekategorizirani razredi in funkcije.

### Upodabljanje

**Medpomnilniki** za grafično kartico bivajo v komponentah, kjer je to smiselno (npr. Camera, Transform, Mesh) ter se nalagajo in posodabljajo v ločenih sistemih (`systems/BufferInitSystem.ts` in `systems/BufferUpdateSystem.ts`).

**Upodabljanje** poteka prek sistema `systems/RenderSystem.ts`. Vse podatke v zvezi z upodabljanjem hrani `RenderState.ts`: GPU napravo, kontekst in teksturo platna, globinske in druge teksture, vzorčevalnik tekstur ter upodabljalnike. Slednji so implementirani v imeniku `renderers`, praviloma pa hranijo upodabljalni cevovod (_pipeline_) in skupine vezav (_bind groups_).

Število skupin vezav je omejeno (privzeta meja je 4), zato je ogrodje prilagojeno tej omejitvi. Podatke zato razdelimo po skupinah glede na štiri sklope.
1. sklop: podatki na nivoju okvirja/slike. Na to skupino vezav vežemo podatke, ki se ne posodabljajo več kot enkrat na iteracijo upodabljanja. Sem sodijo na primer podatki o kameri in lučeh.
2. sklop: podatki na nivoju entitete. Te nastavimo za vsako entiteto. V našem primeru je lahko to matrika modela.
3. sklop: podatki na nivoju materialov. Tipično imajo lahko predmeti tudi več materialov (posamezni trikotniki imajo dodeljen svoj material), vendar to v našem ogrodju ni podprto. Kljub temu ohranjamo to razločitev, zato v tej skupini shranjujemo teksture in druge uniforme materialov.
4. sklop: podatki okostitve.


## FAQ
1. **JavaScript, TypeScript, zakaj se moram *spet* učiti nov programski jezik?** Na kratko, temu se pri predmetu o računalniški grafiki res težko izognemo. Sodobne namizne aplikacije, ki uporabljajo grafične vmesnike, kot so Vulkan, DirectX in Metal, so običajno napisane v C++ ali Rustu. Na srečo pa obstaja moderna alternativa, ki omogoča razvoj grafičnih aplikacij v brskalniku, in sicer WebGPU, ki je ne le preprostejša za začetnike, temveč tudi omogoča razvoj v programskih jezikih JavaScript in TypeScript, ki sta prav tako precej bolj dostopna.
2. **Kaj je razlika med JavaScriptom in TypeScriptom, zakaj zvenita tako podobno?** JavaScript je programski jezik, ki ga brskalniki razumejo in izvajajo. Ta odločitev je padla ob koncu 20. stoletja in od takrat mora svet živeti z njo. Kljub imenu nima nobene povezave z Javo, v mnogih pogledih je celo bolj podoben Pythonu. TypeScript je nadgradnja JavaScripta, ki omogoča uporabo tipov in s tem preprečuje številne napake, ob katere bi se spotaknili šele med izvajanjem (odpravljanje takih napak je v brskalniku za začetnike še posebej nerodno). Dandanes je TypeScript praktično industrijski standard za razvoj spletnih aplikacij, zato res ni razloga, da bi se ga otepali. Ker pa brskalniki ne razumejo TypeScripta, moramo kodo v TypeScriptu najprej prevesti v JavaScript, podobno kot je treba prevesti kodo v Javi ali C++ v strojno kodo, da jo lahko računalnik razume in izvede. Na srečo je dandanes prevajanje TypeScripta v JavaScript precej enostavno in smo ga za vaše potrebe popolnoma avtomatizirali.

## Čtivo (preskoči na lastno odgovornost)
### Obvezno branje za tiste, ki se prvič srečujete s JavaScriptom oz. TypeScriptom:
#### TypeScript za poznavalca Jave: [https://comp426-25s.github.io/readings/r02-TypeScript-for-Java-Developer](https://comp426-25s.github.io/readings/r02-TypeScript-for-Java-Developer)
#### Asinhronost: [https://web.mit.edu/6.102/www/sp24/classes/15-promises/](https://web.mit.edu/6.102/www/sp24/classes/15-promises/)

### Za tiste, ki ste že precej domači z JavaScriptom:
#### Kratek povzetek sintakse TypeScripta: [https://learnxinyminutes.com/typescript/](https://learnxinyminutes.com/typescript/)
#### Uradni TypeScript priročnik: [https://www.typescriptlang.org/docs/handbook/intro.html](https://www.typescriptlang.org/docs/handbook/intro.html)
#### Asinhronost: [https://web.mit.edu/6.102/www/sp24/classes/15-promises/](https://web.mit.edu/6.102/www/sp24/classes/15-promises/)

### Nekaj uporabnih povezav:
#### TypeScript dokumentacija: [https://www.typescriptlang.org/docs/](https://www.typescriptlang.org/docs/)
#### Kratek povzetek sintakse JavaScripta (in mnogih mogočih grdobij v tem jeziku): [https://learnxinyminutes.com/javascript/](https://learnxinyminutes.com/javascript/)
#### Pogljobljena asinhronost v JavaScriptu (velja tudi za TypeScript): [https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS)



## Opis predloge
Predloga vsebuje:
- osnovno strukturo TypeScript projekta, ki vključuje datoteko `package.json`, v kateri so definirane odvisnosti in skripte za prevajanje in zagon programa, ter imenik `src`, v katerem se nahajajo vse datoteke z izvorno kodo,
- HTML datoteko `index.html`, ki vsebuje element `<canvas>`, na katerega bomo risali, in
- datoteko `main.ts`, ki je vstopna točka programa.

## Pisanje kode
Vsa koda, ki jo boste pisali v TypeScriptu, se mora nahajati v imeniku `src`, saj je drugače prevajalnik ne bo našel. Imenik, kjer prevajalnik išče datoteke, lahko spremenimo v datoteki `tsconfig.json` (`compilerOptions -> rootDir`). Koda mora biti vkjučena v korenski datoteki `index.html` preko značke `<script>`, ki mora vsebovati pot do prevedene JavaScript datoteke, ki se nahaja v imeniku `dist` (spočetka le-tega v repozitoriju ne boste videli, saj ga prevajalnik ustvari ob prvem prevajanju kode). V primeru, da bi želeli spremeniti imenik, kamor se shranjuje prevedena koda, to lahko storite v datoteki `tsconfig.json` (`compilerOptions -> outDir`).


## Postavitev okolja

### 1. Namestitev Node.js
Za delo s TypeScriptom moramo namestiti [Node.js](https://nodejs.org/).

Uspešnost namestitve preverimo tako, da v terminalu izpišemo verzijo Node.js in npm (Node Package Manager) z ukazoma:

```bash
node -v
npm -v
```

Izpisati bi se moralo nekaj podobnega spodnjemu izpisu:
```console
> node -v
v24.16.0
> npm -v
11.16.0
```

### 2. Namestitev knjižnic
Podobno kot Python tudi TypeScript uporablja knjižnice (angl. *packages*), ki jih namestimo preko npm. Za namestitev knjižnic se v terminalu premaknemo v imenik projekta in izvedemo ukaz:

```bash
npm install
```

Ta ukaz prebere datoteko `package.json` in namesti vse knjižnice, ki so v njej navedene. Za delo pri predmetu načeloma ne boste potrebovali drugih knjižnic.

Opazili boste, da se je v korenskem imeniku pojavil nov imenik `node_modules`, v katerem so nameščene vse knjižnice. Ta imenik lahko odslej ignorirate.

### 3. Zagon strežnika
Za zagon strežnika, ki skrbi za osveževanje strani ob spremembah v kodi, se v terminalu premaknemo v imenik projekta in izvedemo ukaz:

```bash
npm run dev
```

Do strežnika dostopamo preko povezave: [http://localhost:3000/](http://localhost:3000/). Če želimo strežnik ustaviti, to storimo v terminalu s kombinacijo tipk `Ctrl + C`.

`npm run dev` je ukaz, definiran v datoteki `package.json`. Sestavljen je iz dveh delov, ki se izvajata vzporedno:
- `tsc --watch`, ki skrbi za prevajanje TypeScript kode v JavaScript kodo vsakič, ko se spremeni katera od datotek v imeniku `src` (natančneje v imeniku, ki je naveden pod `compilerOptions -> rootDir` v datoteki `tsconfig.json`).
- `serve -l 3000 .`, ki zažene strežnik v korenskem imeniku na naslovu localhost in vratih 3000.

#### Zakaj je treba prevajati TypeScript kodo v JavaScript kodo?
TypeScript je nadgradnja JavaScripta, ki omogoča uporabo tipov in drugih funkcionalnosti, ki jih JavaScript ne podpira. Brskalniki ne razumejo TypeScript kode, zato je treba kodo najprej prevesti v JavaScript, ki ga brskalniki lahko interpretirajo. Če natančno pregledate vsebino projekta, boste opazili, da se je ob zagonu ukaza `npm run dev` pojavil nov imenik `dist`, ki vsebuje prevedeno JavaScript kodo. V tem imeniku so datoteke, ki jih brskalnik dejansko naloži in interpretira. V `index.html` lahko prav tako opazite, da se v znački `<script>` nahaja povezava do datoteke `dist/main.js` in ne do datoteke `src/main.ts`.

Prevajanje bi načeloma morali izvajati ročno, vendar je v tem primeru avtomatizirano z uporabo zastavice `--watch`, ki spremlja spremembe v datotekah in ob vsaki spremembi ponovno prevede kodo. Ta zastavica je že vgrajena v ukaz `npm run dev`. Če pa želite kodo le prevesti brez zaganjanja strežnika, lahko to storite z ukazom `npm run build`.

#### Zakaj je treba zagnati strežnik?
Brskalniki imajo varnostne omejitve, ki preprečujejo nalaganje datotek iz lokalnega datotečnega sistema. To nam povzroča težave, ko želimo med izvajanjem programa brati dodatne datoteke z diska, kot so slike, teksture ali 3D modeli. Zagon strežnika pa omogoča, da brskalnik te datoteke naloži prek protokola HTTP, kot bi to počel pri prenašanju vsebin z oddaljenih strežnikov.

### Razhroščevanje z Visual Studio Code
Za lažje delo s TypeScriptom priporočamo uporabo urejevalnika Visual Studio Code, saj je razhroščevanje kode, ki se poganja v brskalniku, sicer nekoliko nerodno. Visual Studio Code ima že vgrajeno funkcionalnost razhroščevanja TypeScript kode, vključno s podporo za zaustavitvene točke (angl. *breakpoints*) v brskalniku. Za lažje delo smo vam že pripravili konfiguracijo razhroščevanja, ki se nahaja v `.vscode/launch.json`, uporabite pa jo takole:

1. Prepričajte se, da imate na sistemu nameščen brskalnik iz družine Chromium, torej bodisi Google Chrome bodisi Brave, Vivaldi, Chromium itd.
    - Če uporabljate kaj drugega kot Google Chrome, boste morali v datoteki `.vscode/launch.json` kot nov parameter pod `sourceMaps` dodati `runtimeExecutable` s potjo do izvršljive datoteke vašega brskalnika, takole:
    ```json
    {
        "version": "0.2.0",
        "configurations": [
            {
            ...
            "sourceMaps": true,
            "runtimeExecutable": "/usr/bin/brave-browser-stable" <- v primeru brskalnika Brave na operacijskem sistemu Linux
            }
        ]
    }
    ```
2. V terminalu zaženite strežnik (npr. z ukazom `npm run dev`).
3. Dodajte zaustavitveno točko v kodo, kjer želite, da se program ustavi.
4. Premaknite se v meni `Run and Debug` (ikona predvajalnega gumba s hroščem) ali uporabite bližnjico `Ctrl + Shift + D`.
5. Kliknite gumb `Run` (zelena puščica) in počakajte, da se brskalnik odpre. Dostop do kontrol za razhroščevanje je na voljo prek menija, ki se ob razhroščevanju pojavi nad urejevalnikom kode.
6. Če želite program ponovno zagnati, je dovolj, da brskalnik osvežite; zaustavitvene točke pa lahko dodajate ali odstranjujete tudi med izvajanjem programa.


# LOGIKA IZBIRANJA SESTAVIN
Jaz bom probala narest feature da se kamera iz 3rd person prestavi v 1st person ce se priblizamo polici (kocki trenutno) in pritisnemo "enter". Ko bos v 1st view bo igrca zaznavala samo misko in se mozic ne bo moral premikati, ko pritisnemo "enter" gremo nazaj v 3rd person.

dodam dve stanji za igralca:   (tu lahko kasneje dodamo se stanja za kuhanje, gledanje receptou, ...)
enum GameMode {
    NORMAL,
    INTERACTION
}
glede na vrednost GameMode dolocimo kaj lahko igralec pocne. 
NORMAL:= dovolimo premikanje, kamera mu sledi, cakamo ce se bo priblizau kocki
INTERACTION:= onemogocimo premikanje, kamera se prestavi pred kocko, omogocimo interakcijo z misko
NOT IMPLEMENTED: klikanje z misko, dodajanje v kosarico, vizualni prikaz omare, lepsa animacija prehoda kamere

Kako bomo zaznavali igralcev klik na predmet?
men se zdi ta logika se najbolsa, ker nimam modela. ce naredim tko potem ko bom mela model samo spremenim objekt, dimenzijo in predmete.
UPDATE: sm dodala model notr in dela, ps: rabmo sence...
->Ray Casting: 
Postopek:
1. Igralec klikne na zaslon
2. Iz kamere skozi položaj miške pošljemo žarek
3. Izračunamo presečišče žarka s sprednjo ploskvijo kocke
4. Dobimo 3D koordinato presečišča
5. To koordinato pretvorimo v lokalne koordinate kocke
6. Ugotovimo v katero od x območij spada (kocka bom razdelila na 4x4 zaenkrat, kasneje stevilke smaos premenimo)

imeli bomo dve strukturi:
1) cupboard bo hranil vse predmete, v tem primeru imamo x1, x2,x3...na koncu bodo to "banana", "jabolko", ...
cupboard = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16]
]

2) inventory igralca, ko bo igralec klikniu na x2 se bo ta dodau v kosarico, na polici zaenkrat se vedno obstaja.

Kako sem to naredila:
1. v input.ts sem dodala logiko zaznavanja koordinat miske, zato ker zelim da zaznamo klik miske samo znotraj canvasa, sem dodala tudi to, iz main se posle Input.ts kjer ga v konstruktorju "ujamemo".
2. zarak (ray) potuje od kamere skozi mesto klika v 3D prostor, opisemo ga kot: P(t)=O+t*D, O=izhodisce zarka/kamera, D=smer zarka, t>=0 razdalja vzdolz zarka ce je D normaliziran, P(t)=tocka na zarku. Vse sm razlozila v enem notebooku na tablici, bejsikli nardimo vektor od kamere do far plane (z=1), nato to pretvarjamo dokler ne dobimo vse tocke v local koordinatah kocke (police) in nato izracunamo ce smo kliknili na kocko in kam.
3. omara ki sm jo importala je narejena iz dveh delou, omare in predmetov v njej, zaenkrat sm ju pobarvala razlicne barve tok da se vidi ker se nimamo senc. 

# SKRITJE IGRALCA OB VSTOPU V INTERACTION MODE
- ob vstopu v mode interaction igralec "izgine", ne more se vec premikati, lahko pa dodajaj predmete v inventar (enega za vsako vrsto predmeta!)
- ob izstopu iz mode interaction se player zespet pokaze in se lahko ponovno premika
kako smo skrili igralca? samo preskocimo ga pri izrisovanju!
1. v entity.ts sam dodala spremenljivko visible: boolean = true;
2. v UnitRenderer.ts (vr. 269) in LitRenderer.ts (vr. 286) sem dodala pogoj if(!entity.visible) continue kar efektivno preskoci izris
3. v main.ts okrog vrstice 500 kjer preverjamo disctanco playerja od omare, ce pride v interaction spremeniti visible=false in ko gre iz interaction visible=true
to je to (tumbs up emoji)

# LOGIKA ZA DODAJANJE SESTAVIN V KOTEU->KOCKO :D
1. Dodajanje kocke in logika za Cllider
Kocko iz scene sem preimenovala v "lonec".
V Collider imamo strukturo ki uzame dva nasprotna vogala lika (v lokalnem k.s) in glede na to omeji movement:
constructor(
    public min: vec3,
    public max: vec3,
){}

zato v main.ts pri LONEC dodam:

lonec.addComponent(new Collider( //dodane meje za kocko, cez te LOKALNE meje kocke player ne more hoditi!
    vec3.fromValues(-1, -1, -1),
    vec3.fromValues(1, 1, 1)
));

2. Interakcija z loncem
- najprej msem mogla razsirim GameMode struct ker rabim se en dodaten mode pri dodajanju sestavin v koteu:
    enum GameMode {
        NORMAL,
        INTERACTION_OMARA,
        INTERACTION_LONEC
    }
- potem v main.ts nekje okrog vr. 500 preverjamo razdaljo do predmetou, tu je na isti nacin kot prej dodano merjenje razdalje od lonca. TRENUTNO je useeno na katero stran pristopi player ampak se mi ne zdi napacno... ce bo lonec na sredini prostora je efektivno useeno iz katere strani pride, ce bo lonec ob steni player ne bo moral priti iz "zadaj" do lonca tako da je okej in my opinion
- kako zaznamo klik na predmet v inventarju? 
    good news je da je vsak predalcek inventarja samostojni HTML element in brskalnik sam zazna na kateri element kliknemo. Vse kar rabimo prevrjati je torej ce je i mansi od sestavine.Length in pa dodati nou seznam v katerega bomo shranili dodane sestavine da bomo lahko pogledali vrstni red:
    const sestavineVLoncu: string[] = [];
    potem pa nam pride prau funcija v TypeScriptu splice(), ki odstrani element iz indeksa i in glede na stevilo el. ki jih ostanimo zamakne seznam. mi torej rabimo sestavine.splice(i, 1); -> odstrani el. na mestu i in za 1 mesto prestavi vse el. v seznamu

# KAKO DELUJE SCORING (TRENUTNO BREZ SCORE ZA CAS)
score = tockeCas+tockeSestavine

tockeSestavine:
vseh tock bo toliko kolikor sestavin zahteva izbrana jed.
Na zacetku definirano pravilni vrstni red sestavin (trenutno je ta x11,x12,x13,...xnn). Za vsak predmet, ki ga player da v lonec in se ne sklada z istoleznim predmetom iz pravilnega vrstnega reda dobi -1tocko. 
Da player lahko konca igro mora biti inventar prazen in v loncu toliko sestavin kot jih zeli imeti recept. Na koncu preslikam score na interval 0-100 in ga displayam

# NAVODILA ZA UPORABO LUČI

## 1. Ustvarjanje luči
Luč ustvarimo kot nov entity (z `new Entity()`) in ji dodamo dve komponenti: `Transform`, kjer je bistveno, da nastavimo lokacijo luči (ostalo nima velikega pomena) in `Light`, kjer **NUJNO** nastavimo tip luči. 
Na izbiro imamo tri tipe luči:
* `Point` - deluje kot sveča ali žarnica (vse okoli sebe osvetljuje enako, z razdaljo osvetlitev pada),
* `Directional` - deluje kot sonce (oddaljena luč z več vzporednimi žarki),
* `Spot` - deluje kot reflektor (sveti usmerjeno proti cilju v "stožcu").

Luči privzeto svetijo z belo barvo in intenziteto `1.0`. **Vse luči so privzeto UGASNJENE, zato jih je treba aktivirat z `light.enabled = true`**.

## 2. Druge specifikacije luči
Zaenkrat je lahko v celotni sceni največ 8 luči.

## 3. Ustvarjanje materialov
V `Material.ts` se nahaja nov class `LitMaterial`. Vsi objekti, ki se uvozijo iz Blenderja (torej vse kar gre čez `GLFTParser`) so privzeto `LitMaterial`. Ta razred ima veliko več atributov kot `BasicMaterial`, vsi so razloženi v komentarjih. Zaenkrat je pomembno le, da se v `GLFTParser`-ju direktno iz materiala izračunata atributa `shininess` in `specular`. Ko začnemo delati z materiali bolj poglobljeno, bomo lahko tudi to spremenili. 

## 4. Opcija emissive
Vsak objekt, z materialom tipa `LitMaterial`, lahko "žari". Zaenkrat to pomeni, da lahko zadeva osvetli sama sebe, ko dodamo sence, bo to gledalo bolje.