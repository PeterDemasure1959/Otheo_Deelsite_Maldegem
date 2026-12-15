# Otheo · Parochie Maldegem

## Dagelijks gebruik

Klik onder Footer, Media, Pagina’s via Secondary of Time gap op **+ Actiepunt toevoegen**. Geef een titel en eventueel een omschrijving en kies **Bewaren**. Voor een bestaande taak kies je **Details en wijzigen**. Daar kun je ook een verantwoordelijke, streefdatum en opmerkingen invullen. Een vinkje wordt onmiddellijk bewaard. De datum van afwerking volgt automatisch. Verwijderen vraagt bevestiging en verbergt het record in de databank.

Alle leden mogen alle taken wijzigen. Wijzigingen verschijnen bij andere gebruikers binnen ongeveer 15 seconden in een actieve tab, of via **Vernieuwen**. Tijdens het invullen pauzeert de automatische vernieuwing. Bij conflicten blijft de eerste wijziging behouden. De rubriek Weetjes en de rubrieknamen blijven in actiepunten.json.

## Eenmalige update voor Maldegem

1. Voer het afzonderlijke persoonlijke script Start_Maldegem.sql in de Supabase SQL Editor uit. Bewaar dit bestand buiten Git. Het bevat de volledige installatie en de drie gebruikers-ID’s. De verwachte eerste uitkomst is 3 leden en 8 actiepunten. De vorige databasefunctie wordt ontoegankelijk voor de oude client. Bestaande voortgang blijft behouden.
2. Druk eventuele lokale gegevens op localhost:8001 af voordat je overschakelt. Die gegevens zijn alleen in die browser opgeslagen. Neem ze één keer over na aanmelding.
3. Pak het archief in een tijdelijke map uit. Kopieer de zes projectbestanden naar de bestaande projectmap. Behoud de map .git. Vul bovenaan actiepunten.json de project-URL uit het Supabase-dashboard in zonder slash op het einde en de publieke sleutel uit API Keys (begint met sb_publishable_). Plaats nooit een databasewachtwoord of geheime sleutel in Git. Zet vrije registratie uit in Authentication → Sign In / Providers.
4. Test via onderstaande opdracht in de projectmap. Open http://localhost:8001/ in de browser. Als de server nog draait volstaat herladen met Ctrl+Shift+R. Bij ingevulde instellingen werkt ook de lokale pagina op de centrale databank. Met lege instellingen blijven lokale tests in de browser en is de publieke pagina geblokkeerd.

```bash
python3 -m http.server 8001 --bind 127.0.0.1
```

5. Meld aan met je eigen gebruikersaccount. Test toevoegen, wijzigen en afvinken. Controleer in een tweede browserprofiel of de wijziging zichtbaar is. Na herladen moet je je opnieuw aanmelden.
6. Publiceer vanuit de bestaande projectmap.

```bash
git add index.html script.js style.css actiepunten.json README.md database.sql
git diff --cached --stat
git commit -m "Taken rechtstreeks beheren in de gedeelde lijst"
git push
```

## Techniek

De gedeelde taken staan in otheo.stand. De functie public.ot_taken controleert het lidmaatschap in otheo.leden. De openbare database.sql bevat dezelfde structuur zonder de persoonlijke ledenlijst. Gebruik dat bestand alleen voor installatie of onderhoud. De acht taken in actiepunten.json dienen als lokale testgegevens. Nieuwe gedeelde taken worden uitsluitend in Supabase bewaard. Bewerk in de gedeelde versie de taken via de website.

Het persoonlijke installatiescript opnieuw uitvoeren verleent de oorspronkelijke drie accounts opnieuw toegang. Gebruik het niet meer nadat je iemands toegang hebt ingetrokken.
