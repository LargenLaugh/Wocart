import { doc, p, section, ul } from "../types";
import type { LegalTemplatePack, StoreLegalFacts } from "../types";

const seller = (f: StoreLegalFacts) => f.legalName ?? f.storeName;

const contactBlocks = (f: StoreLegalFacts) => [
  f.contactPhone ? p("Telefon:", f.contactPhone) : null,
  f.contactEmail ? p("E-mail:", f.contactEmail) : null,
  f.address ? p("Cím:", f.address) : null,
];

const noContact = (f: StoreLegalFacts) =>
  !f.contactPhone && !f.contactEmail
    ? p("Az áruházban feltüntetett elérhetőségeken léphet kapcsolatba velünk.")
    : null;

export const hu: LegalTemplatePack = {
  terms: (f) =>
    doc(
      "Általános szerződési feltételek",
      `Vásárlási feltételek a(z) ${f.storeName} áruházban: rendelésleadás, utánvétes fizetés, szállítás és lemondás.`,
      section(
        "Kik vagyunk",
        p(
          `A(z) ${f.storeName} egy Algériában utánvétes fizetéssel értékesítő webáruház. Az oldal használatával és a rendelés leadásával Ön elfogadja az alábbi feltételeket.`,
        ),
        f.legalName ? p("Bejegyzett név:", f.legalName) : null,
        f.rcNumber ? p("Cégjegyzékszám (RC):", f.rcNumber) : null,
        f.nif ? p("Adószám (NIF):", f.nif) : null,
        ...contactBlocks(f),
      ),
      section(
        "Termékek és árak",
        p(
          "Az árak az összegek mellett feltüntetett pénznemben értendők. A termék ára nem tartalmazza a szállítási díjat, amelyet az Ön wilayája és a választott szállítási mód alapján számítunk ki, és a rendelés elküldése előtt megjelenítünk.",
        ),
        p(
          "Mindent megteszünk annak érdekében, hogy pontos fotókat és leírásokat mutassunk. A képernyő beállításaitól függően kisebb szín- vagy megjelenésbeli eltérések előfordulhatnak.",
        ),
        p(
          "Bármikor módosíthatunk egy árat vagy visszavonhatunk egy terméket. Az irányadó ár mindig az, amelyet a megerősítő telefonhívás során Önnel egyeztettünk.",
        ),
      ),
      section(
        "Rendelés leadása és megerősítése",
        p(
          "Az űrlap elküldése után a rendelés „megerősítésre vár” státuszban érkezik be hozzánk. A webhelyen leadott rendelés vételi ajánlatnak minősül, és csak a megerősítést követően válik végleges adásvétellé.",
        ),
        p(
          "Csapatunk telefonon felhívja Önt, hogy a csomag feladása előtt megerősítse a terméket, a mennyiséget, a címet és a szállítási díjat.",
        ),
        p(
          "Ha több próbálkozás után sem érjük el Önt, vagy kiderül, hogy a termék nem érhető el, törölhetjük a rendelést, és értesítjük Önt.",
        ),
      ),
      section(
        "Fizetés",
        p(
          "Az utánvétes fizetés az egyetlen elfogadott fizetési mód. Soha nem kérünk előre utalást vagy banki adatokat az oldalon.",
        ),
        p(
          "A teljes összeget — a termék árát és a szállítási díjat — a csomag átvételekor készpénzben fizeti ki a futárnak.",
        ),
        p(
          "Ha bárki a nevünkben előrefizetést kér Öntől, ne válaszoljon, és azonnal értesítsen minket.",
        ),
      ),
      section(
        "Szállítás",
        p(
          "A rendelési űrlapon választható wilayákba szállítunk. Általában két mód érhető el: házhoz szállítás vagy átvétel a futárszolgálat fiókjában (stop desk).",
        ),
        p(
          `A szállítás általában ${f.deliveryMinDays}–${f.deliveryMaxDays} munkanapot vesz igénybe a megerősítéstől számítva. A részletek a szállítási tájékoztatóban találhatók.`,
        ),
      ),
      section(
        "Lemondás",
        p(
          "A rendelését bármikor díjmentesen lemondhatja velünk kapcsolatba lépve, amíg a csomagot nem adtuk át a futárszolgálatnak.",
        ),
        p(
          "Kézbesítéskor fizetés előtt megvizsgálhatja a csomagot, és visszautasíthatja az átvételt. Ebben az esetben semmit nem kell fizetnie. Az átvétel utáni visszaküldésre a visszaküldési és visszatérítési szabályzat vonatkozik.",
        ),
      ),
      section(
        "Az Ön kötelezettségei",
        ul(
          "Adjon meg pontos és teljes nevet, telefonszámot és címet.",
          "Maradjon elérhető a megadott számon a megerősítő hívás és a futár számára.",
          "Ne adjon le hamis vagy ismételt rendeléseket, amelyeket nem áll szándékában átvenni.",
        ),
        p(
          "A hibás vagy hiányos adatok jelentik a sikertelen kézbesítések legfőbb okát, és az ebből eredő késedelmekért nem vállalunk felelősséget.",
        ),
      ),
      section(
        "A felelősség korlátozása",
        p(
          "Felelősséget vállalunk azért, hogy a termék megfeleljen a bemutatott és megerősített leírásnak. Nem vállalunk felelősséget az ellenőrzésünkön kívül eső körülmények — például időjárás, útlezárások vagy futárszolgálati fennakadások — miatti késedelmekért vagy meghiúsulásokért.",
        ),
      ),
      section(
        "Személyes adatok",
        p(
          "Személyes adatait az adatvédelmi tájékoztatóban leírtak szerint kezeljük, a természetes személyek személyes adatok kezelésével kapcsolatos védelméről szóló 18-07. számú törvénnyel összhangban.",
        ),
      ),
      section(
        "Irányadó jog",
        p(
          "Ezekre a feltételekre az algériai jog az irányadó, különösen az elektronikus kereskedelemről szóló 18-05. számú törvény és a fogyasztóvédelemről szóló 09-03. számú törvény. Bármely vitát elsősorban békés úton rendezünk, ennek sikertelensége esetén az illetékes algériai bíróságok döntenek.",
        ),
      ),
      section(
        "A feltételek módosítása",
        p("Fenntartjuk a jogot e feltételek frissítésére. Mindig az ezen az oldalon látható változat az érvényes."),
      ),
      section("Kapcsolat", ...contactBlocks(f), noContact(f)),
    ),

  privacy: (f) =>
    doc(
      "Adatvédelmi tájékoztató",
      `Hogyan gyűjti, használja és védi a(z) ${f.storeName} az Ön személyes adatait, és milyen jogai vannak.`,
      section(
        "Az adatkezelő",
        p(
          `A(z) ${seller(f)} felelős a(z) ${f.storeName} áruházban leadott rendelés során megadott személyes adatok kezeléséért. Ez a tájékoztató bemutatja, mit és miért gyűjtünk, valamint hogyan védjük adatait.`,
        ),
        f.rcNumber ? p("Cégjegyzékszám (RC):", f.rcNumber) : null,
      ),
      section(
        "Milyen adatokat gyűjtünk",
        ul(
          "Keresztnév és vezetéknév.",
          "Telefonszám.",
          "Wilaya és község (commune), valamint házhoz szállítás esetén a pontos utca és házszám.",
          "Az Ön rendelési adatai és nálunk lévő rendelési előzményei.",
          "A látogatással kapcsolatos technikai adatok (megtekintett oldalak, eszköz típusa, böngészőazonosító, IP-cím), az áruház biztonsága és a visszaélések megelőzése érdekében is.",
        ),
        p("Banki adatokat nem gyűjtünk, mivel a fizetés utánvéttel történik."),
      ),
      section(
        "Mire használjuk az adatokat",
        ul(
          "Rendelése előkészítésére és kézbesítésére.",
          "Telefonos kapcsolatfelvételre a rendelés megerősítése vagy állapotának közlése érdekében.",
          "Visszaküldések, cserék és értékesítés utáni ügyintézés lebonyolítására.",
          "Az áruház fejlesztésére és hirdetéseink teljesítményének mérésére.",
          "Jogi és számviteli kötelezettségeink teljesítésére.",
        ),
      ),
      section(
        "Ki férhet hozzá az adataihoz",
        p("Adatait nem adjuk el és nem adjuk bérbe. Kizárólag a szükséges mértékben osztjuk meg azokat:"),
        ul(
          "A csomagját kézbesítő futárszolgálattal — megkapja a nevét, telefonszámát és címét a kézbesítéshez.",
          "Az SMS- vagy WhatsApp-szolgáltatóval, ha a telefonszám-ellenőrzés engedélyezve van.",
          "Hirdetésmérő platformokkal, ha engedélyezve vannak, olyan azonosítókon keresztül, amelyek nem tartalmazzák a címét.",
          "Az illetékes hatóságokkal, amennyiben a törvény előírja.",
        ),
      ),
      section(
        "Sütik és mérés",
        p(
          "A webhely a működéshez szükséges sütiket használ (például a kosár megjegyzésére), és mérőeszközöket alkalmazhat az oldalak és hirdetések teljesítményének megértéséhez. A böngésző beállításaiban törölheti vagy letilthatja a sütiket, de ez befolyásolhatja bizonyos funkciók működését.",
        ),
        p(
          "Amikor hirdetésből vagy követett hivatkozásból érkezik, a webhely egyik sütije 90 napig megőrzi, melyik hirdetés vagy hivatkozás hozta Önt és melyik oldalra érkezett, hogy tudjuk, mely hirdetések eredményeznek rendelést. Nem tartalmaz nevet, telefonszámot vagy címet.",
        ),
      ),
      section(
        "Mennyi ideig őrizzük meg",
        p(
          "A rendelési adatokat a teljesítéshez és az értékesítés utáni támogatáshoz szükséges ideig, majd a jogi és számviteli kötelezettségeink által előírt időtartamig őrizzük meg. Ezt követően töröljük vagy anonimizáljuk őket.",
        ),
      ),
      section(
        "Az Ön jogai",
        p(
          "A 18-07. számú törvény alapján joga van hozzáférni az adataihoz, kérni azok helyesbítését vagy törlését, valamint tiltakozni a marketingcélú felhasználás ellen.",
        ),
        p("E jogok gyakorlásához lépjen kapcsolatba velünk az alábbi elérhetőségeken. A lehető leghamarabb válaszolunk."),
      ),
      section(
        "Biztonság",
        p(
          "Ésszerű technikai és szervezési intézkedéseket teszünk adatai elvesztés és jogosulatlan hozzáférés elleni védelme érdekében. Egyetlen rendszer sem tud azonban teljes körű biztonságot garantálni.",
        ),
      ),
      section(
        "Gyermekek",
        p("Áruházunk felnőtteknek szól. Tudatosan nem gyűjtünk adatokat kiskorúakról."),
      ),
      section(
        "A tájékoztató módosítása",
        p("Időnként frissíthetjük ezt a tájékoztatót. Mindig az ezen az oldalon látható változat az érvényes."),
      ),
      section("Kapcsolat", ...contactBlocks(f), noContact(f)),
    ),

  refund: (f) =>
    doc(
      "Visszaküldési és visszatérítési szabályzat",
      `Visszaküldési és visszatérítési feltételek a(z) ${f.storeName} áruházban: ellenőrzés fizetés előtt, átvétel megtagadása, sérült vagy téves termék.`,
      section(
        "Ellenőrizze fizetés előtt",
        p(
          "A fizetés átvételkor történik, ami közvetlenül védi Önt: fizetés előtt felbonthatja a csomagot és megvizsgálhatja a terméket a futár jelenlétében.",
        ),
        p(
          "Ha a termék nem felel meg a rendelésnek, vagy sérülten érkezik, ne fizessen — tagadja meg a csomag átvételét, és még aznap értesítsen minket, hogy megoldhassuk.",
        ),
      ),
      section(
        "Átvétel megtagadása kézbesítéskor",
        p(
          "A csomag kézbesítéskori megtagadása semmibe nem kerül: sem a termék árát, sem a szállítási díjat nem kell megfizetnie. A csomag a futárszolgálaton keresztül visszakerül hozzánk.",
        ),
        p(
          "Kérjük, csak alapos okból tagadja meg a csomag átvételét. Az ismételt, indokolatlan visszautasítások miatt előfordulhat, hogy nem fogadunk el több rendelést ugyanarról a telefonszámról.",
        ),
      ),
      f.returnWindowDays > 0
        ? section(
            "Visszaküldés kézbesítés után",
            p(
              `A termék átvételétől számított ${f.returnWindowDays} napon belül kérhet visszaküldést, feltéve, hogy a termék:`,
            ),
            ul(
              "eredeti állapotban van és használatlan;",
              "eredeti csomagolásában, minden tartozékával együtt van;",
              "rendelkezik a vásárlás igazolásával (rendelésszám vagy szállítólevél).",
            ),
            p("Minden visszaküldés előtt lépjen kapcsolatba velünk. Ne küldjön vissza terméket előzetes egyeztetés nélkül."),
          )
        : section(
            "Visszaküldés kézbesítés után",
            p(
              "Mivel a termék ellenőrzése a fizetés előtt történik, a csomag elfogadása és kifizetése után nem fogadunk el visszaküldést, kivéve az alábbi sérült vagy téves termék eseteit.",
            ),
          ),
      section(
        "Sérült vagy téves termék",
        p(
          "Ha az átvétel után észleli, hogy a termék sérült vagy eltér a megrendelttől, 48 órán belül vegye fel velünk a kapcsolatot a termékről és csomagolásáról készült éles fotókkal.",
        ),
        p(
          "Ellenőrzés után kicseréljük a terméket vagy visszatérítjük a kifizetett összeget. Ebben az esetben a visszaküldés költségét mi álljuk.",
        ),
      ),
      section(
        "Nem visszaküldhető termékek",
        ul(
          "Felbontott higiéniai és testápolási termékek.",
          "Fehérnemű és más olyan termékek, amelyek higiéniai okból nem értékesíthetők újra.",
          "Az Ön rendelésére készült vagy személyre szabott termékek.",
          "A kézbesítést követően nem rendeltetésszerű használatból megsérült termékek.",
        ),
      ),
      section(
        "A visszatérítés módja",
        p(
          "Mivel a fizetés készpénzben történik, a visszatérítés az Önnel egyeztetett módon valósul meg: készpénzben a termék elszállításakor, vagy átutalással CCP- vagy bankszámlájára.",
        ),
        p("A feldolgozás általában néhány napot vesz igénybe a termék beérkezését és ellenőrzését követően."),
      ),
      section(
        "A visszaküldés szállítási költsége",
        p(
          "A visszaküldés költségét akkor álljuk, ha a hiba a mi oldalunkon merült fel — például sérült vagy téves termék esetén. Egyéb esetekben a visszaküldés szállítási díja a vásárlót terheli.",
        ),
      ),
      section("Kapcsolat", ...contactBlocks(f), noContact(f)),
    ),

  shipping: (f) =>
    doc(
      "Szállítási és kézbesítési szabályzat",
      `Szállítási idők, díjak és módok a(z) ${f.storeName} áruházban: házhoz szállítás vagy átvétel a futárszolgálat fiókjában, wilayánként.`,
      section(
        "Hová szállítunk",
        p(
          "A rendelési űrlapon felsorolt wilayákba szállítunk. Ha az Ön wilayája nem szerepel a listán, oda jelenleg nem érhető el a szállítás.",
        ),
      ),
      section(
        "Szállítási módok",
        p("Általában két szállítási mód közül választhat a rendelés leadásakor:"),
        ul(
          "Házhoz szállítás: a futár az Ön által megadott címre kézbesíti a csomagot.",
          "Átvétel fiókban (stop desk): a csomagot a legközelebbi futárszolgálati irodában veheti át, rendszerint alacsonyabb díjért.",
        ),
      ),
      section(
        "Szállítási idők",
        p(
          `A szállítás általában ${f.deliveryMinDays}–${f.deliveryMaxDays} munkanapot vesz igénybe a rendelés telefonos megerősítésétől számítva — nem a webhelyen történő beküldés pillanatától.`,
        ),
        p(
          "Távolabbi wilayákban, ünnepnapokon és csúcsidőszakokban, valamint tőlünk független okok (időjárás, útlezárások) miatt a kézbesítés hosszabb időt vehet igénybe.",
        ),
      ),
      section(
        "Szállítási díjak",
        p(
          "A díjak wilayánként és a választott szállítási módtól függően eltérnek. A beküldés előtt megjelennek a rendelési űrlapon, és csapatunk telefonon is megerősíti őket.",
        ),
        p("A szállítási díjat a termék árával együtt, átvételkor készpénzben kell kifizetni a futárnak."),
      ),
      section(
        "Rendelés megerősítése",
        p(
          "Egyetlen rendelést sem adunk fel telefonos megerősítés nélkül. Ha több próbálkozás után sem érjük el Önt, a rendelés függőben marad és törölhető.",
        ),
      ),
      section(
        "Csomagkövetés",
        p("Amint a csomag a futárszolgálatnál van, a rendelésszáma megadásával érdeklődhet nálunk az állapotáról."),
      ),
      section(
        "Kézbesítési kísérletek",
        p(
          "A futár felhívja Önt, amikor a csomag megérkezik a wilayájába. Ha nem tudja elérni Önt, a csomag visszakerül hozzánk, és a rendelés törölhető. Kérjük, tartsa elérhetően a telefonszámát.",
        ),
      ),
      section(
        "Ellenőrzés kézbesítéskor",
        p(
          "Fizetés előtt ellenőrizheti a csomagot. Ha a termék nem felel meg a vártnak, díjmentesen visszautasíthatja az átvételt — lásd a visszaküldési és visszatérítési szabályzatot.",
        ),
      ),
      section("Kapcsolat", ...contactBlocks(f), noContact(f)),
    ),
};
