# CHANGELOG — Campo Aperto

Formato delle versioni: MAGGIORE.MINORE.CORREZIONE (la versione sta in package.json).

## 0.25.9 — 07/12/2026 (controller della PS5)
- **Controller della PS5 (e PS4)**: funziona anche quando il sistema lo passa al gioco "grezzo" (con un altro ordine
  dei pulsanti): ✕ conferma, ○ torna indietro, levette e croce al posto giusto.
- **Nomi dei pulsanti automatici**: con un controller PlayStation il gioco mostra ✕ ○ □ △, L1, R2...; si possono
  sempre scegliere a mano (Impostazioni, Controlli).
- **Prova i pulsanti**: nelle impostazioni premi un pulsante e vedi quale ha letto il gioco.

## 0.25.8 — 30/10/2026 (punizioni sistemate, tre livelli)
- **Pallone grande come quello vero** da vicino (punizioni, rigori, telecamera dietro al giocatore): prima era
  disegnato più grande e vicino alla porta sembrava enorme. Da lontano resta un po' più grande per vederlo bene. La
  porta è rimasta com'era.
- **Punizioni in partita più giuste**: barriera di tre; i difensori non respingono più di testa i tiri forti e alti;
  il portiere non arriva sui tiri ben angolati da vicino (da lontano sì).
- **Punizioni che "non andavano"**: non partono più da sole dopo 10 secondi mentre miri (ora dopo 40); un tiro
  disegnato col mouse prima che il calciatore sia pronto parte appena lo è.
- **Allenamento: punizioni in tre livelli**: facili (vicino all'area), difficili (25-30 m), impossibili (34-40 m).
- **Palloni con l'anteprima**: nelle impostazioni ogni pallone si vede in piccolo; basta cliccarlo.

## 0.25.7 — 30/10/2026 (via i fasci di luce)
- **Tolti i fasci di luce dei fari** (i "raggi" sul campo di sera e al tramonto): davano fastidio.

## 0.25.6 — 30/10/2026 (punizione disegnata col mouse)
- **Disegna la punizione**: tieni premuto il clic sinistro e traccia col mouse la strada del pallone fino alla porta;
  quando lasci il calciatore tira. Dove finisci il disegno arriva il pallone, la curva dà l'effetto, più in fretta
  disegni più il tiro è forte. Si può sempre tirare anche col mirino e il tasto del tiro. Nelle partite offline e
  in allenamento.
- **Barriera da tre** nelle punizioni dell'allenamento, già al suo posto quando puoi tirare (prima i difensori ci
  arrivavano camminando e a volte si tirava senza barriera).

## 0.25.5 — 30/10/2026 (punizioni dell'allenamento)
- **Punizioni dell'allenamento più giuste**: barriera di due difensori invece di quattro; i difensori non arrivano
  più di testa ai tiri forti alti (prima respingevano quasi tutto); il mirino parte più in alto; il portiere non
  arriva sui tiri ben angolati; punizioni un po' più vicine e centrali.
- **Mirino preciso** (punizioni e rigori, anche in partita): il pallone arriva all'altezza del mirino; prima finiva
  30-50 cm più in alto e spesso sopra la traversa.

## 0.25.4 — 30/10/2026 (inquadratura TV e palloni da scegliere)
- **Scegli il pallone**: in Impostazioni → Grafica, nove palloni (premium, Natale, classico a pannelli, notte, fuoco,
  ghiaccio, arancione, retrò in cuoio, arcobaleno) oppure "Automatico" (quello di Natale a dicembre).
- **Inquadratura come in TV**: la telecamera televisiva usa un teleobiettivo da più lontano e più in basso, il campo
  non sembra più visto dall'alto; nessuna bandiera davanti all'obiettivo.
- **Più atmosfera**: le strisce del prato luccicano secondo da dove si guarda, i calciatori hanno una luce di taglio
  sui bordi, di sera si vedono i fasci di luce dei fari (di più con pioggia e neve; tolti nella 0.25.7).

## 0.25.3 — 30/10/2026 (il legno vibra, la rete trema)
- **Palo e traversa fanno vibrare la porta**: dopo il colpo il telaio vibra per mezzo secondo (pochi millimetri per
  un colpo piano, fino a un paio di centimetri per una bordata) e la rete, appesa al telaio, trema vicino al punto
  colpito. La forza del colpo arriva dal motore (anche online).

## 0.25.2 — 30/10/2026 (luce, ombre e riflessi)
- **Ombre più nitide**: l'ombra della luce principale copre solo la zona inquadrata e la segue (a scatti di un pixel,
  così non tremola): calciatori, pali e fili della rete hanno ombre 2-3 volte più definite.
- **Riflessi** (qualità media e alta): pali verniciati, pallone, scarpe e telaio della porta riflettono un ambiente
  calcolato una volta (cielo, tribune, quattro fari accesi, erba), diverso di sera, al tramonto e di giorno.
- **Ombre dei fari**: di sera e al tramonto ogni calciatore ha quattro ombre leggere e allungate, una per torre
  faro, come nelle partite in notturna; di giorno una sola ombra.

## 0.25.1 — 30/10/2026 (pali, traversa e pallone)
- **Rimbalzo sul legno più credibile**: più forte il colpo, meno il pallone rimbalza (si schiaccia contro il palo);
  preso di striscio il palo frena un poco il pallone e gli dà effetto laterale; la traversa presa sotto dà rotazione
  all'indietro, presa sopra in avanti (e il pallone scende prima).
- **Tiro a "foglia morta"**: un tiro forte calciato quasi senza rotazione sbanda un poco in aria, ogni volta in modo
  diverso (pochi decimetri su 25 m), come i palloni veri. I tiri a giro non cambiano. Anche il portiere lo legge con
  un po' più di fatica.

## 0.25.0 — 30/10/2026 (la rete della porta di nuova generazione)
- **Fili veri**: a qualità media e alta ogni filo della rete è un cilindro sottile (9 mm) che prende la luce e fa
  **ombra sull'erba**; da vicino (replay, punizioni, allenamento) si vedono i fili, da lontano le linee (un filo vero
  sarebbe più sottile di un pixel e tremolerebbe).
- **Contatto preciso**: il pallone tocca la rete nel punto vero anche quando va a 30 m/s (si segue tra un fotogramma
  e l'altro); i fili non tagliano mai il pallone. Tiro forte al centro: la rete si gonfia di circa 70 cm proprio lì;
  all'incrocio o nell'angolo basso si deforma quell'angolo; pallone lento: si muove poco. Dopo il colpo la rete
  oscilla e si calma piano (dopo 2,5 s resta meno di un decimo del movimento).
- **Rete presa da fuori** (esterno della rete, pallone che cade sul tetto): anche nella fisica la rete cede verso
  dentro e ributta fuori il pallone piano, invece di essere un muro rigido; il pallone non entra mai.
- **Suono della rete**: fruscio delle corde e colpo sordo, più forte e più lungo per i tiri forti, uno per colpo,
  anche in allenamento.
- **Rete attaccata dietro ai pali e alla traversa** (prima partiva dal loro centro).

## 0.24.9 — 30/10/2026 (stop del pallone, prestazioni, giro completo di test)
- **Stop del pallone**: chi riceve il pallone lo ammortizza: con la gamba se arriva basso (più marcato se arriva
  forte), con il petto e le braccia larghe se arriva alto. Prima il pallone si "attaccava" al piede senza gesto.
- **Prestazioni controllate** rispetto alla 0.23.2 con tutte le novità della 0.24: il costo di un fotogramma cresce
  poco (qualità bassa da 3,1 a 4,6 ms nel browser di prova, qualità alta +11%). La rete si calcola solo quando il
  pallone è vicino alla porta.
- **Giro completo dei test** (tutti i test automatici del gioco nel browser): vedi `docs/SCRUM_0.24.md`.

## 0.24.8 — 30/10/2026 (presentazione della partita, panchine e tunnel)
- **Presentazione come in TV** prima delle partite che fai partire dal menu (anche la Partita di Natale): la
  telecamera vola sopra lo stadio e scende fino all'inquadratura televisiva, mentre al centro compare la scheda con
  le due squadre, i loro colori e lo stadio. La partita aspetta; un tasto qualsiasi la salta. Si spegne nelle
  impostazioni ("Presentazione"). Mai in allenamento, nel tutorial o online.
- **Panchine**: sul lato lontano due panchine coperte con le riserve sedute nei colori della squadra e l'allenatore in
  piedi nell'area tecnica che segue il gioco. In allenamento sono vuote.
- **Tunnel degli spogliatoi** con la copertura, nella tribuna di fronte.

## 0.24.7 — 29/10/2026 (portiere nell'uno contro uno)
- **Uno contro uno**: quando un attaccante arriva da solo verso la porta (nessun difensore in mezzo, entro 17 m) il
  portiere esce sulla linea tra l'attaccante e la porta per chiudere lo specchio, senza esagerare (fino a 5 m), e
  quando l'attaccante è vicino si butta sui piedi: a volte prende il pallone, a volte viene saltato e resta a terra.
  Dipende dalla bravura del portiere e dal dribbling dell'attaccante (nelle prove 9 volte su 30).
- Equilibrio delle partite tra computer quasi uguale (3,4 gol a partita). Le partite del server cambiano: il server
  va aggiornato.

## 0.24.6 — 29/10/2026 (Allenamento e Partita separati, pali e traversa)
- **Pali e traversa distinti**: in partita compare **"Palo!"** o **"Traversa!"** secondo il legno colpito davvero,
  con un colpo metallico diverso (la traversa suona più bassa). Un solo suono e una sola scritta per colpo, anche se
  il pallone resta a contatto per un attimo. Palo e gol: il gol vale; palo e fuori: si continua.
- **Allenamento come un campo di pratica** (anche il tutorial): il pallone suona su pali, traversa, guanti e rete, ma
  **niente** scritte PALO!/TRAVERSA!, niente scritta grande GOL!, niente boato, "ooh", cori, replay, coriandoli,
  fuochi d'artificio, flash dei fotografi e scossoni; il pubblico si sente appena. Il risultato del tentativo resta
  in una scritta piccola. In partita tutto come prima.
- **Parate**: nuovo suono del pallone sui guanti.

## 0.24.5 — 29/10/2026 (allenamento senza telecronaca)
- **In allenamento e nel tutorial niente telecronaca**: né scritte né voce, anche con la telecronaca accesa nelle
  impostazioni. Nelle partite resta come prima.
- Il messaggio "Aggiornato alla versione …" resta 7 secondi (sui computer lenti spariva prima di poterlo leggere).

## 0.24.4 — 29/10/2026 (portiere giusto, tutorial, rete morbida)
- **Il portiere si tuffa verso il pallone.** Il motore lo spostava dalla parte giusta, ma il disegno lo faceva cadere
  dalla parte opposta: sembrava che si buttasse dall'altra parte e prendesse la palla lo stesso. Ora corpo, braccia e
  mani vanno dove va il pallone, su tutte e due le porte, in partita, ai rigori, in allenamento, nel tutorial, online
  e nei replay.
- **Tutorial: il pallone non scappa più.** Arrivato nel cerchio giallo il pallone continuava a rotolare con la
  velocità della corsa e se ne andava da solo; ora si ferma accanto a te e al passo dopo torna al tuo piede (scatto,
  passaggio, finta).
- **Rete morbida come quella vera**: negli angoli dietro non c'è più lo spigolo dritto che sembrava un palo. La rete
  pende un po' per il suo peso, gli angoli sono arrotondati e il tetto si incurva tra i lacci.

## 0.24.3 — 29/10/2026 (porta come quelle vere)
- **Porta vera**: dietro la rete ci sono due **sostegni curvi** in metallo che partono dai pali e scendono a terra
  dietro la porta, con un tubo a terra e una corda tesa in alto. I sostegni stanno **fuori dalla rete**, non dentro.
- **La rete è appesa**: fissata a pali, traversa e terra, legata ai sostegni e alla corda con dei lacci (si vedono),
  e per il resto libera. Gli spigoli dietro non sono più tubi: lì la rete pende un po' e si muove insieme al resto
  quando arriva il pallone. Fisica e gol come prima.

## 0.24.2 — 29/10/2026 (visuale dietro al giocatore)
- **La visuale "Dietro al giocatore" segue il pallone**, sempre alle spalle nella direzione in cui attacchi, con
  movimenti morbidi. Prima seguiva il calciatore comandato e, quando cambiavi giocatore, l'inquadratura saltava.
- **Con questa visuale il calciatore comandato cambia da solo**: quando non hai la palla comandi sempre il compagno
  più vicino al punto dove sta andando il pallone (senza saltare avanti e indietro tra due compagni vicini), e quando
  passi la palla comandi subito chi la riceve. Il cambio con il tasto funziona come prima. Con la visuale televisiva
  e con quella dall'alto non cambia niente. Funziona anche online.

## 0.24.1 — 29/10/2026 (allenamento con tutte le novità)
- **Allenamento: rete, pallone e portiere nuovi anche qui.** Nelle pause dell'allenamento (dopo un tiro, un gol o
  una parata) il pallone e i calciatori disegnati restavano fermi: dopo il gol il pallone si fermava sulla linea e la
  rete non si muoveva, e il tuffo del portiere si bloccava a metà. Ora in tiri, punizioni, rigori e dribbling (e nel
  tutorial) il pallone entra in rete, la rete si gonfia e ondeggia e il portiere finisce il tuffo e si rialza.
