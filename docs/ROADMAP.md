# CAMPO APERTO — Roadmap

Gioco di calcio 3D originale. Stack: HTML5 + JavaScript + Three.js r128, pagina singola autocontenuta.

## M1 — Nucleo giocabile (partita rapida)
- Architettura modulare (config, dati, palla, giocatore, tattiche, IA, partita, input, render, UI, audio)
- Fisica palla (rotolamento, volo, rimbalzi, pali, traversa, rete)
- 11 contro 11, movimento con accelerazione, sprint, stamina
- Passaggio corto, lungo, filtrante, cross, tiro con carica, colpo di testa, contrasto
- Portieri (posizionamento, parate, uscite, rinvii)
- IA di squadra: blocco tattico, pressing, copertura, marcatura, smarcamenti, scelte del portatore
- Regole: calcio d'inizio, gol, rimesse laterali, corner, rinvii dal fondo, falli, punizioni, rigori, fuorigioco, intervallo, fine partita
- Stadio procedurale, telecamere, HUD, minimappa, replay del gol, menu, audio procedurale
- Test automatici della simulazione (Node) e del rendering (Chromium headless)

## M2 — Profondità del gameplay
- Tiri a giro e di prima intenzione, finte e dribbling a scatto, scivolate
- Sostituzioni e stanchezza reale, gestione tattica durante la partita
- Punizioni dirette con barriera, rigori controllati dal giocatore
- IA: sovrapposizioni, tagli, linee di passaggio migliori, difesa a zona più fine

## M3 — Squadre e giocatori
- Database persistente (salvataggi), editor giocatori (aspetto, statistiche, divise)
- Creazione squadra con logo procedurale e divise personalizzate

## M4 — Modalità
- Allenamento, Torneo, Campionato, Coppe

## M5 — Carriera
- Stagioni, calendario, classifica, mercato, contratti, crescita, infortuni, finanze, obiettivi

## M6 — Presentazione e rifinitura
- Animazioni migliori, telecamere aggiuntive, commento testuale, audio più ricco, ottimizzazione, mobile/gamepad

## Piano versioni
- 0.1.x — M1 nucleo giocabile (browser)
- 0.2.x — app desktop Windows/Mac/Linux
- 0.3.0 — online con host autorevole, controlli rimappabili, grafica adattiva fino al 4K, nuova interfaccia
- 0.3.1 — controller (gamepad), schermata Comandi, menu navigabili, pressing assistito, correzione autogol
- 0.3.2 — più gol nelle partite IA, movimento interpolato e fluido, meno carico grafico
- 0.4.x – 0.9.x — arbitro, economia e scommesse, competizioni (torneo, campionato, coppe), amici e sfide tra amici
- 0.10.0 — lingue: italiano, inglese, tedesco, francese
- 0.11.0 — M2: sostituzioni, finte e dribbling, punizioni e rigori con il mirino
- 0.12.0 — M3 editor di squadre, M5 carriera da allenatore (stagioni, mercato, crescita), M6 telecronaca
- 0.12.1 — telecronaca a voce; release anche per Linux
- 0.13.0 — aggiornamenti automatici dall'app, cartelle in ordine, un file per lingua
- 0.14.0 — allenamento, meteo e ora del giorno, statistiche e azioni migliori, aspetto dei giocatori, avvio offline
- 0.15.0 – 0.20.0 — rigori, arbitro, carriera da giocatore, esultanze, trofei, replay, stagioni online, partita veloce
- 0.21.0 — versione di Natale (tema con stadio addobbato, Partita di Natale, trofei)
- 0.22.0 — Natale come in TV: rifinitura dell'immagine, telecamera, prato, neve, giocatori
- 0.23.0 — dopo il gol come in TV, telecamera di punizioni e allenamento, portiere
- 0.24.0 — nuova generazione: portiere vero, rete 3D dinamica, pallone premium, calciatori, campo e telecamera
- 0.24.1 — le novità della 0.24 anche in allenamento
- 0.24.2 — visuale dietro al giocatore che segue il pallone, cambio automatico del calciatore
- 0.24.3 — porta come quelle vere, con i sostegni dietro la rete
- 0.24.4 — portiere che si tuffa verso il pallone, tutorial senza palla che scappa, rete morbida
- 0.24.5 — allenamento e tutorial senza telecronaca
- 0.24.6 — Allenamento e Partita separati (configurazione per modalità), pali e traversa distinti
- 0.24.7 — portiere nell'uno contro uno (uscita e presa sui piedi)
- 0.24.8 — presentazione della partita, panchine con riserve e allenatori, tunnel
- 0.24.9 — stop del pallone, prestazioni, giro completo dei test
- 0.25.0 — rete della porta di nuova generazione (fili veri con ombra, contatto preciso, suono)
- 0.25.1 — rimbalzi sul legno con rotazione, tiro a foglia morta
- 0.25.2 — ombre nitide che seguono l'inquadratura, riflessi, ombre dei fari
- 0.25.3 — il legno vibra e la rete trema dopo pali e traverse
- 0.25.4 — inquadratura TV col teleobiettivo, fari, palloni da scegliere
- 0.25.5 — punizioni dell'allenamento più giuste, mirino preciso
- 0.25.6 — barriera da tre, punizione disegnata col mouse
- 0.25.7 — tolti i fasci di luce dei fari
- 0.25.8 — punizioni sistemate (anche in partita), tre livelli, pallone vero da vicino, anteprime dei palloni
- 0.25.9 — controller della PS5  ← attuale
- prossime — carriera: contratti, infortuni, obiettivi della società
- 1.0.0 — M6 rifinitura completa, prima versione completa
