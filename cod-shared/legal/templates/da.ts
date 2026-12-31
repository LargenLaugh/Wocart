import { doc, p, section, ul } from "../types";
import type { LegalTemplatePack, StoreLegalFacts } from "../types";

const seller = (f: StoreLegalFacts) => f.legalName ?? f.storeName;

const contactBlocks = (f: StoreLegalFacts) => [
  f.contactPhone ? p("Telefon:", f.contactPhone) : null,
  f.contactEmail ? p("E-mail:", f.contactEmail) : null,
  f.address ? p("Adresse:", f.address) : null,
];

const noContact = (f: StoreLegalFacts) =>
  !f.contactPhone && !f.contactEmail
    ? p("Du kan kontakte os via de kontaktoplysninger, der vises i butikken.")
    : null;

export const da: LegalTemplatePack = {
  terms: (f) =>
    doc(
      "Handelsbetingelser",
      `Handelsbetingelser for køb hos ${f.storeName}: bestilling, betaling ved levering, forsendelse og annullering.`,
      section(
        "Hvem vi er",
        p(
          `${f.storeName} er en netbutik, der sælger i Algeriet med betaling ved levering. Ved at bruge denne side og afgive en ordre accepterer du nedenstående vilkår.`,
        ),
        f.legalName ? p("Registreret navn:", f.legalName) : null,
        f.rcNumber ? p("Handelsregister (RC):", f.rcNumber) : null,
        f.nif ? p("Skatteidentifikationsnummer (NIF):", f.nif) : null,
        ...contactBlocks(f),
      ),
      section(
        "Produkter og priser",
        p(
          "Priserne er angivet i den valuta, der vises ved hvert beløb. Produktprisen omfatter ikke leveringsgebyret, som beregnes ud fra din wilaya og leveringsmetode og vises, før du indsender ordren.",
        ),
        p(
          "Vi gør vores bedste for at vise nøjagtige billeder og beskrivelser. Små forskelle i farve eller udseende kan forekomme afhængigt af din skærm.",
        ),
        p(
          "Vi kan til enhver tid ændre en pris eller fjerne et produkt. Den gældende pris er den, der bekræftes med dig under bekræftelsesopkaldet.",
        ),
      ),
      section(
        "Afgivelse og bekræftelse af ordre",
        p(
          "Når du har indsendt formularen, modtager vi din ordre som ”afventer bekræftelse”. En ordre afgivet på siden er et købstilbud og bliver først et bindende køb, når den er bekræftet.",
        ),
        p(
          "Vores team ringer til dig for at bekræfte produkt, antal, adresse og leveringsgebyr, før ordren afsendes.",
        ),
        p(
          "Hvis vi ikke kan få fat i dig efter flere forsøg, eller hvis produktet viser sig ikke at være tilgængeligt, kan vi annullere ordren og give dig besked.",
        ),
      ),
      section(
        "Betaling",
        p(
          "Kontant betaling ved levering er den eneste accepterede betalingsmetode. Vi beder aldrig om forudbetaling eller bankoplysninger på siden.",
        ),
        p(
          "Du betaler hele beløbet — produktpris plus leveringsgebyr — kontant til buddet, når du modtager pakken.",
        ),
        p(
          "Hvis nogen beder dig om forudbetaling i vores navn, må du ikke svare og skal straks give os besked.",
        ),
      ),
      section(
        "Levering",
        p(
          "Vi leverer til de wilayaer, der tilbydes i ordreformularen. Normalt er to metoder tilgængelige: levering til din adresse eller afhentning på fragtfirmaets kontor (stop desk).",
        ),
        p(
          `Levering tager normalt ${f.deliveryMinDays} til ${f.deliveryMaxDays} hverdage fra bekræftelse. Detaljerne fremgår af forsendelses- og leveringspolitikken.`,
        ),
      ),
      section(
        "Annullering",
        p(
          "Du kan til enhver tid annullere din ordre gratis, før den overdrages til fragtfirmaet, ved at kontakte os.",
        ),
        p(
          "Ved levering må du inspicere pakken, før du betaler, og du må afvise den. I så fald betaler du ingenting. Returneringer efter modtagelse er omfattet af retur- og refusionspolitikken.",
        ),
      ),
      section(
        "Dit ansvar",
        ul(
          "Angiv et korrekt og fuldstændigt navn, telefonnummer og adresse.",
          "Vær tilgængelig på det angivne nummer til bekræftelsesopkaldet og for buddet.",
          "Afgiv ikke falske eller gentagne ordrer, som du ikke har til hensigt at modtage.",
        ),
        p(
          "Forkerte eller ufuldstændige oplysninger er den største årsag til mislykkede leveringer, og vi er ikke ansvarlige for forsinkelser forårsaget af dem.",
        ),
      ),
      section(
        "Ansvarsbegrænsning",
        p(
          "Vi er ansvarlige for, at produktet svarer til det, der blev vist og bekræftet over for dig. Vi er ikke ansvarlige for forsinkelser eller fejl forårsaget af forhold uden for vores kontrol, såsom vejr, vejspærringer eller driftsforstyrrelser hos fragtfirmaet.",
        ),
      ),
      section(
        "Personoplysninger",
        p(
          "Dine personoplysninger behandles som beskrevet i privatlivspolitikken i overensstemmelse med lov 18-07 om beskyttelse af fysiske personer ved behandling af personoplysninger.",
        ),
      ),
      section(
        "Lovvalg",
        p(
          "Disse vilkår er underlagt algerisk lovgivning, navnlig lov 18-05 om elektronisk handel og lov 09-03 om forbrugerbeskyttelse og bekæmpelse af svig. Enhver tvist søges først løst i mindelighed og ellers ved de kompetente algeriske domstole.",
        ),
      ),
      section(
        "Ændringer af disse vilkår",
        p("Vi kan opdatere disse vilkår. Den version, der vises på denne side, er den gældende."),
      ),
      section("Kontakt os", ...contactBlocks(f), noContact(f)),
    ),

  privacy: (f) =>
    doc(
      "Privatlivspolitik",
      `Hvordan ${f.storeName} indsamler, bruger og beskytter dine personoplysninger, og hvilke rettigheder du har.`,
      section(
        "Hvem der er ansvarlig",
        p(
          `${seller(f)} er ansvarlig for behandlingen af de personoplysninger, du giver, når du bestiller hos ${f.storeName}. Denne politik forklarer, hvad vi indsamler, hvorfor og hvordan vi beskytter dem.`,
        ),
        f.rcNumber ? p("Handelsregister (RC):", f.rcNumber) : null,
      ),
      section(
        "Hvad vi indsamler",
        ul(
          "For- og efternavn.",
          "Telefonnummer.",
          "Wilaya og kommune (commune) samt gadeadresse ved hjemmelevering.",
          "Dine ordreoplysninger og ordrehistorik hos os.",
          "Tekniske data om dit besøg (besøgte sider, enhedstype, browser-id, IP-adresse), som også bruges til at holde butikken sikker og forhindre misbrug.",
        ),
        p("Vi indsamler ingen bankoplysninger, da betaling sker kontant ved levering."),
      ),
      section(
        "Hvorfor vi bruger dem",
        ul(
          "Til at klargøre og levere din ordre.",
          "Til at ringe til dig for at bekræfte ordren eller opdatere dig om dens status.",
          "Til at håndtere returneringer, ombytninger og kundeservice efter køb.",
          "Til at forbedre butikken og måle, hvordan vores annoncer klarer sig.",
          "Til at opfylde vores juridiske og regnskabsmæssige forpligtelser.",
        ),
      ),
      section(
        "Hvem der ser dine oplysninger",
        p("Vi sælger eller udlejer ikke dine oplysninger. Vi deler dem kun i nødvendigt omfang med:"),
        ul(
          "Det fragtfirma, der håndterer din pakke — det modtager dit navn, telefonnummer og adresse for at kunne levere.",
          "SMS- eller WhatsApp-udbyderen, når telefonbekræftelse er aktiveret.",
          "Annoncemålingsplatforme, når de er aktiveret, via identifikatorer, der ikke omfatter din adresse.",
          "De kompetente myndigheder, hvor loven kræver det.",
        ),
      ),
      section(
        "Cookies og måling",
        p(
          "Siden bruger cookies, der er nødvendige for, at den kan fungere (f.eks. at huske din kurv), og kan bruge måleværktøjer til at forstå, hvordan vores sider og annoncer klarer sig. Du kan slette eller blokere cookies i din browsers indstillinger, men visse funktioner kan blive påvirket.",
        ),
        p(
          "Når du kommer fra en annonce eller et sporet link, gemmer en cookie på denne side i 90 dage, hvilken annonce eller hvilket link der førte dig hertil, samt hvilken side du landede på, så vi ved, hvilke annoncer der fører til ordrer. Den indeholder ikke navn, telefonnummer eller adresse.",
        ),
      ),
      section(
        "Hvor længe vi gemmer dem",
        p(
          "Vi opbevarer ordreoplysninger, så længe det er nødvendigt for at opfylde ordren og yde support efter køb, og derefter i den periode vores juridiske og regnskabsmæssige forpligtelser kræver. Derefter slettes eller anonymiseres de.",
        ),
      ),
      section(
        "Dine rettigheder",
        p(
          "I henhold til lov 18-07 har du ret til indsigt i dine oplysninger, til at få dem rettet, til at anmode om sletning og til at gøre indsigelse mod brug til markedsføring.",
        ),
        p("For at udøve disse rettigheder kan du kontakte os via oplysningerne nedenfor. Vi svarer så hurtigt som muligt."),
      ),
      section(
        "Sikkerhed",
        p(
          "Vi træffer rimelige tekniske og organisatoriske foranstaltninger for at beskytte dine oplysninger mod tab og uautoriseret adgang. Intet system kan dog garantere absolut sikkerhed.",
        ),
      ),
      section(
        "Børn",
        p("Vores butik henvender sig til voksne. Vi indsamler ikke bevidst oplysninger om mindreårige."),
      ),
      section(
        "Ændringer af denne politik",
        p("Vi kan opdatere denne politik. Den version, der vises på denne side, er den gældende."),
      ),
      section("Kontakt os", ...contactBlocks(f), noContact(f)),
    ),

  refund: (f) =>
    doc(
      "Retur- og refusionspolitik",
      `Retur- og refusionsvilkår hos ${f.storeName}: tjek før betaling, afvisning ved levering samt beskadigede eller forkerte varer.`,
      section(
        "Tjek før du betaler",
        p(
          "Du betaler ved levering, og det beskytter dig direkte: du må åbne pakken og kontrollere produktet foran buddet, før du betaler noget.",
        ),
        p(
          "Hvis produktet ikke svarer til det bestilte eller ankommer beskadiget, må du ikke betale — afvis pakken og giv os besked samme dag, så vi kan løse det.",
        ),
      ),
      section(
        "Afvisning ved levering",
        p(
          "At afvise en pakke ved levering koster dig ingenting: hverken produktprisen eller leveringsgebyret. Pakken sendes tilbage til os via fragtfirmaet.",
        ),
        p(
          "Afvis kun en pakke af en reel grund. Gentagne afvisninger uden grund kan føre til, at vi stopper med at acceptere ordrer fra samme nummer.",
        ),
      ),
      f.returnWindowDays > 0
        ? section(
            "Returneringer efter levering",
            p(
              `Du kan anmode om returnering inden for ${f.returnWindowDays} dage efter modtagelsen af produktet, forudsat at det er:`,
            ),
            ul(
              "i original stand og ubrugt;",
              "i original emballage med alt tilbehør;",
              "ledsaget af købsbevis (ordrenummer eller følgeseddel).",
            ),
            p("Kontakt os, før du sender noget tilbage. Send ikke et produkt retur uden først at aftale det med os."),
          )
        : section(
            "Returneringer efter levering",
            p(
              "Da kontrollen sker før betaling, accepterer vi ikke returneringer, når pakken er accepteret og betalt, bortset fra tilfældene med beskadigede eller forkerte varer nedenfor.",
            ),
          ),
      section(
        "Beskadiget eller forkert vare",
        p(
          "Hvis du efter levering opdager, at produktet er beskadiget eller afviger fra det bestilte, skal du kontakte os inden for 48 timer med tydelige billeder af produktet og emballagen.",
        ),
        p(
          "Når vi har kontrolleret det, ombytter vi produktet eller refunderer det beløb, du har betalt. I så fald dækker vi returomkostningerne.",
        ),
      ),
      section(
        "Varer, der ikke kan returneres",
        ul(
          "Hygiejne- og personlig pleje-produkter, når de først er åbnet.",
          "Undertøj og produkter, der ikke kan videresælges af hygiejnemæssige årsager.",
          "Produkter fremstillet eller tilpasset efter din ordre.",
          "Produkter beskadiget ved forkert brug efter levering.",
        ),
      ),
      section(
        "Sådan udbetales refusioner",
        p(
          "Da betaling sker kontant, foretages refusion efter den metode, vi aftaler med dig: kontant når vi henter produktet hos dig, eller ved overførsel til din CCP- eller bankkonto.",
        ),
        p("Behandlingen tager normalt nogle få dage, fra vi modtager produktet og kontrollerer dets stand."),
      ),
      section(
        "Returfragtomkostninger",
        p(
          "Vi dækker returomkostningerne, når fejlen er vores — en beskadiget eller forkert vare. I andre tilfælde afholdes returfragten af køberen.",
        ),
      ),
      section("Kontakt os", ...contactBlocks(f), noContact(f)),
    ),

  shipping: (f) =>
    doc(
      "Forsendelses- og leveringspolitik",
      `Leveringstider, gebyrer og metoder hos ${f.storeName}: hjemmelevering eller afhentning på fragtfirmaets kontor pr. wilaya.`,
      section(
        "Hvor vi leverer",
        p(
          "Vi leverer til de wilayaer, der er angivet i ordreformularen. Hvis din wilaya ikke står på listen, er levering dertil ikke tilgængelig i øjeblikket.",
        ),
      ),
      section(
        "Leveringsmetoder",
        p("Normalt er to metoder tilgængelige, som du vælger ved bestilling:"),
        ul(
          "Hjemmelevering: buddet afleverer pakken på den adresse, du har angivet.",
          "Afhentning på kontor (stop desk): du henter din pakke på det nærmeste fragtfirmakontor, normalt til et lavere gebyr.",
        ),
      ),
      section(
        "Leveringstider",
        p(
          `Levering tager normalt ${f.deliveryMinDays} til ${f.deliveryMaxDays} hverdage fra den telefoniske bekræftelse af din ordre — ikke fra det tidspunkt, hvor du indsender den på siden.`,
        ),
        p(
          "Det kan tage længere tid i fjerntliggende wilayaer, i helligdage og spidsbelastningsperioder samt af årsager uden for vores kontrol såsom vejr eller vejspærringer.",
        ),
      ),
      section(
        "Leveringsgebyrer",
        p(
          "Gebyrer varierer efter wilaya og den valgte metode. De vises i ordreformularen, før du indsender, og vores team bekræfter dem igen i telefonen.",
        ),
        p("De betales kontant til buddet sammen med produktprisen ved modtagelse."),
      ),
      section(
        "Ordrebekræftelse",
        p(
          "Ingen ordre afsendes, før den er bekræftet med dig telefonisk. Hvis vi ikke kan få fat i dig efter flere forsøg, forbliver ordren afventende og kan blive annulleret.",
        ),
      ),
      section(
        "Sporing af din pakke",
        p("Når din pakke er hos fragtfirmaet, kan du få oplyst dens status ved at kontakte os med dit ordrenummer."),
      ),
      section(
        "Leveringsforsøg",
        p(
          "Buddet ringer til dig ved ankomst til din wilaya. Hvis buddet ikke kan få fat i dig, returneres pakken til os, og ordren kan blive annulleret. Hold venligst dit nummer tilgængeligt.",
        ),
      ),
      section(
        "Inspektion ved levering",
        p(
          "Du må inspicere pakken før betaling. Hvis produktet ikke lever op til det forventede, må du afvise leveringen og betale ingenting — se retur- og refusionspolitikken.",
        ),
      ),
      section("Kontakt os", ...contactBlocks(f), noContact(f)),
    ),
};