- **Messaggio "Aggiornato alla versione …"**: compare quando il gioco ha finito di caricare (prima a volte spariva
  durante il caricamento).

## 0.24.0 — 29/10/2026 (nuova generazione: portiere, rete, pallone, calciatori, campo)
Fatta con Scrum in 5 sprint (piano e review in `docs/SCRUM_0.24.md`).
- **Portiere vero, nel motore** (non solo nel disegno). Vede il tiro e reagisce dopo un tempo che dipende dalla sua
  bravura (0,25-0,45 s); calcola dove il pallone attraversa la sua linea guardando velocità, altezza e direzione, con
  un piccolo errore di lettura che si corregge mentre il pallone arriva. Si sposta con passi laterali che accelerano e
  frenano piano; se a piedi non ci arriva si **tuffa** all'ultimo momento utile: spinta, volo verso il pallone,
  atterraggio e mezzo secondo a terra prima di rialzarsi. Tocca il pallone solo se è davvero alla portata delle
  mani. Parate **alte, basse, centrali, ravvicinate e con deviazione** (sopra la traversa o di lato, con la
  punta delle dita); a volte il pallone gli scivola sotto. Reattivo ma non imbattibile: i tiri centrali li prende
  quasi sempre, quelli angolati e ravvicinati a volte entrano (3,3 gol a partita tra computer, prima 3,8).
  Il disegno segue il motore con pose fuse in modo morbido, corpo che si inclina verso l'altezza del pallone in volo
  e una vera fase per rialzarsi.
- **Rete 3D dinamica**. Tante maglie agganciate a pali, traversa e telaio dietro: il pallone spinge la rete nel punto
  preciso dove arriva (fondo, lati, tetto, anche da fuori), la deformazione si propaga come un'onda, oscilla e torna
  a riposo. Anche nella **fisica** la rete ora è elastica: cede fino a 55 cm e frena il pallone invece di fermarlo di
  colpo, non lo rilancia indietro, e da fuori (esterno della rete, tetto, dietro) non si attraversa più.
  Pali e traversa in metallo verniciato lucido con le ombre, telaio dietro in metallo.
- **Pallone premium originale** (nessun marchio o scritta): 6 pannelli a elica, fasce blu notte e oro lungo le
  cuciture (a Natale rosso, verde e oro), cuciture in rilievo e micro-trama a esagoni, vernice lucida. **Rotazione
  vera**: gira attorno all'asse giusto con la velocità giusta, in volo mantiene l'effetto del tiro. Stessa
  dimensione e stesse collisioni.
- **Calciatori**: occhi con iride e pupilla, bocca, colletto a polo, orli e cuciture della maglia e dei pantaloncini,
  parastinchi, scarpe con lacci e tacchetti; pelle, stoffa, capelli e scarpe riflettono la luce in modo diverso e la
  stoffa ha le pieghe. Nuova frenata con la gamba avanti, braccio che si apre in curva, il pallone non entra più
  nelle scarpe.
- **Campo**: linee vere (non più disegnate nella texture), nitide da vicino e da lontano; prato con macchie di
  colore naturali.
- **Telecamera televisiva** più cinematografica: guarda un po' avanti dove va il pallone e davanti alle porte si
  abbassa e si avvicina, sempre con movimenti morbidi.
- **Effetti discreti**: piccolo sbuffo e scossone sul palo, zolle d'erba quando il portiere atterra dopo un tuffo.
- **Server**: il motore delle partite è cambiato (portiere e rete): il server va aggiornato (`cd cloud && npm run
  deploy`, dopo il backup del database) e le quote sono ricalcolate con il nuovo motore.

## 0.23.2 — 29/10/2026 (allenamento più svelto)
- **Allenamento: dopo il tiro si passa subito al prossimo tentativo**. Nei tiri in porta, nelle punizioni, nei rigori
  e nel dribbling, dopo un tiro sbagliato il tentativo finisce quando il pallone esce, si ferma, torna indietro o al
  massimo **3 secondi dopo il tiro**; se riprendi la palla (una respinta) il tentativo è finito, non si continua a
  giocare. Prima si poteva andare avanti fino a 10 secondi (16 nel dribbling), che su un computer lento diventavano
  anche mezzo minuto. Anche la pausa tra un tentativo e l'altro è più corta.
- **Pannello Amici chiuso all'avvio**: di lato nella Home c'è solo la linguetta "Amici" (con il pallino rosso se ci
  sono richieste o inviti) e il pannello si apre cliccandola. Prima su uno schermo grande si apriva da solo e sugli
  schermi piccoli finiva sopra il menu.

## 0.23.1 — 29/10/2026 (comandi con la telecamera dietro)
- **I comandi seguono la telecamera quando sta dietro al tuo calciatore**: in allenamento (tiri, punizioni, rigori,
  dribbling) e su punizioni e rigori **W (o la levetta in su) va avanti verso la porta**, S indietro, A e D a
  sinistra e a destra come sullo schermo; sulle punizioni W e S alzano e abbassano il mirino, A e D lo spostano di
  lato. Prima su restava "verso l'alto dello schermo televisivo", che da dietro voleva dire di lato. Con la telecamera
  televisiva non cambia niente; con "Dietro al giocatore" era già così.

## 0.23.0 — 29/10/2026 (dopo il gol come in TV, punizioni, portiere)
- **Dopo il gol non si "bugga" più niente**. Prima il replay partiva a metà esultanza, poi l'esultanza ripartiva con
  i giocatori che saltavano di posto, e al calcio d'inizio tutti si teletrasportavano mentre la telecamera volava
  dalla porta al centro. Ora va come in TV: **esultanza intera** (3 secondi), **stacco** con la fascia di Campo
  Aperto, **replay** dal tiro al gol, di nuovo lo stacco e **subito il calcio d'inizio** con la telecamera già al
  suo posto e i giocatori fermi nella loro posizione. Il replay si salta sempre con Passaggio. Online la partita non
  si ferma: il replay resta breve, con gli stessi stacchi.
- **Punizioni e rigori: tutta la porta in vista**. Per le punizioni dirette (fino a 36 m) e i rigori la telecamera
  va dietro al pallone, un po' di lato e in alto: si vedono tiratore, barriera, portiere e tutta la porta con il
  mirino. Dopo il calcio resta ferma e segue il pallone, poi torna all'inquadratura di sempre.
- **Allenamento**: in tiri, punizioni, rigori e dribbling la telecamera sta sempre dietro al tuo calciatore e guarda
  la porta, che resta tutta nell'inquadratura anche mentre corri; a ogni tentativo nuovo uno stacco.
- **Portiere più vero**: si sposta lungo la linea con i **passi laterali** (non corre di traverso); quando un
  avversario arriva con la palla vicino alla porta fa il **saltello** e si mette **pronto** sulle punte; sui **tiri
  centrali** va incontro al pallone (basso si china a raccoglierlo, a mezza altezza lo blocca sul petto, alto alza le
  braccia); quando passa corto **fa rotolare la palla con il braccio**. Anche i difensori che temporeggiano fanno i
  passi laterali.
- **Gol più leggeri per il computer**: meno suoni e scintille dei fuochi d'artificio nello stesso istante, e i
  disegni dei flash e dei fuochi preparati all'inizio della partita (prima il gioco si fermava un attimo al primo
  tiro o al primo gol).
