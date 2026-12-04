# Kraftlabbet

Mekanik i fysik för åk 7–9 – en utmaning för elever som vill mer än att sätta in i formler. Ren HTML, CSS och
JavaScript utan byggsteg; `core.js` är Skolappars stationsmotor (oförändrad), `lib.js` har nivåstegen, ledtrådarna,
reglagen och förutsägelsekorten, och varje station ligger i en egen fil.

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

## Lgr22 (`curriculum.json`)
- **FY.7-9.1.9** Krafter, rörelser och rörelseförändringar samt hur kunskaper om detta kan användas, till exempel i frågor om trafiksäkerhet.
- **FY.7-9.1.2** Partikelmodell av materiens egenskaper samt fasövergångar, tryck, volym, densitet och temperatur.
- **FY.7-9.1.4** Energins flöde och oförstörbarhet samt olika energislags kvalitet. Olika typer av energikällor samt deras för- och nackdelar för samhället och miljön.
- **FY.7-9.1.10** Några instrument för att mäta fysikaliska storheter, till exempel kraft och ström. Användning av mätvärden i enkla beräkningar, till exempel beräkningar av densitet och hastighet.

Utan konto, utan reklam, inget lämnar enheten (stjärnor, nivåer och ljudval i `localStorage`). Ljud görs i webbläsaren
och appen fungerar utan ljud. Kodsnutten `kotten.js` rapporterar `round_start`, `level`, `hint`, `round_done` och `sound_off`.
