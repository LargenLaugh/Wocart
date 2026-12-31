import { doc, p, section, ul } from "../types";
import type { LegalTemplatePack, StoreLegalFacts } from "../types";

const seller = (f: StoreLegalFacts) => f.legalName ?? f.storeName;

const contactBlocks = (f: StoreLegalFacts) => [
  f.contactPhone ? p("Telefoon:", f.contactPhone) : null,
  f.contactEmail ? p("E-mail:", f.contactEmail) : null,
  f.address ? p("Adres:", f.address) : null,
];

const noContact = (f: StoreLegalFacts) =>
  !f.contactPhone && !f.contactEmail
    ? p("U kunt ons bereiken via de contactgegevens die in de winkel worden weergegeven.")
    : null;

export const nl: LegalTemplatePack = {
  terms: (f) =>
    doc(
      "Algemene voorwaarden",
      `Algemene voorwaarden voor aankopen bij ${f.storeName}: bestellen, betalen bij levering, verzending en annulering.`,
      section(
        "Wie wij zijn",
        p(
          `${f.storeName} is een webwinkel die in Algerije verkoopt met betaling onder rembours. Door deze site te gebruiken en een bestelling te plaatsen, gaat u akkoord met onderstaande voorwaarden.`,
        ),
        f.legalName ? p("Geregistreerde naam:", f.legalName) : null,
        f.rcNumber ? p("Handelsregister (RC):", f.rcNumber) : null,
        f.nif ? p("Fiscaal identificatienummer (NIF):", f.nif) : null,
        ...contactBlocks(f),
      ),
      section(
        "Producten en prijzen",
        p(
          "Prijzen staan in de valuta die bij elk bedrag wordt vermeld. De productprijs is exclusief bezorgkosten; deze worden berekend op basis van uw wilaya en bezorgmethode en getoond voordat u de bestelling verzendt.",
        ),
        p(
          "Wij doen ons best om nauwkeurige foto's en beschrijvingen te tonen. Afhankelijk van uw scherm kunnen lichte verschillen in kleur of uiterlijk optreden.",
        ),
        p(
          "Wij kunnen een prijs wijzigen of een product op elk moment uit het assortiment halen. De geldende prijs is de prijs die tijdens het bevestigingsgesprek met u is bevestigd.",
        ),
      ),
      section(
        "Een bestelling plaatsen en bevestigen",
        p(
          "Nadat u het formulier heeft verzonden, komt uw bestelling bij ons binnen als ‘in afwachting van bevestiging’. Een bestelling op de site is een koopaanbod en wordt pas na bevestiging een definitieve verkoop.",
        ),
        p(
          "Ons team belt u om het product, het aantal, het adres en de bezorgkosten te bevestigen voordat de bestelling wordt verzonden.",
        ),
        p(
          "Als wij u na meerdere pogingen niet kunnen bereiken, of als het product niet beschikbaar blijkt te zijn, kunnen wij de bestelling annuleren en u hiervan op de hoogte stellen.",
        ),
      ),
      section(
        "Betaling",
        p(
          "Betaling bij levering (onder rembours) is de enige geaccepteerde betaalmethode. Wij vragen nooit om een vooruitbetaling of bankgegevens op de site.",
        ),
        p(
          "U betaalt het volledige bedrag — productprijs plus bezorgkosten — contant aan de koerier wanneer u het pakket ontvangt.",
        ),
        p(
          "Als iemand u namens ons om een vooruitbetaling vraagt, reageer dan niet en informeer ons onmiddellijk.",
        ),
      ),
      section(
        "Levering",
        p(
          "Wij leveren aan de wilaya's die in het bestelformulier worden aangeboden. Meestal zijn er twee methoden beschikbaar: bezorging op uw adres of afhalen bij het kantoor van de vervoerder (stop desk).",
        ),
        p(
          `De levering duurt doorgaans ${f.deliveryMinDays} tot ${f.deliveryMaxDays} werkdagen na bevestiging. De details staan in het verzend- en leveringsbeleid.`,
        ),
      ),
      section(
        "Annulering",
        p(
          "U kunt uw bestelling op elk moment kosteloos annuleren voordat deze aan de vervoerder is overgedragen door contact met ons op te nemen.",
        ),
        p(
          "Bij de levering mag u het pakket controleren voordat u betaalt en het weigeren. In dat geval betaalt u niets. Retouren na ontvangst vallen onder het retour- en terugbetalingsbeleid.",
        ),
      ),
      section(
        "Uw verantwoordelijkheden",
        ul(
          "Geef een juiste en volledige naam, telefoonnummer en adres op.",
          "Blijf bereikbaar op het opgegeven nummer voor het bevestigingsgesprek en voor de koerier.",
          "Plaats geen valse of herhaalde bestellingen die u niet van plan bent in ontvangst te nemen.",
        ),
        p(
          "Onjuiste of onvolledige gegevens zijn de belangrijkste oorzaak van mislukte bezorgingen en wij zijn niet verantwoordelijk voor vertragingen die hierdoor worden veroorzaakt.",
        ),
      ),
      section(
        "Beperking van aansprakelijkheid",
        p(
          "Wij zijn verantwoordelijk dat het product overeenkomt met wat is getoond en aan u is bevestigd. Wij zijn niet verantwoordelijk voor vertragingen of tekortkomingen door omstandigheden buiten onze macht, zoals weersomstandigheden, wegafsluitingen of verstoringen bij de vervoerder.",
        ),
      ),
      section(
        "Persoonsgegevens",
        p(
          "Uw persoonsgegevens worden verwerkt zoals beschreven in het privacybeleid, in overeenstemming met wet 18-07 betreffende de bescherming van natuurlijke personen bij de verwerking van persoonsgegevens.",
        ),
      ),
      section(
        "Toepasselijk recht",
        p(
          "Op deze voorwaarden is Algerijns recht van toepassing, in het bijzonder wet 18-05 inzake elektronische handel en wet 09-03 inzake consumentenbescherming en fraudebestrijding. Eventuele geschillen worden eerst in der minne geschikt en bij gebreke daarvan voorgelegd aan de bevoegde Algerijnse rechtbanken.",
        ),
      ),
      section(
        "Wijzigingen in deze voorwaarden",
        p("Wij kunnen deze voorwaarden bijwerken. De versie op deze pagina is de geldende versie."),
      ),
      section("Contact opnemen", ...contactBlocks(f), noContact(f)),
    ),

  privacy: (f) =>
    doc(
      "Privacybeleid",
      `Hoe ${f.storeName} uw persoonsgegevens verzamelt, gebruikt en beschermt, en wat uw rechten zijn.`,
      section(
        "Wie verantwoordelijk is",
        p(
          `${seller(f)} is verantwoordelijk voor de verwerking van de persoonsgegevens die u verstrekt bij het bestellen bij ${f.storeName}. Dit beleid legt uit wat wij verzamelen, waarom en hoe wij dit beschermen.`,
        ),
        f.rcNumber ? p("Handelsregister (RC):", f.rcNumber) : null,
      ),
      section(
        "Wat wij verzamelen",
        ul(
          "Voor- en achternaam.",
          "Telefoonnummer.",
          "Wilaya en gemeente (commune), plus het straatadres voor thuisbezorging.",
          "Uw bestelgegevens en bestelgeschiedenis bij ons.",
          "Technische gegevens over uw bezoek (bezochte pagina's, apparaattype, browser-id, IP-adres), mede om de winkel veilig te houden en misbruik te voorkomen.",
        ),
        p("Wij verzamelen geen bankgegevens, omdat betaling contant bij levering plaatsvindt."),
      ),
      section(
        "Waarom wij uw gegevens gebruiken",
        ul(
          "Om uw bestelling voor te bereiden en te bezorgen.",
          "Om u te bellen ter bevestiging van de bestelling of voor een statusupdate.",
          "Om retouren, omruilingen en klantenservice na verkoop af te handelen.",
          "Om de winkel te verbeteren en de prestaties van onze advertenties te meten.",
          "Om te voldoen aan onze wettelijke en boekhoudkundige verplichtingen.",
        ),
      ),
      section(
        "Wie uw gegevens ziet",
        p("Wij verkopen of verhuren uw gegevens niet. Wij delen ze alleen voor zover nodig met:"),
        ul(
          "De vervoerder die uw pakket bezorgt — deze ontvangt uw naam, telefoonnummer en adres om te kunnen bezorgen.",
          "De sms- of WhatsApp-provider wanneer telefoonverificatie is ingeschakeld.",
          "Advertentiemeetplatformen, indien ingeschakeld, via identificaties die uw adres niet bevatten.",
          "De bevoegde autoriteiten wanneer de wet dat vereist.",
        ),
      ),
      section(
        "Cookies en metingen",
        p(
          "De site gebruikt cookies die nodig zijn voor de werking ervan (zoals het onthouden van uw winkelwagen) en kan meetinstrumenten gebruiken om inzicht te krijgen in de prestaties van onze pagina's en advertenties. U kunt cookies verwijderen of blokkeren via uw browserinstellingen, waarbij sommige functies mogelijk minder goed werken.",
        ),
        p(
          "Wanneer u via een advertentie of gevolgde link binnenkomt, bewaart een cookie van deze site gedurende 90 dagen welke advertentie of link u hier bracht en op welke pagina u aankwam, zodat wij weten welke advertenties tot bestellingen leiden. Deze bevat geen naam, telefoonnummer of adres.",
        ),
      ),
      section(
        "Hoe lang wij gegevens bewaren",
        p(
          "Wij bewaren bestelgegevens zolang als nodig is om de bestelling uit te voeren en ondersteuning te bieden, en daarna gedurende de wettelijk en boekhoudkundig vereiste termijn. Vervolgens worden ze verwijderd of geanonimiseerd.",
        ),
      ),
      section(
        "Uw rechten",
        p(
          "Op grond van wet 18-07 heeft u het recht op inzage in uw gegevens, het laten corrigeren of verwijderen ervan, en het maken van bezwaar tegen het gebruik voor marketing.",
        ),
        p("Om deze rechten uit te oefenen, kunt u contact met ons opnemen via de onderstaande gegevens. Wij reageren zo snel mogelijk."),
      ),
      section(
        "Beveiliging",
        p(
          "Wij nemen redelijke technische en organisatorische maatregelen om uw gegevens te beschermen tegen verlies en ongeoorloofde toegang. Geen enkel systeem kan echter absolute veiligheid garanderen.",
        ),
      ),
      section(
        "Kinderen",
        p("Onze winkel is bedoeld voor volwassenen. Wij verzamelen niet bewust gegevens over minderjarigen."),
      ),
      section(
        "Wijzigingen in dit beleid",
        p("Wij kunnen dit beleid bijwerken. De versie op deze pagina is de geldende versie."),
      ),
      section("Contact opnemen", ...contactBlocks(f), noContact(f)),
    ),

  refund: (f) =>
    doc(
      "Retour- en terugbetalingsbeleid",
      `Voorwaarden voor retouren en terugbetalingen bij ${f.storeName}: controleren vóór betaling, weigering bij levering en beschadigde of verkeerde artikelen.`,
      section(
        "Controleren vóór u betaalt",
        p(
          "U betaalt bij levering en dat beschermt u direct: u mag het pakket openen en het product in het bijzijn van de koerier controleren voordat u iets betaalt.",
        ),
        p(
          "Als het product niet overeenkomt met wat u heeft besteld of beschadigd aankomt, betaal dan niet — weiger het pakket en meld het ons dezelfde dag zodat wij het kunnen oplossen.",
        ),
      ),
      section(
        "Weigeren bij levering",
        p(
          "Een pakket weigeren bij levering kost u niets: u betaalt noch de productprijs noch de bezorgkosten. Het pakket gaat via de vervoerder naar ons terug.",
        ),
        p(
          "Weiger een pakket alstublieft alleen met een gegronde reden. Herhaalde weigeringen zonder reden kunnen ertoe leiden dat wij geen bestellingen meer accepteren van hetzelfde nummer.",
        ),
      ),
      f.returnWindowDays > 0
        ? section(
            "Retouren na levering",
            p(
              `U kunt binnen ${f.returnWindowDays} dagen na ontvangst van het product een retour aanvragen, mits het product:`,
            ),
            ul(
              "in originele staat en ongebruikt is;",
              "in de originele verpakking zit met alle accessoires;",
              "wordt vergezeld door een aankoopbewijs (bestelnummer of pakbon).",
            ),
            p("Neem contact met ons op voordat u iets terugstuurt. Stuur een product niet terug zonder dit eerst met ons af te spreken."),
          )
        : section(
            "Retouren na levering",
            p(
              "Omdat controle vóór betaling plaatsvindt, accepteren wij geen retouren zodra het pakket is geaccepteerd en betaald, behalve in de onderstaande gevallen van beschadigde of verkeerde artikelen.",
            ),
          ),
      section(
        "Beschadigd of verkeerd artikel",
        p(
          "Als u na levering merkt dat het product beschadigd is of afwijkt van uw bestelling, neem dan binnen 48 uur contact met ons op met duidelijke foto's van het product en de verpakking.",
        ),
        p(
          "Na controle vervangen wij het product of betalen wij het betaalde bedrag terug. In dat geval vergoeden wij de retourkosten.",
        ),
      ),
      section(
        "Artikelen die niet geretourneerd kunnen worden",
        ul(
          "Hygiëne- en verzorgingsproducten zodra deze zijn geopend.",
          "Ondergoed en producten die om hygiënische redenen niet opnieuw verkocht kunnen worden.",
          "Producten die op maat of volgens uw specificaties zijn gemaakt.",
          "Producten die na levering door verkeerd gebruik zijn beschadigd.",
        ),
      ),
      section(
        "Hoe terugbetalingen worden uitgevoerd",
        p(
          "Omdat betaling contant gebeurt, vindt terugbetaling plaats op de manier die wij met u overeenkomen: contant bij het ophalen van het product, of via een overschrijving naar uw CCP- of bankrekening.",
        ),
        p("De verwerking duurt meestal enkele dagen vanaf het moment dat wij het product hebben ontvangen en de staat ervan hebben gecontroleerd."),
      ),
      section(
        "Verzendkosten voor retourneren",
        p(
          "Wij dekken de retourkosten wanneer de fout bij ons ligt — een beschadigd of verkeerd artikel. In andere gevallen zijn de retourkosten voor rekening van de koper.",
        ),
      ),
      section("Contact opnemen", ...contactBlocks(f), noContact(f)),
    ),

  shipping: (f) =>
    doc(
      "Verzend- en leveringsbeleid",
      `Levertijden, tarieven en methoden bij ${f.storeName}: thuisbezorging of afhalen op een kantoor van de vervoerder, per wilaya.`,
      section(
        "Waar wij leveren",
        p(
          "Wij leveren aan de wilaya's die in het bestelformulier staan. Als uw wilaya niet in de lijst voorkomt, is bezorging daar op dit moment niet mogelijk.",
        ),
      ),
      section(
        "Bezorgmethoden",
        p("Er zijn doorgaans twee methoden beschikbaar die u bij het plaatsen van de bestelling kiest:"),
        ul(
          "Thuisbezorging: de koerier overhandigt het pakket op het door u opgegeven adres.",
          "Afhalen bij kantoor (stop desk): u haalt uw pakket op bij het dichtstbijzijnde kantoor van de vervoerder, meestal tegen een lager tarief.",
        ),
      ),
      section(
        "Levertijden",
        p(
          `De levering duurt doorgaans ${f.deliveryMinDays} tot ${f.deliveryMaxDays} werkdagen vanaf de telefonische bevestiging van uw bestelling — niet vanaf het moment dat u het formulier op de site verzendt.`,
        ),
        p(
          "Het kan langer duren in verafgelegen wilaya's, tijdens feestdagen en drukke perioden, en door oorzaken buiten onze macht zoals weer of wegafsluitingen.",
        ),
      ),
      section(
        "Bezorgkosten",
        p(
          "De kosten verschillen per wilaya en per gekozen methode. Ze worden vóór het verzenden getoond in het bestelformulier en ons team bevestigt ze opnieuw per telefoon.",
        ),
        p("Deze worden bij ontvangst samen met de productprijs contant aan de koerier betaald."),
      ),
      section(
        "Orderbevestiging",
        p(
          "Er wordt geen bestelling verzonden voordat deze telefonisch met u is bevestigd. Als wij u na meerdere pogingen niet kunnen bereiken, blijft de bestelling in afwachting en kan deze worden geannuleerd.",
        ),
      ),
      section(
        "Uw pakket volgen",
        p("Zodra uw pakket bij de vervoerder is, kunt u de status opvragen door contact met ons op te nemen met uw bestelnummer."),
      ),
      section(
        "Bezorgpogingen",
        p(
          "De koerier belt u bij aankomst in uw wilaya. Als de koerier u niet kan bereiken, wordt het pakket naar ons teruggestuurd en kan de bestelling worden geannuleerd. Zorg ervoor dat uw nummer bereikbaar blijft.",
        ),
      ),
      section(
        "Controle bij levering",
        p(
          "U mag het pakket vóór betaling controleren. Als het product niet aan uw verwachtingen voldoet, mag u de levering weigeren en niets betalen — zie het retour- en terugbetalingsbeleid.",
        ),
      ),
      section("Contact opnemen", ...contactBlocks(f), noContact(f)),
    ),
};