- Solo grafica, telecamera e animazioni: il motore della partita non cambia (stessa impronta), il server non va
  aggiornato.

## 0.22.0 — 27/10/2026 (Natale come in TV)
- **Il tema di Natale è sempre acceso**: è il tema del gioco per queste feste (niente più scelta nelle impostazioni).
- **Immagine come nelle partite in TV** (qualità Media, Alta e Ultra): bagliore attorno a fari, lucine, stelle e
  fuochi d'artificio, colori più pieni e contrastati, vignettatura leggera; i bordi restano lisci (antialiasing).
  In Bassa si disegna come prima.
- **Telecamera televisiva** più bassa e più vicina: i giocatori si vedono più grandi, come nelle partite di oggi.
- **Prato nuovo**: verde pieno con le strisce del tosaerba ben visibili e la luce dei fari sul campo.
- **Neve vera d'inverno**: con la neve il campo resta verde (spalato) e la neve sta tutta attorno, fino ai cartelloni,
  invece di un velo chiaro su tutto. Niente più righe che tremolavano sul campo da lontano.
- **Giocatori**: maglie che lucidano un po' sotto i fari, gambe e braccia più da atleta.
- **Spettatori nuovi**: nelle prime file di tutte le tribune ci sono tifosi in 3D (migliaia), con le maglie delle due
  squadre o la giacca d'inverno, che saltano, alzano le braccia ed esultano sui gol; a Natale uno su tre ha il
  cappello di Babbo Natale. Dietro, il pubblico disegnato ha anche lui i cappelli.
- **Jingle Bells vera**: la canzone intera (strofa e ritornello, melodia del 1857) suonata con campanelle, pianoforte,
  basso, sonagli della slitta e batteria, con l'eco dello stadio, e **cantata con le parole**: una voce (sintetica,
  intonata sulle note, con il coro) canta «Dashing through the snow…» e «Jingle bells, jingle bells…». Nei menu è la
  musica di sottofondo; in partita la suonano gli altoparlanti dello stadio e tutto il pubblico canta il ritornello.
  La voce è in `src/audio/jingle_voce.mp3` (si rifà con `strumenti/voce_jingle/genera.py`) e sta dentro il gioco. Nuovo volume **Musica** in Impostazioni →
  Audio.
- **Risoluzione dinamica più svelta** sui computer lenti: gli fps si misurano con il tempo vero, così la risoluzione
  scende subito invece di aspettare.
- Solo grafica e suoni: il motore della partita non cambia (stessa impronta), il server non va aggiornato.

## 0.21.0 — 27/10/2026 (versione di Natale)
- **Tema di Natale** (Impostazioni → Generale → **Tema di Natale**): *Automatico* lo accende da solo dal 1° dicembre
  al 6 gennaio, *Sempre* subito, *Spento* mai. Con il tema acceso:
  - **stadio addobbato**: sette alberi di Natale (agli angoli e davanti alla tribuna che si vede in partita) con
    palline, lucine colorate che brillano e la stella in cima; festoni di luci davanti alle tribune e sotto i tetti,
    neve sopra i tetti; cartelloni con Buon Natale in quattro lingue; pallone natalizio;
  - **cappello di Babbo Natale** in testa a tutti: calciatori, portieri, arbitro e barellieri;
  - **fuochi d'artificio** dietro la porta dopo ogni gol, con i botti, e ogni tanto anche nel menu;
  - il pubblico canta **Jingle Bells** con i **campanelli della slitta**, che suonano anche sui gol;
  - la telecronaca ha qualche frase di Natale sui gol;
  - nella **Home** cade la neve, il titolo ha il cappello e c'è la **Partita di Natale**: un clic e si gioca con le
    squadre della Nuova partita, di sera sotto la neve. Sul riquadro, quanti giorni mancano a Natale.
  - due **trofei** nuovi: *Gol sotto l'albero* e *Regalo di Natale* (vinci la Partita di Natale).
- **Guarda partita** nel centro partita non è più un pulsante grigio senza spiegazione: quando la partita del server è
  stata calcolata con un altro motore, sotto c'è scritto perché e cosa fare (di solito: il server non è ancora
  aggiornato). Cronaca, risultato e scommesse funzionano comunque.
- I flash dei fotografi sono lampi tondi e sfumati invece di quadrati bianchi.
- Solo grafica, suoni e menu: il motore della partita non cambia (stessa impronta), il server non va aggiornato per
  questa versione. **Attenzione**: il server delle scommesse non si aggiorna da solo finché nel repository mancano i
  segreti `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` (vedi docs/ECONOMIA.md); senza, va pubblicato a mano con
  `npm run deploy` nella cartella cloud (prima il backup del database).

## 0.20.0 — 12/10/2026 (stagioni online e partita veloce)
- **Stagioni della classifica online**: ogni mese è una stagione. In *Classifica online* la scheda **Questo mese**
  mostra i punti del mese, il giorno in cui finisce e i premi; **Di sempre** la classifica di prima. A fine mese il
  server dà ai primi tre **1000, 500 e 250 monete** (movimento "Premio della classifica online") e un **distintivo**
  🥇🥈🥉 che resta vicino al nome, nella classifica e nella propria riga. Punti e livelli di sempre non cambiano.
- **Partita veloce online** (Gioca online → **Cerca avversario**): niente codici da scambiare, il gioco cerca un altro
  giocatore che vuole giocare adesso. Chi aspettava da prima apre la stanza e gioca in casa, l'altro entra da solo;
  squadre a caso, tempi da 3 minuti, e la partita parte appena siete in due. Mentre cerca si vedono i secondi e c'è
  Annulla. Serve l'account; la partita vale per la classifica online. Nuovo trofeo *Avversario trovato*.
- **Server**: migrazione 0010 (solo tabelle nuove: `online_season_stats`, `online_badges`, `online_queue`), nuovo
  indirizzo `POST /api/online/queue`, `GET /api/online/leaderboard?season=current`. Va pubblicato con
  `npm run deploy` nella cartella cloud (prima il backup del database).

