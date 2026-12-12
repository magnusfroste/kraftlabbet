# Kraftlabbet

Klurig fysikutmaning i mekanik för dig som vill mer: krafter och Newtons lagar, hävstång, tryck, friktion, bromssträcka och energi – förutsäg, testa.

![Kraftlabbet](https://www.skolappar.org/images/1ae749ef554c4d4873b7c5b42a3254b6.png)

**Spela:** https://kraftlabbet.skolappar.org · **På Skolappar:** [skolappar.org/app/kraftlabbet](https://www.skolappar.org/app/kraftlabbet) · öppen källkod (MIT)

## Om appen

Kraftlabbet är en fysikutmaning för elever i åk 7–9 som tycker att vanliga uppgifter är för lätta och vill ha något svårare. Varje station börjar med en levande modell: en låda som knuffas med krafter, en gungbräda med vikter, en person i snö och en dykare, en låda som dras med dynamometer, bromssträckan för en bil och en vagn i en berg-och-dalbana med staplar för lägesenergi, rörelseenergi och värme. Eleven förutsäger först och testar sedan i modellen. Därefter klättrar uppgifterna från åk 7–8 via åk 9 till Kluring med gymnasiesmak. Det handlar om resulterande kraft, Newtons lagar (F = m · a), vridmoment och hävstångslagen, tryck (p = F/A), friktion, bromssträcka och trafiksäkerhet, arbete, effekt och energins omvandling. Ledtrådar kommer i tre steg, varje svar förklaras och varje fel svar får en förklaring av just det misstaget. Det finns inga klockor, inget konto och ingen reklam.

## Läroplanen

Kraftlabbet följer Lgr22 och tränar det här centrala innehållet:

- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Några instrument för att mäta fysikaliska storheter, till exempel kraft och ström. Användning av mätvärden i enkla beräkningar, till exempel beräkningar av densitet och hastighet. (FY.7-9.1.10)
- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Partikelmodell av materiens egenskaper samt fasövergångar, tryck, volym, densitet och temperatur. (FY.7-9.1.2)
- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Energins flöde och oförstörbarhet samt olika energislags kvalitet. Olika typer av energikällor samt deras för- och nackdelar för samhället och miljön. (FY.7-9.1.4)
- **Fysik, åk 7–9 – Fysiken i naturen och samhället:** Krafter, rörelser och rörelseförändringar samt hur kunskaper om detta kan användas, till exempel i frågor om trafiksäkerhet. (FY.7-9.1.9)

## Om Skolappar

Kraftlabbet är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Kraftlabbet körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

## Stationer

1. **Kraftpilar** (`kraft.js`) – en låda på hjul med massa och två krafter som reglage; tryck Släpp och se farten
   ändras. Resulterande kraft, Newtons första lag (konstant fart ⇔ resulterande kraft 0), F = m · a, kraft och motkraft,
   och som Kluring hissen (vajern = m(g + a)), friktion ur konstant fart och kastad boll.
2. **Hävstången** (`havst.js`) – en gungbräda där man drar ut vikter (eller trycker vikt och plats). Vridmoment = kraft ·
   arm. **Utmaningen med flera vägar:** balansera med valfria vikter (eller exakt tre); appen godkänner varje lösning som
   väger jämnt och visar andra sätt. Även spett, planka över en bock (tyngdpunkt) och skottkärra.
3. **Tryck** (`tryck.js`) – en person i snö med kängor, snöskor, skidor eller klackar, och en dykare med en ballong som
   krymper. p = F/A, cm² → m², Pa → kPa, klack mot elefant, hydraulisk domkraft och vattentryck (≈ 10 kPa per meter).
4. **Friktion** (`frik.js`) – en låda som dras med en dynamometer på is, trä eller gummi: vilofriktion upp till ett
   största värde, glidfriktion F = μ · N, kontaktytan spelar (nästan) ingen roll. Bromssträcka med reaktionssträcka:
   dubbla farten ger fyra gånger bromssträckan, halt väglag.
5. **Energibacken** (`energi.js`) – en vagn i en dal med staplar för lägesenergi, rörelseenergi och värme, med och utan
   friktion. Arbete W = F · s, mgh, mv²/2, v = √(2gh), rampen (samma arbete, mindre kraft), effekt och värmeförluster.
6. **Blandat prov** (`quiz.js`) – 8 frågor ur en bank på 27; varje fel svar förklarar just den tankefällan.

## Upplägg

- Varje station börjar med en levande modell och **tre förutsägelsekort**: eleven gissar först, modellen visar sedan
  vad som händer, med en förklaring. Därefter ett genomgånget exempel och en omgång på 6 uppgifter.
- Uppgifterna slumpas och blandar sifferknappsats, reglage, dra-och-släpp och val.
- Nivåstege: Nivå 1 (åk 7–8) → Nivå 2 (åk 9) → **Kluring** (gymnasiesmak). Två rätt i rad på första försöket ger nivå upp,
  en uppgift som missas två gånger ger nivå ner och kommer tillbaka senare i omgången.
- Ledtrådar i tre steg (knuff → metod → ett steg på vägen), aldrig svaret direkt. Rätt på första försöket ger en stjärna,
  utan ledtråd en till. En station är **klar** efter fyra rätt i rad på första försöket. Inga klockor.
- Efter varje svar: varför. Vid fel: en förklaring av det typiska misstaget (lade ihop motriktade krafter, glömde g,
  cm² som m², farten i stället för farten i kvadrat …).
- Varje resultat slutar med ”Det här kan du nu” kopplat till Lgr22.
- Appen räknar med g ≈ 10 N/kg; friktionstalen i modellen är ungefärliga, reaktionstiden 1 s.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
