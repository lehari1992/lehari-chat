# LeHari Chat Studio 2.3

## English

Start with Node.js 24 in this folder. Run `node studio.mjs` and visit [Studio in English](http://127.0.0.1:48372/?lang=en). Press **EN** or **ME** in the header to change the interface language. Your choice is remembered in this browser. Messages, contacts, custom scripts and rules retain their original text.

- Open **Overview → Test rule** to preview a comment. Enter a keyword such as LEHARI IG and click **Run test**. The preview does not save or send anything. You can use **Use English example** on a built-in rule or write your own reply with `{{name}}`, `{{channel}}` and `{{post}}`. Save only when you want to change a rule. Saving pauses it.
- **Enable locally** applies rules to future manual entries or JSON imports. Try **Import JSON** with `primjer.json`. Review your drafts in **Inbox** and send them manually in the original app. Manage tags and notes in **Contacts** and move cards in **Sales**. **Analytics** counts local events and drafts. **Channels** describes how each source is handled.
- In [My scripts](http://127.0.0.1:48372/founder-reel?lang=en#scripts), paste up to 40,000 characters or import TXT, DOCX, Markdown, SRT or VTT. Choose **Save and load** or **Read without saving**. Change the interface language to switch between the two built-in sets of examples. Imported scripts stay as written.
- **Tempo** moves continuously at your chosen words per minute. **Voice** glides toward recognized words and waits when you stop talking. Select **English** or **Crnogorski** in the speech menu before starting. Space pauses or resumes. The arrows and a click on any line let you repeat it. Voice recognition requires a local Whisper model and Python. See the voice setup instructions in the main README or Voice-setup.md in the Studio ZIP.
- Keep the server on your trusted computer. Anyone with access to the local port can open Studio. Contacts and scripts are stored locally in unencrypted SQLite files. Audio is processed locally in memory. Close the server with Control+C. Test with `node --test test.mjs scripts.test.mjs`.

## Crnogorski

Pritisni **EN** ili **ME** za promjenu jezika. **Tempo** pomjera tekst ravnomjerno, dok **Glas** prati prepoznate riječi i čeka u pauzi. Jezik govora izaberi posebno prije uključivanja mikrofona. Tvoje skripte, pravila i poruke ostaju u izvornom obliku.

Pokreni LeHari-Chat.command na Macu. Za pokretanje na macOS, Linux ili Windows koristi Node.js 24 i komandu `node studio.mjs` u ovom folderu. Otvori http://127.0.0.1:48372 dok server radi. Ako je server već pokrenut, pokretač će samo otvoriti stranicu. Za prekid servera pokrenutog iz Terminala koristi Control+C u njegovom prozoru.

## Prvi test bez upisa u bazu

1. Izaberi **Pregled → Isprobaj pravilo**.
2. U probnom polju koristi predloženu frazu. Ako je uključen Founder, probaj „Može LEHARI FOUNDER?“.
3. Klikni **Testiraj**. Dijagram prikazuje odgovor za Anu. Probaj i „Ne šalji“ uz istu frazu da vidiš gdje se putanja prekida.
4. U naprednim opcijama dodaj drugu verziju odgovora i promijeni probni ID. Istom ID-u na istoj mreži za isto ime pravila uvijek pripada ista grana.

## Snimanje za LeHari Founder

Otvori **Snimanje** u Pregledu ili **Teleprompter** u navigaciji. Tri odvojene skripte imaju zasebne uvode, tekstove, planove kadrova, upite za Founder i opise objava. Računica je ilustrativna. Izbor cijene i broja boca odmah preračunava mjesečni rezultat i povrat početnih troškova.

## Moje skripte

U Studiju otvori **Moje skripte** ili http://127.0.0.1:48372/founder-reel#scripts. Unesi naslov i zalijepi tekst ili prevuci TXT, DOCX, MD, SRT ili VTT u editor. Prvi red može biti poseban uvod. Duži pasusi se lome samo za čitanje, a u editoru ostaje originalni tekst. Maksimalna dužina je 40.000 znakova.

- **Sačuvaj i učitaj** sprema tekst u zasebnu lokalnu bazu scripts.sqlite i otvara teleprompter. Sve lokalne kartice koje koriste isti server dijele tu bazu. Fajl nije šifrovan.
- **Čitaj bez čuvanja** učitava privremeni tekst u ovoj kartici. Zatvaranjem kartice gubiš nesačuvani tekst.
- **Uredi kopiju** čuva original ugrađene skripte. Za svoje tekstove možeš otvoriti, izmijeniti, kopirati, arhivirati i vratiti verziju iz arhive. **Preuzmi TXT** izvozi samo tekst za govor.
- Kad HTML otvoriš direktno bez Studija, radi Tempo, a biblioteka zavisi od lokalnog skladišta preglednika. Za oba režima koristi lokalni server.

### Praćenje glasa na ovom Macu

1. U lokalnom Studiju odaberi **Snimanje → Glas → Prati moj glas**. Ako lokalni Studio ne radi ili preglednik nema pristup mikrofonu, dvaput klikni na `Prati-glas.command` u folderu `studio`. Pokretač otvara isti lokalni panel u Safariju. Ostavi prozor Terminala otvoren dok koristiš Studio.
2. Dozvoli mikrofon za lokalnu stranicu. Počni da čitaš kad se pojavi zelena tačka. Zelene su riječi koje si već pročitao. Ako zastaneš, pokazivač čeka da nastaviš. Može doći do kratkog kašnjenja dok model obradi posljednje riječi.
3. Strelicama lijevo i desno ili klikom na tekst izaberi red za ponavljanje. Razmak ili Zaustavi isključuje mikrofon. Promjena uvoda, drugi prikaz i skrivanje stranice takođe prekidaju slušanje. Tempo je opcija za čitanje po zadatoj brzini.
4. Ako skratiš rečenicu ili improvizuješ i tekst zastane, pročitaj nekoliko riječi prikazanog reda. U buci se ponekad treba vratiti strelicom.

Audio ide samo na 127.0.0.1, u kratkim odsječcima u memoriji. Studio ne upisuje snimak ili transkript u fajl ili bazu. Pozadinski proces se gasi poslije minuta bez zahtjeva. Za praćenje glasa podesi lokalni Python i model kako je opisano u glavnom README fajlu. Za govor na našem jeziku koristi se hr, za engleski en. Model i Python nijesu dio ZIP-a. Za ovo nije potreban Docker.

## Rad s kontaktima

- Tri početna pravila su pauzirana. Testiraj provjerava jedno pravilo, bez obzira na pauzu, stare poruke i režim kontakta. Provjera važi za zadatu objavu iz pravila. Sačuvaj nacrt čuva novu verziju i pauzira pravilo. Verzije omogućavaju vraćanje starog sadržaja u editor.
- **Uključi samo lokalno** dozvoljava kreiranje nacrta za buduće ručne unose i JSON uvoz u Studiju. Ne mijenja automatizacije na Meta ili TikTok nalogu. Nijedno dugme ne šalje DM. Ne pokreće se nadzor naloga.
- Izaberi **Unesi poruku**. Koristi jedinstveni ID kontakta za svaki kanal. Kod komentara unesi ID svoje objave. Ako se poklopi više pravila, dobijaš nacrt po pravilu dok pravilo sa preuzimanjem ne prekine obradu. Oznaka kao uslov mora postojati prije ulaza. Zvjezdica obuhvata sve unesene objave. Za DM se ID objave ignoriše.
- JSON uvoz očekuje niz od 1 do 200 objekata do ukupno 1,5 MB. Primjer je u primjer.json. Uvozi samo događaje koje smiješ obrađivati, u vremenskom redosljedu. Isti izvorni ID po mreži, osobi, objavi i vrsti ne obrađuje se dva puta. Neispravan red zaustavlja cijeli uvoz.
- Sačuvaj svaku izmjenu prije promjene prikaza. Pregledano označava interni pregled. Ako je podešen nastavak, pregled pokreće odbrojavanje. Zakazani nacrti su pod **Analitika**. Novi ulaz istog kontakta, ručno preuzimanje, izmjena ili pauza pravila otkazuju čekanje. Provjera ide svakih 10 sekundi dok aplikacija radi ili pri sljedećem učitavanju stanja.
- **Preuzmi ručno** obustavlja kreiranje novih automatskih nacrta za tu osobu. U Prodaji prevuci karticu ili klikni za promjenu faze, bilješke i oznaka. Brojevi su iz lokalne baze. A/B mjeri preglede nacrta u Studiju, bez podataka o prodaji ili pročitanim DM porukama.
- Poruke i bilješke su lokalni, nešifrovani SQLite podaci u ~/.lehari-chat/studio.sqlite. Korisničke skripte su u ~/.lehari-chat/scripts.sqlite. Ne dijeli ovaj folder i ne izlaži port internetu. Svako sa pristupom lokalnom portu može otvoriti panel. Ovo je alat za jedan privatni Mac.

## Lokalni Codex

Iz direktorijuma aplikacije pokreni `node --test test.mjs` za testove u privremenoj bazi. CLI koristi istu bazu kao panel. `node studio.mjs cli state` prikazuje stanje, uključujući privatne podatke. Operacije preview, save, toggle, versions, import, thread, draft, person i cancel primaju JSON objekat na stdin. Za import omotaj niz događaja u objekat sa svojstvom events. Poslije CLI upisa osvježi stranicu. Nijedna operacija ne kontaktira društvenu mrežu.

### Studio 2.3

Open **Studio** in the toolbar for the setup wizard, skill installation, mobile QR and launcher status. Codex and Claude Code are optional local skill destinations. ChatGPT and Claude web use explicit copy and paste. No account credentials are needed by Studio. Signed app updates are staged by the launcher on server startup.

Dugme **Studio** otvara podešavanja, instalaciju vještine, QR za telefon i status ažuriranja. Kopirani tekst sam pregledaš i šalješ. Prijava na društvene mreže nije potrebna.