## 0.19.0 — 12/10/2026 (replay da salvare)
- **Replay salvati**: a fine partita, in *Rivedi le azioni migliori*, **Salva** mette da parte l'azione che stai
  guardando (gol, pali, parate, occasioni). In **Home → Replay** la rivedi quando vuoi, con cinque telecamere (TV,
  tribuna, dietro la porta, dall'alto, segui la palla), a 0,25×, 0,5× o 1×, con pausa e barra per andare avanti e
  indietro. Fino a 25 replay sul computer, ognuno pesa circa 60 KB; si eliminano dalla stessa schermata.

## 0.18.0 — 12/10/2026 (trofei e tutorial)
- **Trofei** (Home → Trofei): 22 obiettivi che si sbloccano da soli giocando: primo gol, 25 e 100 gol, vittorie,
  porta inviolata, goleada, rimonta da due gol sotto, vittoria ai rigori, a difficoltà Difficile, senza cartellini,
  gol da fuori area, pali, competizioni vinte, carriere, allenamento completo, partite online. Quando se ne sblocca
  uno compare l'avviso in alto; i trofei a contatore hanno la barra (es. 12 / 25). Si salvano sul computer.
- **Tutorial** (Allenamento → Tutorial): una partita guidata in sei passi con i tasti che usi tu (anche controller e
  tasti cambiati): muoversi verso il cerchio giallo, scattare, passare, finta, tiro in porta, rubare la palla. Ogni
  passo finisce da solo quando lo fai giusto; se sbagli si riprova. Alla prima apertura il gioco lo suggerisce.

## 0.17.0 — 12/10/2026 (tiri più belli e stadio vivo)
- **Un gesto per ogni calcio**: passaggio di piatto (corto, gamba ruotata in fuori), tiro di collo pieno (caricamento
  lungo, punta in giù, braccia larghe), lancio e cross con il busto indietro, tiro al volo con la gamba alta e il corpo
  inclinato. Con il pallone alto si calcia in **rovesciata**, con il pallone basso di testa si fa il **tuffo di testa**.
- **Stadio vivo**: bandiere con i colori delle due squadre che sventolano tra il pubblico (di più quando la partita si
  scalda), sciarpe tese che si alzano e ondeggiano, **flash dei fotografi** sul gol (e sui tiri) in tribuna e dietro
  le porte. Con la grafica bassa solo i flash.
- Solo grafica: partite e server non cambiano.

## 0.16.0 — 12/10/2026 (tuffi del portiere ed esultanze)
- **Tuffi veri del portiere**: carica sulle gambe, vola sul fianco con le braccia tese e atterra, poi si rialza. Il
  tuffo cambia con l'altezza del pallone: rasoterra quasi sdraiato, a mezza altezza, oppure alto, più dritto e più su.
- **Palla in mano**: il portiere la tiene davanti al petto; se il pallone arriva alto salta e lo prende sopra la testa.
  Dopo una parata senza presa respinge con i pugni; quando esce sui piedi dell'attaccante si butta basso a braccia larghe.
- **Esultanze dopo il gol**: chi segna corre via a braccia larghe e poi esulta (braccia al cielo, aeroplano, pugno o
  scivolata in ginocchio); i compagni vicini gli corrono incontro e lo abbracciano; il portiere della squadra che
  segna alza le braccia, quello che subisce si inginocchia con le mani in testa, gli altri restano a testa bassa.
- Solo grafica: partite e server non cambiano.

## 0.15.2 — 11/10/2026 (versione nella home)
- Nella home, sotto il profilo (Accedi), c'è sempre la **versione del gioco** con un pallino: **verde** "Versione
  aggiornata" se hai l'ultima, **arancione** "Nuova versione X" con **Aggiorna ora** di lato quando ne esce una nuova.
  Aggiorna ora apre la schermata dell'aggiornamento e lo fa partire subito; un clic sul riquadro apre la schermata
  (novità, versioni comprese). Grigio mentre controlla o se GitHub non risponde.

## 0.15.1 — 11/10/2026 (aggiornamenti anche dopo tanto tempo, caricamento)
- **Aggiornamenti che saltano più versioni**: chi non aggiorna da tanto va direttamente all'ultima versione, in un colpo
  solo, e vede le novità di tutte le versioni saltate. Se l'ultima release è incompleta per il suo sistema si prende la
  più nuova che ha il file giusto. Provato davvero su Windows (installer e portable), Mac e Linux: da una 0.10.0 alla
  0.15.0 saltando sei versioni.
- **Dati salvati al sicuro tra le versioni**: il gioco ricorda con che versione ha salvato impostazioni, carriere e squadre
  e, se servirà, li sistema da solo; dati rovinati o di versioni vecchie non bloccano più l'avvio. Se il gioco non parte
  compare **Ripristina i dati e riavvia** (con una copia di tutto, l'account resta collegato) invece di uno schermo nero.
- **Caricamento iniziale** con la barra a passi: stadio pronto, collegamento ai server, ricerca degli aggiornamenti; se
  c'è una versione nuova lo dice già qui.

## 0.15.0 — 10/10/2026 (rigori, arbitro, carriera da giocatore, suoni, classifica online)
- **Rigori nella partita rapida**: nuova scelta *In caso di pareggio* (resta pari, supplementari e rigori, subito i
  rigori). Durante la serie la telecamera fa le inquadrature della TV (squadre a centrocampo, dietro al tiratore che
  si avvicina piano, il tiratore visto dalla porta); in alto a destra un pallino per tiro (verde gol, rosso sbagliato,
  quello da tirare lampeggia); durante la rincorsa lo stadio tace e si sente il battito del cuore. Telecronaca dei rigori.
- **Arbitro in campo**: segue l'azione, fischia indicando la punizione, corre dal giocatore e alza il cartellino giallo
  o rosso; sopra la testa del giocatore compare il cartellino.
- **Infortuni**: dopo un fallo duro il giocatore resta a terra tenendosi la gamba, poi zoppica (corre un po' meno) per
  un po'; con un fallo molto duro arrivano due barellieri con la barella. La ripresa aspetta che si rialzi. Solo nelle
  partite sul computer e online: le partite del server restano come prima.
- **Carriera da giocatore** (Competizioni): crei il tuo calciatore (nome, numero, ruolo, piede, pelle e capelli),
  scegli la squadra e giochi solo con lui. Dopo ogni partita punti esperienza (voto, gol, vittoria, migliore in campo);
  a ogni livello 3 punti per migliorare velocità, tiro, passaggio...; dal livello 5 una caratteristica speciale. A fine
  stagione le squadre più forti ti fanno un'offerta se hai giocato bene: resti o cambi squadra.
- **Suoni**: il pallone suona diverso per tiro, passaggio, cross e colpo di testa (con il fruscio dei tiri forti); palo
  metallico; il pubblico fa "ooh" sulle occasioni, fischia i falli duri e i cartellini, esulta con le voci sul gol e
  canta i cori durante la partita.
- **Classifica online** (Multiplayer → Classifica online, o Amici → Classifica): punti e livelli dalle partite online
  contro altre persone. Il risultato conta quando lo mandano uguale tutte e due le squadre: vittoria 30, pareggio 12,
  sconfitta 5 (al massimo 15 partite con punti al giorno, 3 contro lo stesso avversario). A fine partita si vedono i punti presi.
- **Amici**: si vede chi è online o in partita (o quando si è visto l'ultima volta) e il suo livello; l'invito a
  giocare compare in alto con **Entra** in tutti i menu, non solo nella Home.
- **Server**: migrazione `0009_classifica_online.sql` (solo tabelle e colonne nuove, i dati restano) e nuovo motore
  (infortuni e calciatore fisso, spenti nelle partite del server): il server va aggiornato (`cd cloud && npm run deploy`).

## 0.14.2 — 10/10/2026 (corsa più realistica)
- **Corsa dei giocatori rifatta**: passo vero con camminata, corsetta e scatto che si mescolano con la velocità
  (ginocchio che sale, tallone che calcia dietro, busto in avanti allo scatto, bacino e spalle che girano). Nuova
  caviglia: la punta si alza e spinge. I piedi restano appoggiati sull'erba invece di affondare o galleggiare.
- Chi corre all'indietro (difensori che rientrano) fa il passo al contrario invece del moonwalk.
- Il portiere si piega pronto quando il pallone è vicino; tutti girano la testa verso il pallone.
- Solo grafica: il motore non cambia, partite e server restano identici.

## 0.14.1 — 09/10/2026
- Download e aggiornamenti dell'app sempre da questo repository (campo-aperto), come prima.

## 0.14.0 — 08/10/2026 (allenamento, meteo, fine partita, aspetto dei giocatori)
- **Allenamento** (home, accanto a Gioca): tiri in porta, punizioni con la barriera, rigori, dribbling e passaggi, con il
  motore vero e pochi giocatori in campo. Ogni esercizio ha un obiettivo (es. 3 punizioni su 10) e un record salvato
  sul computer. Riquadro con tentativo, gol e obiettivo al posto del tabellone; a fine sfida si torna agli esercizi.
- **Meteo e ora del giorno**: sereno, pioggia, neve (o a caso) e giorno, tramonto, sera, da scegliere prima della
  partita rapida e nella lobby online (vale per tutti). Pioggia e neve cadono davvero, il campo è bagnato o innevato, le
  luci cambiano con l'ora. Il pallone cambia: con la pioggia scivola più lontano e rimbalza meno, con la neve frena.
  Competizioni e allenamento hanno meteo a caso; senza scelta resta tutto come prima (sereno, sera).
- **Server**: le partite del server hanno meteo (dal seme) e ora del giorno (dall'orario); nuova migrazione
  `0008_meteo.sql` e campi `weather` / `timeOfDay` nell'API, il gioco le rigioca con lo stesso pallone. Il motore
  cambia impronta: va pubblicato anche il server (lo fa il flusso «Aggiorna il server»).
- **Fine partita**: possesso per tempo, parate, precisione dei passaggi, contrasti e dribbling; **migliore in campo**
  con il voto e i tre migliori di ogni squadra (online i numeri arrivano dall'host). **Azioni migliori**: fino a sei
  momenti (tutti i gol, poi pali, parate e occasioni) da rivedere al rallentatore.
- **Aspetto dei giocatori** delle tue squadre: pelle a scelta; capelli, scarpe e stile di maglia solo se comprati nello
  Shop con il tuo account (inventario dal server, ricordato sul computer per giocare anche senza internet).
- **Avvio**: l'app si apre a schermo intero (Impostazioni → Grafica → Avvio). Caricamento con controllo dei server:
  se non rispondono, «Server non raggiungibile» con **Gioca offline** e **Riprova**, poi «Offline · Riprova» nella home.

## 0.13.0 — 08/10/2026 (aggiornamenti automatici, cartelle in ordine)
- **Aggiornamenti automatici dall'app**: all'avvio e ogni 6 ore l'app desktop controlla l'ultima release di GitHub.
  Se c'è una versione più recente compare **Nuovo aggiornamento disponibile** in alto a destra nella home; la schermata
  mostra versione installata, versione nuova e novità della release. **Aggiorna ora** scarica il file giusto per il
  sistema con percentuale e MB, ne controlla l'impronta sha512, chiude il gioco, installa e lo riapre. Riga
  «Aggiornamenti → Controlla ora» in Impostazioni → Generale; dopo il riavvio un messaggio conferma la versione nuova.
- Windows (installer) e Linux (.AppImage, .deb) usano **electron-updater**, la soluzione ufficiale di electron-builder.
  Mac (app non firmata da Apple) e Windows portable: download e controllo dell'impronta fatti dall'app, poi un piccolo
  script sostituisce l'app dopo che si è chiusa e la riapre; se qualcosa va storto rimette la versione di prima.
- Mai una versione uguale o più vecchia (confronto 1.9.0 < 1.10.0), niente bozze né pre-release. Senza rete, con
  GitHub irraggiungibile, con il download interrotto o senza un file per il proprio sistema il gioco resta com'era e
  mostra una frase chiara (nessun errore tecnico).
- Il flusso «Rilascio app desktop» crea anche `latest-portable.yml` (`scripts/latest-portable.js`).
- **Cartelle del codice in ordine**: `src/engine/` (motore della partita, lo stesso nel gioco e nel server),
  `src/client/` (grafica, audio, comandi, rete), `src/game/` (menu, economia, competizioni, carriera...) e `src/i18n/`
  (lingue). I numeri davanti ai nomi dei file restano e decidono sempre l'ordine; `scripts/sorgenti.js` trova i file
  nelle cartelle per build e test. L'impronta del motore non cambia (70420182d2d0): partite e server restano compatibili.
- **Un file per lingua**: le traduzioni sono in `src/i18n/en.json`, `de.json` e `fr.json` (prima un file per argomento
  con le tre lingue insieme). `tests/lingue_test.js` controlla che i tre file abbiano le stesse frasi.
- **Compilazione su Windows**: `npm run dist:win` non si ferma più con "Cannot create symbolic link : Il privilegio
  richiesto non appartiene al client". Il nuovo `scripts/prepara-windows.js` prepara da solo lo strumento winCodeSign di
  electron-builder senza i file del Mac, quindi non servono più i permessi di amministratore.

## 0.12.1 — 08/10/2026 (telecronaca a voce)
- La **telecronaca parla**: le frasi si sentono anche a voce, con la sintesi vocale del computer nella lingua del gioco
  (italiano, inglese, tedesco, francese). Una frase importante (gol, rosso) interrompe quella in corso, una meno
  importante mentre si parla si salta. Segue il volume generale e l'audio muto; in pausa e fuori dalla partita tace.
- Scelta **Spenta / Solo scritte / Scritte e voce** prima della partita (Nuova partita), nel menu di pausa e in
  Impostazioni → Generale.
- **Release anche per Linux**: `.AppImage` (tutte le distribuzioni) e `.deb` (Ubuntu, Debian, Mint), compilati con
  GitHub Actions insieme a Windows e Mac. Se la macchina Linux di GitHub resta in coda si può annullare solo quel lavoro.
- README aggiornato con tutte le novità, l'installazione su Linux e come aggiungere una traduzione.
- **Server aggiornato da solo**: nuovo flusso GitHub Actions «Aggiorna il server» che pubblica `cloud/` (motore,
  migrazioni, Worker) quando nel `main` cambiano il server o il motore. Servono i segreti `CLOUDFLARE_API_TOKEN` e
  `CLOUDFLARE_ACCOUNT_ID` (docs/ECONOMIA.md).

## 0.12.0 — 08/10/2026 (carriera da allenatore, telecronaca, editor di squadre)
- **Carriera da allenatore** (Competizioni → Carriera da allenatore): scegli una delle 8 squadre e guidala per più
  stagioni in un campionato a 8 con andata e ritorno. Rosa con età, forza, potenziale e valore; scegli titolari (i primi
  11, scambio con due clic) e formazione. **Mercato** con budget: giocatori delle altre squadre e svincolati, si compra e
  si vende (rosa da 16 a 23). **Fine stagione**: premio in base alla posizione, i giovani crescono fino al potenziale, dai
  30 anni si cala, dai 34 ci si ritira e arriva un ragazzo del vivaio; mercato nuovo e calendario nuovo. Le rose stanno
  su questo computer; il campionato è una competizione normale (si gioca con il motore o si simula, con le rose vere).
- **Telecronaca a scritte**: frasi brevi in basso durante la partita (gol, parate, pali, tiri, falli, cartellini...),
  nelle 4 lingue, si spegne in Impostazioni → Generale.
- **Editor di squadre** (Nuova partita → Le mie squadre): fino a 8 squadre tue con nome, sigla, colori, forza,
  formazione e giocatori; si usano nella partita rapida.
- Test: lingue_test (anche le frasi della telecronaca), motore_test; prove nel browser di carriera ed editor.

## 0.11.0 — 08/10/2026 (cambi, finta, mirino)
- **Sostituzioni**: nel menu di pausa, sezione «Cambi»: scegli chi esce (con la barra dell'energia) e chi entra dalla
  panchina; fino a 5 cambi, il cambio avviene alla prossima palla ferma (un portiere solo con un portiere). Anche l'IA
  cambia i più stanchi dal 58' (al massimo 3). Solo nella partita rapida e nelle competizioni.
- **Finta / dribbling** (U, sul controller L3): scarto di lato per saltare l'uomo, verso la direzione o lontano
  dall'avversario; per mezzo secondo i contrasti riescono meno (di più con un buon dribbling o «Dribblatore»). Costa
  energia, si rifà dopo poco più di un secondo. Solo per chi gioca: l'IA non la usa.
- **Mirino su punizioni e rigori**: con la direzione si sposta un anello sulla porta (di lato e in altezza), poi si
  carica e si rilascia il tiro. La barriera sulle punizioni vicine c'era già.
- **Server**: le partite del server non cambiano (stesso seme, stesso risultato: controllato in motore_test), ma
  l'impronta del motore sì, perché i file 08 sono cambiati. Serve `npm run deploy` nella cartella cloud, altrimenti il
  gioco nuovo dice «altro motore» e non mostra le partite del server in 3D.
- Test: motore_test (20, nel `npm test`), con le partite tra IA confrontate con la 0.10.0.

## 0.10.0 — 08/10/2026 (lingue: inglese, tedesco, francese)
- **Quattro lingue**: italiano, English, Deutsch, Français. Si sceglie in Impostazioni → **Generale** (scheda nuova, la
  prima) → Lingua; il cambio è immediato, anche sulle schermate già aperte, e la scelta resta nelle impostazioni
  (`lang`, predefinita italiano). Numeri e date seguono la lingua (1'000 in tedesco svizzero, 1 000 in francese).
- Tradotto tutto quello che si vede: menu, impostazioni, comandi, scritte della partita e dell'arbitro, multiplayer e
  rete locale, partite del server e scommesse (anche i mercati), negozio e oggetti, profilo, competizioni e sfide tra
  amici, pannello Amici, messaggi di errore del server.
- Come funziona: il codice resta in italiano. `src/00_i18n.js` guarda le scritte della pagina e le sostituisce con la
  traduzione (righe `[italiano, inglese, tedesco, francese]` in `src/lingue/*.js`); le frasi con valori usano `{0}`,
  `{t0}` (valore da tradurre) e `{#0}` (solo numeri). Così si traducono anche le frasi della simulazione e del server
  senza toccarli: **motore e server non cambiano** (stessa impronta del motore, nessun deploy). Le frasi composte più
  complicate (competizioni) usano `trf()` direttamente nel codice. I nomi di squadre e giocatori non si traducono mai.
- Test: lingue_test (18, nel `npm test`); browser, comandi, competizioni, sensazioni ed economia invariati e superati;
  prove con le competizioni in tedesco e con l'economia in francese senza scritte italiane rimaste.

## 0.9.2 — 06/10/2026 (inviti alle partite online, diagnosi del ritardo)
- **Gioca con un amico in un clic**: nel pannello Amici, «Gioca» accanto a un amico apre una partita online e gli manda
  l'invito; lui lo trova in «Richieste e inviti» (pallino e avviso anche a pannello chiuso) e preme «Entra»: niente codice
  da passarsi. È un 1 contro 1 con le squadre complete da 11 (gli altri calciatori li guida l'IA, ognuno controlla il
  suo e cambia giocatore come sempre). Nella lobby di ogni partita online c'è «Invita amici»; nelle sfide tra amici
  c'è «Amichevole» accanto a ogni partecipante. Inviti sul server (migrazione 0007), validi 15 minuti, solo tra amici.
- **Da dove viene il ritardo**: nella lobby, per ognuno, ping verso l'host e (tra parentesi) verso il server; per l'host
  il suo ping al server e i suoi fotogrammi al secondo. Un avviso dice la causa probabile (computer dell'host lento, rete
  con filtri o proxy, connessione dell'host) e cosa fare. In partita l'indicatore mostra gli stessi numeri.
  Misura sul relay del server: 17 ms verso il server e 31-33 ms dal client all'host e ritorno, anche con il traffico di
  una partita (il relay non aggiunge ritardo); con 300 ms il ritardo nasce prima, nella rete o nel computer dell'host.
- Pannello Amici: aggiornamento ogni 30 secondi nella Home (anche chiuso, per gli inviti); account nascosti dalla 0.9.1.
- Test: friends_test 74, social_browser_test 30, online 20, rete 87.

## 0.9.1 — 06/10/2026 (solo server: account nascosti)
- L'account **admin** è nascosto: non compare tra i giocatori, nella ricerca, tra gli amici, negli inviti, nel profilo
  pubblico, nel feed, nelle classifiche e nei premi di stagione; non può chiedere né ricevere amicizie. Gioca normalmente.
- Migrazione 0006: colonna `users.hidden`; toglie le amicizie e le richieste dell'account nascosto, elimina le sue sfide
  e lo toglie da quelle degli altri (la sua squadra passa all'IA, il turno si completa da solo). Un nuovo account
  "admin" nasce già nascosto.
- Solo il server cambia: `npm run deploy` nella cartella cloud, il gioco 0.9.0 resta valido. Test: friends_test 67.

## 0.9.0 — 06/10/2026 (amici e sfide tra amici)
- **Pannello Amici** nella Home, a destra a metà schermo (si chiude in una linguetta; su schermi stretti va in basso):
  tutti i giocatori iscritti dal server con ricerca per nome, richieste di amicizia (accetta, rifiuta, annulla, togli),
  amici, inviti alle sfide e le tue sfide in corso. Pallino rosso con le richieste e gli inviti in attesa. Degli altri si
  vede solo il nome pubblico. Si aggiorna all'apertura, al ritorno nella Home e ogni 45 secondi solo se è aperto.
- **Sfide tra amici**: «Sfida» accanto a un amico (o «Nuova sfida») crea un campionato, un torneo o una coppa con le
  stesse opzioni delle competizioni (squadre, andata e ritorno, gironi, supplementari, rigori, durata, IA) e invita gli
  amici. Ognuno accetta scegliendo una squadra libera; le altre le guida l'IA. Chi l'ha creata la avvia, può invitare
  altri amici prima dell'inizio, simulare una partita bloccata, avviare la nuova stagione o eliminarla; gli altri possono
  lasciarla (la loro squadra passa all'IA). Anche nel menu Competizioni, sezione «Con gli amici».
- **Partite**: contro l'IA si gioca con il motore vero (risultato al server da solo; uscita a metà = resto simulato;
  partita iniziata e mai finita = simulazione). Tra due amici si gioca online: uno apre la stanza dalla competizione,
  l'altro entra con un clic (codice comunicato dal server), squadre e lati fissati; a fine partita il gioco di ognuno
  manda il risultato e vale solo se coincide (o se entrambi chiedono la simulazione). Nell'eliminazione diretta una
  parità tra amici va a supplementari e rigori della simulazione ufficiale. Partite tra squadre dell'IA simulate dal server.
- **Tutto sul server**: stato, calendario e risultati delle sfide stanno nel database (migrazione 0005); nessuna richiesta
  permette di scrivere un risultato a mano; controlli su squadre, turno, regole (supplementari e rigori solo se previsti)
  e modifiche contemporanee (una partita si registra una volta sola).
- **Un solo sistema di regole**: l'avanzamento delle competizioni (calendario, tabellone, gironi, risultati) è passato da
  Career a `cloud/src/complogic.js`, usato identico dal gioco e dal server; le 24 squadre in più stanno in
  `src/18_squadre.js`, incluse anche nel server (`npm run engine` genera `cloud/src/teams.gen.json`).
- **Release**: solo Windows e Mac (le macchine Linux di GitHub restavano in coda); su Linux `npm run dist:linux`.
- Test: cloud/test/friends_test.js (60, server vero), tests/social_browser_test.py (23, due giocatori nel browser,
  partita contro l'IA e partita online tra amici), competizioni 32, regressioni invariate.

## 0.8.0 — 05/10/2026 (competizioni, reattività, personaggi)
- **Competizioni** (menu Competizioni, al posto di "In costruzione"): Campionato all'italiana (6-20 squadre, andata o
  andata e ritorno, giornate, classifica con scontri diretti, forma, serie, porte inviolate, % vittorie, statistiche,
  marcatori, fine stagione con campione, miglior attacco e difesa, capocannoniere, nuova stagione con storico), Torneo
  (8/16/32, sedicesimi → finale) e Coppe configurabili (nome, squadre, gironi + eliminazione, andata e ritorno con finale
  secca, supplementari, rigori o ripetizione; modelli pronti). 32 squadre: le 8 del server più 24 nuove, tutte originali.
- **Partite vere**: Gioca usa il motore della partita; il risultato torna da solo nella competizione e la giornata si
  completa con la simulazione ufficiale. Supplementari e rigori sono nel motore (KnockoutMatch): rigori con rincorsa,
  tiro caricato e tuffo del portiere, anche col giocatore. Il risultato non si modifica né si rilancia: niente
  Ricomincia/Rivincita, uscita a metà = resto simulato dal punteggio, gioco chiuso a metà = partita simulata al riavvio.
- **Simulazione**: forza dalle rose vere (attacco, difesa, portiere), forma delle ultime 5, fattore campo, casualità con
  seme per partita (sempre lo stesso risultato). La più forte vince più spesso ma non sempre.
- **Serie del server**: le partite delle scommesse formano un campionato con giornate e classifica ufficiale (solo partite
  finite), marcatori, stagioni; etichetta della giornata su ogni partita. Liquidazione invariata, tutta sul server.
- **Salvataggi**: carriera sul computer e, con l'account, sul server (vince la copia più recente, nessun aggiornamento
  continuo). Migrazione 0004.
- **Reattività**: movimento dei calciatori guidati da una persona riscritto (primo passo in 67 ms, inversione 0,30 s invece
  di 0,63, curva di 90° 0,28 s invece di 0,60, frenata 0,30 s, scatto progressivo, curve più larghe in scatto, corpo che
  gira subito); buffer di 0,2 s per passaggio, lancio, filtrante e tiro premuti un istante prima di ricevere (prima
  andavano persi); carica del tiro visibile subito; anello che si allarga al cambio giocatore; piccoli colpi di
  telecamera sui tuoi tiri potenti e contrasti duri. L'IA e le partite del server non cambiano comportamento.
- **Online**: predizione del proprio calciatore sul client (risponde subito, corretto da ogni istantanea dell'host:
  scarto 3 cm da fermo), palla ai piedi in conduzione, gesto del calcio immediato.
- **Menu**: ogni pulsante si abbassa e suona alla pressione (non al rilascio).
- **Personaggi**: scheletro con bacino, busto e testa separati, proporzioni da atleta (anca 0,92 m, spalle ~46 cm),
  polpacci, scarpe con tallone, colletto e bordi; corsa con spalle contro anche e ginocchio alto in scatto, frenata
  accovacciata, respiro e sguardo da fermo, calcio con rotazione del busto, contrasto in piedi distinto dalla scivolata,
  colpo di testa con stacco, caduta con le braccia avanti, quattro esultanze.
- Test: competizioni 27 + 32, supplementari e rigori 16, reattività 12, API 124, nel browser competizioni 26,
  reattività 10, online 20, economia 65.

## 0.7.1 — 05/10/2026 (nomi delle squadre)
- Nuova partita: il nome della squadra di casa non si vedeva. Causa: due elementi con lo stesso id ("home-name"), il
  nome del giocatore nella Home e quello della squadra; il gioco scriveva nel primo. Ora la Home usa "home-user-name".
- Nomi delle squadre personalizzabili: si scrivono direttamente nella scheda della squadra (vuoto = nome originale),
  restano salvati sul computer per quella squadra; la sigla del tabellone viene dal nome (es. "I Leoni" → ILE).
- Online: l'host scrive i nomi nella lobby, tutti li vedono nella lobby e in partita. I nomi ricevuti dalla rete sono
  ripuliti (testo semplice, niente < >, al massimo 24 caratteri); la squadra del database non cambia.
- App desktop: alla chiusura della finestra (e prima di uscire) impostazioni e accesso vengono scritti subito su
  disco. Nuovo test sull'app vera (tests/electron_persist_test.py): modifica e chiusura immediata, 5 riavvii.
- Test: rete 87 (nomi ostili), gioco nel browser 31, online 18, app desktop con riavvii 9.

## 0.7.0 — 05/10/2026 (multiple vere, Home nuova, transizioni, giocatori, risoluzione)
- Multiple vere: più selezioni della stessa partita se compatibili, fino a 20 selezioni. Motore unico in
  cloud/src/betlogic.js (lo stesso nel server e nel gioco): ogni mercato è una condizione sui fatti della partita, la
  compatibilità si controlla provando gli esiti possibili per gruppi indipendenti (niente liste di casi). Selezione
  incompatibile: non entra, si vede quale la blocca, "Sostituisci" o "Annulla"; quelle incompatibili sono smorzate.
- Quote: quota base = prodotto; nella stessa partita la quota collegata dalla probabilità congiunta del modello (mai
  sopra il prodotto); bonus multipla a soglie configurabili (5 → +5%, 10 → +10%, 15 → +15%, 20 → +25%); vincita
  massima. Tutto calcolato dal server; il gioco mostra subito una stima con le stesse regole.
- Liquidazione: VOID tolta dal prodotto e bonus ricalcolato; liquidazione con le stesse regole del controllo.
  Migrazione 0003 (quota base, bonus, quota effettiva delle selezioni, preferenze).
- "La mia schedina": selezioni raggruppate per partita, quota collegata, bonus e soglia successiva, vincita possibile.
  Se una quota cambia (alla conferma o mentre la schedina è aperta) si vede "Quota cambiata" con la quota originale e
  la nuova, e un clic arrivato subito dopo non gioca: si conferma solo dopo aver visto la quota nuova.
- Home ridisegnata: GIOCA in primo piano, sezioni (Guarda partita, Multiplayer, Scommesse, Shop, Personalizzazione),
  scheda del giocatore con avatar, nome e coin, menu (Impostazioni, Controlli, Audio, Grafica, Account).
- Transizioni: due @keyframes con lo stesso nome ("slidein") si sovrascrivevano e i pannelli partivano spostati di
  metà larghezza, poi saltavano al centro; idem l'avviso in basso. Ora un solo sistema con nomi unici: dissolvenza e
  micro-movimento di 6 px, la schermata nasce al suo posto.
- Giocatori: busto e pantaloncini sagomati, testa ovale con collo, orecchie, naso e occhi, spalle, maniche, mani,
  calzettoni e scarpe con la punta; corsa con inerzia (inclinazione in accelerazione e in curva, gomiti nello scatto),
  respiro da fermo, tiro in tre tempi, scivolata più credibile.
- Impostazioni → Grafica: risoluzione di disegno (nativa o fissa da 1280×720 a 3840×2160) e, nell'app desktop,
  dimensione della finestra.
- Comandi: salto del replay con l'azione Passaggio (niente tasti fissi); comandi personalizzati salvati anche
  sull'account (vince la modifica più recente).
- Test: schedine 68, API 114, relay 22, gioco nel browser con multipla della stessa partita, conflitti, transizioni,
  comandi sull'account.

## 0.6.1 — 05/10/2026 (partite online via internet, stesso indirizzo per tutti)
- Relay delle partite online nel Worker dell'economia: tutti si collegano a `wss://…workers.dev/relay` e il codice
  sceglie la partita. Ogni partita è un Durable Object a sé (più partite insieme, separate), stesso protocollo di
  server/relay.js; il codice viaggia anche nell'indirizzo (`?code=`, `?op=create`) così il Worker trova subito la stanza.
- Nel gioco "Crea partita online" usa questo server senza impostare niente (Impostazioni → Online → Server online vuoto =
  predefinito); nell'app desktop resta "Crea in rete locale".
- Il relay risponde alla chiusura del socket: senza risposta il rientro automatico di un giocatore caduto partiva tardi.
- Server: le partite del server si creano anche se il cron di Cloudflare è in ritardo (al massimo una volta al minuto).
- Impronta del motore indipendente dagli a capo (CRLF su Windows).
- Test: relay nel Worker (22: 5 giocatori nella stessa partita, una seconda partita in contemporanea, errori, caduta e
  rientro, uscita dell'host), test nel browser con il relay del Worker.

## 0.6.0 — 05/10/2026 (account, monete, scommesse, social, negozio)
- Server dell'economia in `cloud/` (Cloudflare Worker + database D1 + Durable Object), vedi docs/ECONOMIA.md. Il database
  è l'autorità: saldo, quote, risultati, vincite, oggetti e prezzi si decidono lì; il gioco mostra e chiede.
- Account con nome utente e password (PBKDF2-SHA256, mai in chiaro), sessione con token (sul computer solo il token).
  Portafoglio con vincolo di saldo non negativo e registro dei movimenti con riferimento unico (niente doppioni).
- Partite del server ogni 10 minuti, calcolate con il motore del gioco (stessi file, `node build.js engine`; nessuna
  seconda simulazione). Seme segreto fino al calcio d'inizio, scommesse chiuse 10 s prima, eventi rivelati solo quando
  avvengono, liquidazione automatica dai fatti della partita.
- Motore: generatore casuale per partita (Match opts.rng), istante reale negli eventi, eventi SHOT e SHOT_ON_TARGET;
  "Guarda partita" rigioca in 3D la partita del server allineata al suo orologio, con controllo dei gol: se il gioco va
  diversamente la visione si ferma e vale il server. Impronta del motore (ENGINE_ID) uguale in gioco e server.
- 25 mercati (1X2, doppia chance, primo tempo, handicap, risultato esatto, gol, entrambe segnano, gol per tempo, primo e
  ultimo gol, porta inviolata, corner, primo corner, cartellini, primo cartellino, espulsione, rigore, tiri, tiri in porta,
  possesso) con quote da una calibrazione Monte Carlo del motore; singole e multiple fino a 10 partite; quota ricontrollata
  alla conferma ("Quota cambiata").
- Social: scommesse dei giocatori (solo pubbliche, nessun dato privato), "Copia scommessa" che riempie la schedina senza
  giocare, codici BET-XXXXX, reazioni, più giocate, statistiche, classifiche per bravura (mai per saldo) con periodi,
  privacy "Mostra pubblicamente le mie scommesse". Aggiornamento leggero (6-20 s, solo le novità, solo a schermata aperta).
- Negozio con 30 oggetti in 7 categorie e rarità, inventario, personaggio (numero e nome di maglia), anteprime disegnate;
  in partita il tuo attaccante ha il tuo aspetto, e online gli altri lo leggono dal server.
- Ricompense: monete di benvenuto, bonus giornaliero con serie (doppio nel fine settimana), premio spettatore, 7 obiettivi,
  premi di stagione.
- Menu: saldo, Partite, Scommesse, Negozio, Personaggio, Inventario, Profilo; "Guarda partita" apre le partite del server
  (la partita libera tra IA resta nella stessa schermata). Impostazioni → Online → Server dell'economia.
- App desktop: la politica di sicurezza permette HTTPS verso il server dell'economia. Release: variabile CAMPO_API_URL.
- Test: mercati (21), API contro il server vero in locale (100: sicurezza, 20 test social, saldi persistenti anche dopo il
  riavvio del server, liquidazione), gioco nel browser con due giocatori (45), app desktop Electron con il server (6).

## 0.5.0 — 05/10/2026 (arbitro vero, fisica più credibile, grafica)
- Arbitro (nuovo src/08_referee.js). Prima il fallo era un numero casuale: probabilità di base più scivolata più "da dietro",
  senza guardare chi prende il pallone; inseguendo il portatore oltre metà dei contrasti diventava fallo. Ora
  analyzeChallenge ricostruisce la dinamica (linea dell'intervento, pallone raggiungibile o coperto dal corpo, chi lo tocca
  per primo, contatto e punto di contatto, direzione, velocità di impatto, contesto) e evaluateChallenge decide:
  contatto da solo mai fallo, pallone preso per primo regolare salvo forza eccessiva, gambe senza pallone fallo,
  imprudente giallo, grave fallo di gioco rosso, fallo tattico giallo, occasione da rete negata rosso (giallo in area).
- Vantaggio (con ritorno al fallo se non si concretizza entro 2.5 s), cartellini al fischio, doppio giallo, espulsione
  (l'espulso esce dal campo, la squadra gioca in dieci, portiere sostituito da un difensore), rigori solo per falli veri.
- Fuorigioco anche sulle ribattute dei tiri; parate e deviazioni non lo annullano.
- Registro centrale degli eventi (timeline): GOAL, FOUL, YELLOW_CARD, SECOND_YELLOW, RED_CARD, PENALTY, FREE_KICK, CORNER,
  OFFSIDE, THROW_IN, GOAL_KICK, ADVANTAGE, KICK_OFF, HALF_TIME, FULL_TIME, con tempo, giocatori, squadra, posizione, motivo,
  gravità e conseguenza.
- IA: contrasta solo quando può arrivare al pallone, si affianca se è alle spalle, va in pressione chi è tra il portatore e
  la porta; ogni tanto sbaglia valutazione (più spesso i difensori aggressivi) e in situazioni pericolose prova la
  scivolata di recupero.
- Fisica: resistenza dell'aria quadratica, effetto Magnus laterale e verticale, rimbalzo dipendente dall'impatto, volo dei
  calci calcolato con la fisica vera; tiro rasoterra, normale, potente, a giro (pressing + tiro); passaggio teso
  (pressing + passaggio), filtrante nello spazio davanti alla corsa, filtrante alto (pressing + filtrante); primo controllo
  lungo; conduzione più larga in sprint; accelerazione progressiva e frenata più rapida; urti tra giocatori con massa;
  pallone che rimbalza sul corpo di chi non lo può giocare. Parate ritarate sulle velocità d'arrivo (gol medi invariati).
- Grafica: trama dell'erba nello shader del campo, ombre morbide di contatto per giocatori e pallone, rete che si gonfia al
  gol, caduta dopo un fallo, scia dei tiri potenti, erba e polvere sui contrasti, vignettatura, luce un po' più contrastata.
  Scritte dell'arbitro in una striscia sotto il tabellone (fallo, giallo, rosso, vantaggio, fuorigioco, rigore), espulsioni e
  vantaggio nel tabellone, cartellini nel riepilogo finale.
- Rete: istantanea con 14 valori per calciatore (cartellini, espulsione, caduta), sempre tutti i 22; eventi dell'arbitro
  inoltrati e ripuliti; il registro degli eventi del client è quello dell'host. Versione 0.5.0: tutti la stessa.
- Test: nuovo referee_test (54: i 10 casi dell'arbitro con 100-200 prove ciascuno, fuorigioco, eventi, fisica), net_test 83
  (+5, TEST 10 in multiplayer).

## 0.4.2 — 05/10/2026 (rete locale: un solo "Crea partita", ricerca più robusta, diagnostica)
- Causa del "stesso codice ma non trova la partita": il pulsante principale "Crea partita" creava la stanza sul server delle
  impostazioni, che per difetto era ws://localhost:8787, cioè il computer di CHI lo usa. L'host creava la partita sul proprio
  computer, l'amico la cercava sul suo: stesso codice, due elenchi di stanze diversi. In più il server autonomo ascolta solo su
  127.0.0.1 e i codici senza L non venivano mai cercati in rete. Ora nell'app desktop "Crea partita" ospita sempre sul computer
  di chi crea (server integrato su tutte le schede di rete, codice con L) e il server online è facoltativo (vuoto per difetto;
  il vecchio valore localhost viene tolto). Con un server impostato compare "Crea sul server online".
- Ricerca: scansione unicast anche per sottoreti /22 e /23 (Wi-Fi mesh), con l'interfaccia della rotta predefinita per prima.
  Ogni gruppo della scansione usa un proprio socket: i datagrammi verso indirizzi vuoti aspettano l'ARP occupando il buffer di
  invio, e con un socket solo oltre circa 250 indirizzi l'invio verso l'host restava fermo (riprodotto in una /22).
- Collegamento: dopo 4 ping senza risposta (circa 8 s) il socket è considerato perso e parte il rientro automatico (prima un
  host spento o un Wi-Fi caduto potevano lasciare il client bloccato per minuti). Errori con codice (TIMEOUT, UNREACHABLE,
  NO_REPLY...) e messaggi precisi: codice non valido, partita non trovata, trovata ma host irraggiungibile, server non
  disponibile, connessione scaduta, host disconnesso, partita già iniziata (si entra come spettatore).
- Diagnostica di rete (Ctrl+Maiusc+D o Impostazioni, Online): ruolo, IP locali, server, porte, codice, stato, ping, ultimo
  errore, eventi con orario; sull'host anche le richieste di ricerca ricevute. Nuovo comando IPC lan:status.
- Installatore Windows: regola del firewall per il gioco limitata alla sottorete locale (risorse/installer.nsh). Mac:
  NSLocalNetworkUsageDescription per il permesso Rete locale.
- Relay: i tentativi di codice falliti vecchi vengono dimenticati (la tabella cresceva senza limite).
- Test: net_test 78 (+5: errore UNREACHABLE, stato dell'host, scansione /22, collegamento muto).

## 0.4.1 — 05/10/2026 (rete locale: ricerca più robusta e diagnosi)
- Caso reale: Windows (host) e Mac (client) sull'hotspot di un iPhone, "Impossibile collegarsi al server". L'hotspot può non
  inoltrare i broadcast UDP e macOS può bloccare la rete locale all'app (permesso "Rete locale"); prima ogni errore di invio era
  nascosto dietro un messaggio generico.
- La ricerca scrive anche, in unicast, a tutti gli indirizzi delle sottoreti piccole (da /24 in su, al massimo 1024 destinatari,
  a gruppi per non sparare tutto insieme), oltre ai broadcast. Il tempo massimo sale a 2 secondi; se l'host risponde si entra subito.
- Campo facoltativo "Indirizzo dell'host (solo se la ricerca non funziona)" in Unisciti (solo desktop): accetta IP, IP:porta o
  ws://IP:porta. Viene ricordato dopo un ingresso riuscito e usato come destinatario in più; se la ricerca non risponde si prova
  il collegamento diretto a quell'indirizzo.
- Messaggi precisi al posto di quello generico: nessuna rete, invio bloccato (su Mac: istruzioni per il permesso Rete locale),
  nessuna risposta, host trovato ma connessione rifiutata / scaduta (firewall dell'host) / non raggiungibile; sempre con il codice errore.
- findGame ora restituisce { url } oppure { url: null, why, detail }. Nuovi: checkHost (prova TCP) e comando IPC lan:check.
- Nuovo strumento `npm run prova-lan -- IP-host[:porta] CODICE` (scripts/prova-lan.js): controlla passo per passo interfacce, invii UDP,
  risposta alla ricerca, TCP, WebSocket e ingresso, e indica il passo che fallisce.
- Versione 0.4.1: tutti i giocatori devono avere la stessa versione.
- Test: net_test +11 (scansione unicast, why no-reply, analisi dell'indirizzo, checkHost).

## 0.4.0 — 05/10/2026 (partita in rete locale)
- Nuovo pulsante "Ospita in rete locale" (solo app desktop): avvia un piccolo server sul computer di chi ospita e apre la
  lobby con il codice. Gli amici scrivono SOLO il codice in "Unisciti": il gioco cerca l'host nella rete con un breve
  messaggio UDP (porta 8788) e si collega da solo, senza digitare indirizzi IP. I codici della rete locale iniziano sempre con L
  e solo questi vengono cercati in rete (gli altri vanno subito al server online); il codice non viaggia in chiaro (nonce + HMAC,
  limite di 10 richieste al secondo per indirizzo). Se non lo trova, ripiega sul server impostato.
- Server integrato più rigido: solo il computer che ospita può creare la partita, massimo 32 collegamenti, socket senza
  stanza chiusi dopo 10 secondi. Il codice ricevuto dal server viene controllato prima dell'uso.
- Nella lobby dell'host compare l'indirizzo di rete (es. 192.168.1.23:8787) come ripiego. Windows può chiedere il permesso
  del firewall al primo avvio: va consentito. Il server si ferma quando la partita finisce o si chiude il gioco.
- L'indirizzo dell'host è ben visibile: riquadro nella lobby con IP:porta in grande (quello realmente usato per la rete per primo,
  gli altri adattatori sotto), pulsante "Copia" e avviso "Server avviato su IP:porta" all'avvio.
- Nuovi file: desktop/lan.js (server integrato e ricerca), desktop/preload.js (ponte isolato, solo 3 comandi).
  La libreria ws passa tra le dipendenze (serve dentro l'app pacchettizzata).
- Versione 0.4.0: tutti i giocatori devono avere la stessa versione.
- Test: net_test 43 (+11, rete locale: ricerca dal codice, codice sbagliato, datagrammi malformati, risposte false, riavvio porte).

## 0.3.2 — 02/10/2026 (più gol, più fluido)
- Più gol nelle partite: media nelle partite IA contro IA da 0.94 a 3.3 gol (tempi da 3 minuti, 30 partite),
  tiri da 9.5 a 13 a partita. Cause trovate: l'IA tirava spesso sopra la soglia di potenza che manda la palla
  alta (3.6 tiri fuori a partita), parate troppo sicure (circa 80%), pochi tiri dalla media distanza.
  Interventi: potenza dei tiri IA sotto la soglia, probabilità di parata più bassa sui tiri forti, tiri un po'
  più frequenti tra 16 e 30 metri. Le parate più facili valgono anche contro i tiri dei giocatori umani.
- Movimento fluido a ogni frequenza dello schermo: la grafica disegna tra gli ultimi due passi della simulazione
  (interpolazione). Prima a 144 Hz il 60% dei fotogrammi mostrava i calciatori fermi (scatti), ora nessuno.
  Vale per partita offline, host online e partita del menu (il client online era già interpolato).
- Telecamera con inseguimento esponenziale: stessa morbidezza a qualunque fps.
- Meno lavoro per la scheda grafica: corpo, testa e capelli dei calciatori in un solo pezzo colorato, stinco e scarpa
  insieme, un solo materiale per tutti; braccia senza ombra. Disegni per fotogramma da 304 a 208, oggetti che
  proiettano ombra da circa 240 a 110, geometrie da 705 a 246. Aspetto invariato.
- Memoria: i calciatori delle partite precedenti venivano solo tolti dalla scena e mai liberati (la memoria video
  cresceva a ogni partita); i fotogrammi del replay vengono riusati invece di crearne 60 nuovi al secondo.
- Interfaccia: il tabellone e la scheda del calciatore scrivono nella pagina solo quando cambia qualcosa;
  minimappa ridisegnata 30 volte al secondo.
- Risoluzione dinamica più stabile: cambia solo dopo misure costanti e mai più di una volta ogni 4 secondi
  (ogni cambio produceva un piccolo scatto e prima poteva oscillare di continuo).
- Test: controls_browser_test 27 (+1, fluidità a 144 Hz).

## 0.3.1 — 02/10/2026 (controller, controlli e correzioni di gioco)
- Controller (Gamepad API, mappatura standard): levetta analogica (poco inclinata = camminata), croce, grilletti,
  zona morta regolabile, nomi dei pulsanti Xbox o PlayStation, vibrazione (tiri, contrasti, pali, gol), avvisi di
  collegamento/scollegamento, pausa automatica offline se il controller si scollega. Tastiera, mouse e controller
  insieme senza conflitti: i suggerimenti a schermo seguono il dispositivo usato per ultimo.
- Rimappatura: ogni azione ha due tasti e un pulsante del controller; il tasto alternativo si toglie con Backspace;
  avviso quando un tasto viene tolto da un'altra azione; ripristino separato per tastiera e controller.
  Le impostazioni vecchie vengono aggiornate senza perdere i tasti scelti.
- Nuova schermata Comandi (menu, pausa, F1/H) generata dai tasti assegnati.
- Menu navigabili con frecce e controller (A conferma, B/Esc indietro, LB/RB schede delle impostazioni).
- Nuovi comandi: Pressing tenuto (E / RB), cambio giocatore con la levetta destra, il cambio va a chi riceve il
  passaggio, aiuto alla ricezione (disattivabile), tuffo del portiere scelto dall'umano sui rigori contro,
  rinvio automatico del portiere umano dopo 6 s.
- Controlli più reattivi: tasti premuti tra due passi di simulazione non vanno più persi (schermi a 120-144 Hz),
  tocco rapidissimo del tiro = tiro debole, accelerazione dei calciatori umani più pronta, comandi relativi alla
  telecamera "Dietro al giocatore" (su = verso la porta avversaria).
- Gioco: passaggio senza direzione al compagno più libero (prima al calcio d'inizio la palla andava agli avversari);
  tiro spingendo verso la porta = angolo lontano dal portiere; contrasto premuto da lontano senza penalità;
  cross dalla bandierina senza direzione verso un compagno in area.
- Correzioni: i gol dopo una parata non riuscita erano contati come autogol del portiere (tutti gli "autogol" delle
  partite IA erano questo); l'host online bloccava la partita aprendo impostazioni o comandi; clic destro apriva il
  menu del browser in partita; impostazioni salvate rovinate potevano lasciare i tasti vuoti.
- Interfaccia: riquadri dei comandi diversi in attacco e in difesa, suggerimenti per rigori, portiere e piazzati,
  conferma per Ricomincia ed Esci, pulsante "Cambia squadre" a fine partita, ultima partita ricordata.
- Test: rules_test 31 (+13), net_test 32 (+3), nuovo controls_browser_test.py 26 (controller simulato),
  electron_smoke 16 (+1).

## 0.3.0 — 01/10/2026 (online, controlli, grafica, interfaccia)
- Online con host autorevole: server lobby/relay (`server/relay.js`, dipendenza `ws` 8.22.0), codice partita di 6 caratteri
  (senza 0/O/1/I), lobby con squadre/spettatori, ping e stato di connessione, avvio solo dall'host, comandi dei client
  validati dall'host, istantanee binarie a 30 Hz interpolate (ritardo 0.1 s), eventi (suoni, gol, particelle) sincronizzati.
- Disconnessioni: client caduto -> l'IA prende il suo calciatore, rientro automatico nello stesso posto entro 30 s;
  host caduto -> i client aspettano 20 s, poi la stanza si chiude con un messaggio; host che perde il server -> continua offline.
- `Match` supporta più giocatori umani (fino a 4 per squadra), API compatibile con prima (humanTeam/controlled).
- Controlli: tasti rimappabili (due per azione, salvati), WASD e frecce, mouse (clic sinistro passaggio, destro tiro),
  niente ripetizioni automatiche, tasti rilasciati quando la finestra perde il focus, pausa automatica offline,
  i tasti di gioco non fanno scorrere la pagina, riquadri dei comandi che si illuminano.
- Grafica: preset Bassa/Media/Alta/Ultra (Ultra = risoluzione nativa fino al 4K), scala di risoluzione, risoluzione dinamica,
  limite fps, rapporto pixel aggiornato quando cambia lo schermo, texture del campo fino a 4096 px con filtro anisotropico,
  ombre fino a 4096, tone mapping ACES, particelle (erba, polvere, coriandoli), tremolio della telecamera al gol,
  indicatori e nomi per ogni giocatore umano, numeri e pallone più nitidi, minimappa nitida su HiDPI.
- Interfaccia: schermata di caricamento, menu rinnovato (Nuova partita, Gioca online, Impostazioni), schermate online e lobby
  (codice su tabellone a palette, copia), impostazioni a schede (grafica, audio con tre volumi, controlli, server), schermo intero,
  avvisi di errore e di connessione, pausa e fine partita in versione online.
- Correzioni trovate nei test: la ripresa dalla pausa ripausava subito il gioco; il server crashava se la porta era occupata.

## 0.2.2 — 01/10/2026 (compatibilità Node.js 26)
- Compatibilità reale con Node.js 26.9.0 / npm 11.19.1: causa individuata in yauzl 2.10 (dipendenza di extract-zip,
  usato dall'installatore di Electron 33), che su Node 26 si ferma dopo il primo file dello zip.
  Aggiunto `"overrides": { "yauzl": "3.4.0" }`. Unica modifica al lockfile: yauzl 2.10.0 -> 3.4.0 (fd-slicer non più necessario).
- `engines` portato a `>=22.12.0 <27`, `.nvmrc` a 26, controlla-electron.js accetta Node 22-26.
- `allowScripts` per il postinstall di electron@33.4.11 (avviso di npm 11).
- Corretto `npm run dist:*` in locale: tolta la configurazione publish (richiedeva un repository Git) e passata solo
  nel workflow GitHub; aggiunto `homepage` richiesto dal pacchetto .deb.
- Workflow GitHub Actions su Node 26.

## 0.2.1 — 01/10/2026 (correzione installazione)
- Risolto "Electron failed to install correctly" su `npm start`: con Node.js 26 l'installatore di Electron 33
  (extract-zip) si fermava a metà senza errori, lasciando dist/ incompleta e senza path.txt. Riprodotto con Node 26.9.0.
- Progetto configurato per Node.js 24 LTS (testato anche 22): `engines` in package.json, `.npmrc` con engine-strict, `.nvmrc`.
- Nuovo scripts/controlla-electron.js (postinstall, start, dist): verifica Node ed Electron e ripara da solo un'installazione incompleta.
- Versioni delle dipendenze fissate a quelle già nel package-lock (nessun aggiornamento).
- Workflow GitHub Actions su Node 24.

## 0.2.0 — 01/10/2026 (app desktop)
- App desktop con Electron per Windows (installer + portable), Mac (dmg/zip Intel e Apple Silicon) e Linux (AppImage/deb).
- Versione unica in package.json, mostrata nel menu e nei nomi dei file compilati.
- build.js con tre destinazioni: web, test, desktop. La versione desktop funziona offline (three.js e font Saira inclusi).
- Pulsante "Esci" nel menu dell'app desktop; F11 schermo intero; regole di sicurezza (Content-Security-Policy).
- Icona dell'app originale.
- Workflow GitHub Actions che compila le tre piattaforme quando si pubblica un tag v*.
- Test di fumo in Electron (tests/electron_smoke.js); verificata la pacchettizzazione Linux (AppImage avviata correttamente).
- LEGGIMI.md con le istruzioni di compilazione.

## 0.1.0 — 29/09/2026 (M1, nucleo giocabile)
- Aggiunti moduli src 01-12 e shell.html: configurazione, database originale (8 squadre, giocatori generati con attributi completi), fisica palla, giocatori, tattiche, azioni, IA, regole della partita, rendering Three.js, audio, input, gestione schermate.
- Aggiunti test Node: simulazione di partite complete (6 semi) e 18 test di regole/comandi, tutti superati.
- Bilanciamento IA dopo i primi test (pressing, contrasti, decisioni di tiro e passaggio, tempi di reazione).
- Correzioni: palla che rallenta a gioco fermo, rimessa con palla dentro il campo, portiere sul rigore, cambio automatico se l'umano controlla il portiere.
- Aggiunto build.js (versione pubblicata e versione di test locale) e test browser con screenshot.
- Corretta la telecamera del menu che finiva dietro le tribune; telecamera televisiva più vicina.
- Aggiunta qualità grafica adattiva.
