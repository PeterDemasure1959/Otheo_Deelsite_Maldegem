# Otheo · Parochie Maldegem

De actielijst bevat acht taken en twee weetjes. Vink een taak aan om ze te bewaren. Via **Details** wijzig je verantwoordelijke, streefdatum en opmerkingen. Kies daar **Bewaren**. Bij afvinken verschijnt de Belgische datum van afwerking. Heropenen verwijdert die datum. De filter geldt ook bij afdrukken.

## 1. Lokaal testen op Ubuntu

Pak het archief eerst uit in een tijdelijke map. Bewaar een kopie van je bestaande index.html buiten je repository. Kopieer de zes bestanden naar de hoofdmap van het project. Behoud de bestaande .git-map.

```bash
cd ~/Documents/GithubProjects/Otheo_Deelsite_Maldegem
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [de lijst](http://127.0.0.1:8000/) en druk na de test in de terminal op Ctrl+C. Dubbelklikken op index.html werkt niet omdat het project de gegevens via HTTP ophaalt. Er is geen installatie van npm of een bouwstap nodig.

Met lege instellingen werkt de test op localhost of 127.0.0.1. Gebruik steeds hetzelfde adres, poortnummer en browserprofiel. De oude vinkjes van een rechtstreeks geopend bestand en de lokale testgegevens worden niet automatisch overgebracht naar de gedeelde databank. Noteer bestaande vinkjes en neem die één keer over na aanmelding.

## 2. Gedeelde lijst activeren

1. Maak voor deze lijst een eigen project op [Supabase](https://supabase.com/dashboard). Bewaar het databasewachtwoord buiten de repository. Laat de Data API voor het schema public ingeschakeld.
2. Open **SQL Editor**, plak de volledige inhoud van database.sql en voer die uit. Opnieuw uitvoeren behoudt de gegevens.
3. Schakel vrije registratie uit in de instellingen van Authentication. Maak onder **Authentication → Users** voor elke beheerder een eigen bevestigd account met e-mailadres en wachtwoord. Deel wachtwoorden uitsluitend privé.
4. Kopieer de UUID van elke gebruiker. Voer per persoon de volgende opdracht uit in de SQL Editor met de echte UUID tussen de aanhalingstekens.

```sql
insert into otheo.leden (uid) values ('VERVANG_DOOR_UUID') on conflict do nothing;
```

Om toegang in te trekken, voer je voor die persoon onderstaande opdracht uit.

```sql
delete from otheo.leden where uid = 'VERVANG_DOOR_UUID';
```

5. Vul in actiepunten.json bovenaan de project-URL zonder afsluitende slash en de **publishable key** in. Gebruik de waarden uit het projectoverzicht en de API Keys. Het onderstaande fragment toont enkel het eerste onderdeel van het bestaande JSON-bestand.

```json
"supabase": {
  "url": "https://PROJECTREFERENTIE.supabase.co",
  "publishableKey": "sb_publishable_VERVANGEN"
}
```

Gebruik hier nooit een secret key, service_role-sleutel of wachtwoord. Publiceer ook geen lijst van gebruikers of persoonsgegevens in het JSON-bestand. De rubrieken, taakteksten en weetjes zijn zichtbaar in de broncode van de website. Alleen de voortgang en ingevulde details zitten in de afgeschermde databank.

6. Herlaad lokaal. Met ingevulde gegevens werk je meteen in de echte databank. Test in twee aparte browserprofielen met twee accounts. Vink een taak aan en kies in de tweede sessie **Vernieuwen**. Controleer ook een derde account zonder lidmaatschap. Dat mag geen gegevens krijgen.

De lijst vernieuwt om de 15 seconden in een actieve tab, behalve tijdens het invullen van details. Bij gelijktijdige wijzigingen van dezelfde taak blijft de eerste wijziging behouden en krijgt de tweede gebruiker een melding. Bij verbindingsproblemen controleer je de stand via Vernieuwen. De browser houdt de aanmelding alleen in het geheugen. Meld je opnieuw aan na het herladen of na het verlopen van de sessie.

## 3. GitHub Pages

Controleer vanuit de projectmap met `git status` en `git remote -v` of de juiste repository is gekoppeld. Voor een nieuw project zonder Git-historiek en een lege GitHub-repository kun je eenmalig dit uitvoeren.

```bash
git init -b main
git remote add origin https://github.com/peterdemasure1959/Otheo_Deelsite_Maldegem.git
```

Controleer de wijzigingen en publiceer op de branch main.

```bash
git add index.html style.css script.js actiepunten.json database.sql README.md
git diff --cached --stat
git commit -m "Otheo-actielijst met gedeelde opslag en toegangsbeheer"
git push -u origin main
```

Kies bij **Settings → Pages** de branch main en de hoofdmap /(root) als bron. Het verwachte adres is [Otheo Deelsite Maldegem](https://peterdemasure1959.github.io/Otheo_Deelsite_Maldegem/). Zonder databankinstellingen blijft afvinken online geblokkeerd om verwarring over lokaal opgeslagen gegevens te voorkomen.

## Onderhoud

| Bestand | Doel |
|---|---|
| index.html | Paginastructuur, aanmelding en formulier |
| style.css | Kleuren, uitlijning, mobiele weergave en afdrukken |
| script.js | Interactie, filter, opslag, toegangscontrole via de databank en synchronisatie |
| actiepunten.json | Rubrieken, teksten, vaste taak-ID’s en openbare verbindingsgegevens |
| database.sql | Ledentabel, taakstatus en de beveiligde databasefunctie |
| README.md | Installatie en beheer |

Kopieer een taak in actiepunten.json om een taak toe te voegen. Geef ze een unieke id die met een kleine letter begint en maximaal 64 kleine letters, cijfers, koppeltekens of underscores bevat. Behoud bestaande ID’s als je de volgorde of tekst wijzigt. Hergebruik geen oude ID’s. Items zonder id verschijnen als weetje. De teller past zich automatisch aan. Tekst tussen dubbele sterretjes wordt vet, tekst tussen enkele sterretjes cursief.

[Supabase API-sleutels](https://supabase.com/docs/guides/getting-started/api-keys) · [Databasefuncties](https://supabase.com/docs/guides/database/functions) · [Aanmelding](https://supabase.com/docs/guides/auth/passwords)
