import { doc, p, section, ul } from "../types";
import type { LegalTemplatePack, StoreLegalFacts } from "../types";

const seller = (f: StoreLegalFacts) => f.legalName ?? f.storeName;

const contactBlocks = (f: StoreLegalFacts) => [
  f.contactPhone ? p("Telefon:", f.contactPhone) : null,
  f.contactEmail ? p("E-mail:", f.contactEmail) : null,
  f.address ? p("Adres:", f.address) : null,
];

const noContact = (f: StoreLegalFacts) =>
  !f.contactPhone && !f.contactEmail
    ? p("Możesz skontaktować się z nami za pośrednictwem danych kontaktowych podanych w sklepie.")
    : null;

export const pl: LegalTemplatePack = {
  terms: (f) =>
    doc(
      "Regulamin sklepu",
      `Warunki zakupów w sklepie ${f.storeName}: składanie zamówienia, płatność przy odbiorze, dostawa i anulowanie.`,
      section(
        "Kim jesteśmy",
        p(
          `${f.storeName} to sklep internetowy prowadzący sprzedaż w Algierii z płatnością przy odbiorze. Korzystając z tej strony i składając zamówienie, akceptujesz poniższe warunki.`,
        ),
        f.legalName ? p("Nazwa rejestrowa:", f.legalName) : null,
        f.rcNumber ? p("Rejestr handlowy (RC):", f.rcNumber) : null,
        f.nif ? p("Numer identyfikacji podatkowej (NIF):", f.nif) : null,
        ...contactBlocks(f),
      ),
      section(
        "Produkty i ceny",
        p(
          "Wszystkie podane ceny wyrażone są w dinarach algierskich. Cena produktu nie obejmuje opłaty za dostawę, która jest obliczana na podstawie Twojej wilayi oraz wybranej metody dostawy i wyświetlana przed złożeniem zamówienia.",
        ),
        p(
          "Dokładamy wszelkich starań, aby prezentować dokładne zdjęcia i opisy. W zależności od ekranu mogą występować niewielkie różnice w kolorach lub wyglądzie.",
        ),
        p(
          "Możemy w każdej chwili zmienić cenę lub wycofać produkt. Obowiązująca cena to ta potwierdzona z Tobą podczas rozmowy telefonicznej.",
        ),
      ),
      section(
        "Składanie i potwierdzanie zamówienia",
        p(
          "Po wysłaniu formularza zamówienie trafia do nas ze statusem „oczekuje na potwierdzenie”. Zamówienie złożone na stronie jest ofertą zakupu i staje się wiążącą sprzedażą dopiero po potwierdzeniu.",
        ),
        p(
          "Nasz zespół dzwoni do Ciebie, aby potwierdzić produkt, ilość, adres i koszt dostawy przed wysyłką zamówienia.",
        ),
        p(
          "Jeśli nie uda nam się z Tobą skontaktować po kilku próbach lub produkt okaże się niedostępny, możemy anulować zamówienie i poinformować Cię o tym.",
        ),
      ),
      section(
        "Płatność",
        p(
          "Płatność przy odbiorze jest jedyną akceptowaną metodą płatności. Nigdy nie prosimy o przedpłatę ani o dane bankowe na stronie.",
        ),
        p(
          "Pełną kwotę — cenę produktu powiększoną o koszt dostawy — płacisz gotówką kurierowi przy odbiorze paczki.",
        ),
        p(
          "Jeśli ktokolwiek poprosi Cię o przedpłatę w naszym imieniu, nie odpowiadaj i natychmiast nas o tym powiadom.",
        ),
      ),
      section(
        "Dostawa",
        p(
          "Dostarczamy do wilayi dostępnych w formularzu zamówienia. Zazwyczaj dostępne są dwie metody: dostawa na wskazany adres lub odbiór w punkcie przewoźnika (stop desk).",
        ),
        p(
          `Dostawa trwa zwykle od ${f.deliveryMinDays} do ${f.deliveryMaxDays} dni roboczych od potwierdzenia. Szczegóły określono w polityce wysyłki i dostawy.`,
        ),
      ),
      section(
        "Anulowanie",
        p(
          "Możesz bezpłatnie anulować zamówienie w dowolnym momencie przed przekazaniem go przewoźnikowi, kontaktując się z nami.",
        ),
        p(
          "Przy dostawie możesz sprawdzić paczkę przed zapłatą i odmówić jej przyjęcia. W takim przypadku nic nie płacisz. Zwroty po odbiorze reguluje polityka zwrotów i refundacji.",
        ),
      ),
      section(
        "Twoje obowiązki",
        ul(
          "Podaj dokładne i pełne imię i nazwisko, numer telefonu oraz adres.",
          "Bądź dostępny pod podanym numerem dla rozmowy potwierdzającej i kuriera.",
          "Nie składaj fałszywych ani powtarzających się zamówień, których nie zamierzasz odebrać.",
        ),
        p(
          "Błędne lub niepełne dane są najczęstszą przyczyną nieudanych dostaw i nie ponosimy odpowiedzialności za spowodowane nimi opóźnienia.",
        ),
      ),
      section(
        "Ograniczenie odpowiedzialności",
        p(
          "Odpowiadamy za zgodność produktu z tym, co zostało przedstawione i potwierdzone. Nie odpowiadamy za opóźnienia lub niepowodzenia wynikające z okoliczności niezależnych od nas, takich jak pogoda, zamknięcia dróg czy zakłócenia po stronie przewoźnika.",
        ),
      ),
      section(
        "Dane osobowe",
        p(
          "Twoje dane osobowe są przetwarzane zgodnie z polityką prywatności oraz ustawą 18-07 o ochronie osób fizycznych w zakresie przetwarzania danych osobowych.",
        ),
      ),
      section(
        "Prawo właściwe",
        p(
          "Niniejszy regulamin podlega prawu algierskiemu, w szczególności ustawie 18-05 o handlu elektronicznym oraz ustawie 09-03 o ochronie konsumentów i zwalczaniu oszustw. Wszelkie spory są najpierw rozstrzygane polubownie, a w razie braku porozumienia — przed właściwymi sądami w Algierii.",
        ),
      ),
      section(
        "Zmiany regulaminu",
        p("Możemy aktualizować niniejszy regulamin. Obowiązującą wersją jest ta prezentowana na tej stronie."),
      ),
      section("Kontakt", ...contactBlocks(f), noContact(f)),
    ),

  privacy: (f) =>
    doc(
      "Polityka prywatności",
      `Jak ${f.storeName} zbiera, wykorzystuje i chroni Twoje dane osobowe oraz jakie przysługują Ci prawa.`,
      section(
        "Administrator danych",
        p(
          `${seller(f)} odpowiada za przetwarzanie danych osobowych podawanych podczas składania zamówienia w sklepie ${f.storeName}. Niniejsza polityka wyjaśnia, jakie dane zbieramy, w jakim celu i jak je chronimy.`,
        ),
        f.rcNumber ? p("Rejestr handlowy (RC):", f.rcNumber) : null,
      ),
      section(
        "Jakie dane zbieramy",
        ul(
          "Imię i nazwisko.",
          "Numer telefonu.",
          "Wilaya i gmina (commune) oraz adres ulicy w przypadku dostawy do domu.",
          "Szczegóły Twojego zamówienia i historia zamówień w naszym sklepie.",
          "Dane techniczne dotyczące wizyty (odwiedzane strony, typ urządzenia, identyfikator przeglądarki, adres IP), wykorzystywane również do ochrony sklepu i zapobiegania nadużyciom.",
        ),
        p("Nie zbieramy żadnych danych bankowych, ponieważ płatność odbywa się gotówką przy odbiorze."),
      ),
      section(
        "W jakim celu wykorzystujemy dane",
        ul(
          "Do przygotowania i dostarczenia Twojego zamówienia.",
          "Do kontaktu telefonicznego w celu potwierdzenia zamówienia lub poinformowania o jego statusie.",
          "Do obsługi zwrotów, wymian i wsparcia posprzedażowego.",
          "Do ulepszania sklepu i mierzenia skuteczności naszych reklam.",
          "Do spełnienia naszych obowiązków prawnych i księgowych.",
        ),
      ),
      section(
        "Komu udostępniamy dane",
        p("Nie sprzedajemy ani nie wynajmujemy Twoich danych. Udostępniamy je wyłącznie w niezbędnym zakresie:"),
        ul(
          "Przewoźnikowi obsługującemu Twoją paczkę — otrzymuje imię i nazwisko, numer telefonu i adres, aby móc zrealizować dostawę.",
          "Dostawcy usług SMS lub WhatsApp, jeśli włączono weryfikację numeru telefonu.",
          "Platformom do pomiaru reklam, jeśli są włączone, za pomocą identyfikatorów niezawierających Twojego adresu.",
          "Właściwym organom, jeżeli wymaga tego prawo.",
        ),
      ),
      section(
        "Pliki cookie i pomiary",
        p(
          "Strona korzysta z plików cookie niezbędnych do jej działania (np. zapamiętywania koszyka) oraz może używać narzędzi pomiarowych w celu analizy działania stron i reklam. Możesz usunąć lub zablokować pliki cookie w ustawieniach przeglądarki, pamiętając, że może to wpłynąć na niektóre funkcje strony.",
        ),
        p(
          "Kiedy trafiasz do nas z reklamy lub śledzonego linku, plik cookie tej witryny przechowuje przez 90 dni informację o tym, która reklama lub link Cię sprowadziły i na jakiej stronie wylądowałeś, abyśmy wiedzieli, które reklamy prowadzą do zamówień. Nie zawiera on imienia, nazwiska, numeru telefonu ani adresu.",
        ),
      ),
      section(
        "Okres przechowywania danych",
        p(
          "Przechowujemy dane zamówienia tak długo, jak jest to potrzebne do jego realizacji i obsługi posprzedażowej, a następnie przez okres wymagany przepisami prawa i rachunkowości. Po tym czasie dane są usuwane lub anonimizowane.",
        ),
      ),
      section(
        "Twoje prawa",
        p(
          "Na podstawie ustawy 18-07 masz prawo dostępu do swoich danych, ich sprostowania, żądania ich usunięcia oraz wniesienia sprzeciwu wobec ich wykorzystywania w celach marketingowych.",
        ),
        p("Aby skorzystać z tych praw, skontaktuj się z nami przy użyciu poniższych danych. Odpowiemy najszybciej, jak to możliwe."),
      ),
      section(
        "Bezpieczeństwo",
        p(
          "Stosujemy rozsądne środki techniczne i organizacyjne, aby chronić Twoje dane przed utratą i nieuprawnionym dostępem. Żaden system nie jest jednak w stanie zagwarantować absolutnego bezpieczeństwa.",
        ),
      ),
      section(
        "Dzieci",
        p("Nasz sklep jest przeznaczony dla osób dorosłych. Nie zbieramy świadomie danych osób niepełnoletnich."),
      ),
      section(
        "Zmiany w polityce",
        p("Możemy aktualizować niniejszą politykę. Obowiązującą wersją jest ta widoczna na tej stronie."),
      ),
      section("Kontakt", ...contactBlocks(f), noContact(f)),
    ),

  refund: (f) =>
    doc(
      "Polityka zwrotów i refundacji",
      `Zasady zwrotów i refundacji w ${f.storeName}: sprawdzenie przed zapłatą, odmowa przy odbiorze oraz uszkodzone lub błędne produkty.`,
      section(
        "Sprawdź przed zapłatą",
        p(
          "Płatność odbywa się przy odbiorze, co bezpośrednio Cię chroni: możesz otworzyć paczkę i sprawdzić produkt w obecności kuriera przed zapłaceniem jakiejkolwiek kwoty.",
        ),
        p(
          "Jeśli produkt nie odpowiada zamówieniu lub dotarł uszkodzony, nie płać — odmów przyjęcia paczki i poinformuj nas tego samego dnia, abyśmy mogli rozwiązać sprawę.",
        ),
      ),
      section(
        "Odmowa przy odbiorze",
        p(
          "Odmowa przyjęcia paczki przy dostawie nic Cię nie kosztuje: nie płacisz ani za produkt, ani za dostawę. Paczka wraca do nas za pośrednictwem przewoźnika.",
        ),
        p(
          "Prosimy o odmowę przyjęcia paczki wyłącznie z uzasadnionego powodu. Powtarzające się nieuzasadnione odmowy mogą spowodować, że przestaniemy przyjmować zamówienia z tego samego numeru.",
        ),
      ),
      f.returnWindowDays > 0
        ? section(
            "Zwroty po dostawie",
            p(
              `Możesz zgłosić chęć zwrotu w ciągu ${f.returnWindowDays} dni od otrzymania produktu, pod warunkiem że jest on:`,
            ),
            ul(
              "w oryginalnym stanie i nieużywany;",
              "w oryginalnym opakowaniu ze wszystkimi akcesoriami;",
              "wraz z dowodem zakupu (numer zamówienia lub list przewozowy).",
            ),
            p("Skontaktuj się z nami przed odesłaniem czegokolwiek. Nie odsyłaj produktu bez wcześniejszego uzgodnienia z nami."),
          )
        : section(
            "Zwroty po dostawie",
            p(
              "Ponieważ sprawdzenie następuje przed zapłatą, nie przyjmujemy zwrotów po przyjęciu i opłaceniu paczki, z wyjątkiem przypadków uszkodzonego lub błędnego produktu opisanych poniżej.",
            ),
          ),
      section(
        "Uszkodzony lub błędny produkt",
        p(
          "Jeśli po dostawie stwierdzisz, że produkt jest uszkodzony lub różni się od zamówionego, skontaktuj się z nami w ciągu 48 godzin, przesyłając wyraźne zdjęcia produktu i jego opakowania.",
        ),
        p(
          "Po weryfikacji wymienimy produkt lub zwrócimy zapłaconą kwotę. W takim przypadku pokrywamy koszt zwrotu.",
        ),
      ),
      section(
        "Produkty niepodlegające zwrotowi",
        ul(
          "Produkty higieniczne i do pielęgnacji osobistej po ich otwarciu.",
          "Bielizna i produkty, których nie można ponownie sprzedać ze względów higienicznych.",
          "Produkty wykonane lub spersonalizowane na Twoje zamówienie.",
          "Produkty uszkodzone wskutek niewłaściwego użytkowania po dostawie.",
        ),
      ),
      section(
        "Sposób wypłaty zwrotu pieniędzy",
        p(
          "Ponieważ płatność odbywa się gotówką, zwrot środków realizujemy w uzgodniony z Tobą sposób: gotówką przy odbiorze zwracanego produktu lub przelewem na konto CCP albo bankowe.",
        ),
        p("Przetworzenie zwrotu trwa zwykle kilka dni od otrzymania produktu i sprawdzenia jego stanu."),
      ),
      section(
        "Koszty przesyłki zwrotnej",
        p(
          "Pokrywamy koszty zwrotu, gdy wina leży po naszej stronie — w przypadku uszkodzonego lub błędnego produktu. W pozostałych przypadkach koszty przesyłki zwrotnej ponosi kupujący.",
        ),
      ),
      section("Kontakt", ...contactBlocks(f), noContact(f)),
    ),

  shipping: (f) =>
    doc(
      "Polityka wysyłki i dostawy",
      `Czasy, koszty i metody dostawy w ${f.storeName}: dostawa do domu lub odbiór w punkcie przewoźnika według wilayi.`,
      section(
        "Dokąd dostarczamy",
        p(
          "Dostarczamy do wilayi wymienionych w formularzu zamówienia. Jeśli Twojej wilayi nie ma na liście, dostawa do niej nie jest obecnie dostępna.",
        ),
      ),
      section(
        "Metody dostawy",
        p("Zazwyczaj dostępne są dwie metody, wybierane przy składaniu zamówienia:"),
        ul(
          "Dostawa do domu: kurier wręcza Ci paczkę pod wskazanym adresem.",
          "Odbiór w punkcie (stop desk): odbierasz paczkę w najbliższym biurze przewoźnika, zazwyczaj za niższą opłatą.",
        ),
      ),
      section(
        "Czasy dostawy",
        p(
          `Dostawa trwa zwykle od ${f.deliveryMinDays} do ${f.deliveryMaxDays} dni roboczych od telefonicznego potwierdzenia zamówienia — nie od momentu złożenia formularza na stronie.`,
        ),
        p(
          "W odległych wilayach, w okresach świątecznych i szczytach sprzedaży oraz z przyczyn od nas niezależnych, takich jak pogoda czy zamknięcia dróg, dostawa może potrwać dłużej.",
        ),
      ),
      section(
        "Koszty dostawy",
        p(
          "Koszty różnią się w zależności od wilayi oraz wybranej metody. Są widoczne w formularzu przed wysłaniem zamówienia, a nasz zespół potwierdza je dodatkowo telefonicznie.",
        ),
        p("Są one płatne gotówką kurierowi razem z ceną produktu przy odbiorze."),
      ),
      section(
        "Potwierdzenie zamówienia",
        p(
          "Żadne zamówienie nie jest wysyłane przed telefonicznym potwierdzeniem z Tobą. Jeśli po kilku próbach nie uda się z Tobą skontaktować, zamówienie pozostaje oczekujące i może zostać anulowane.",
        ),
      ),
      section(
        "Śledzenie przesyłki",
        p("Gdy paczka trafi już do przewoźnika, możesz sprawdzić jej status, kontaktując się z nami i podając numer zamówienia."),
      ),
      section(
        "Próby doręczenia",
        p(
          "Kurier dzwoni do Ciebie po przybyciu paczki do Twojej wilayi. Jeśli nie uda mu się z Tobą skontaktować, paczka wraca do nas, a zamówienie może zostać anulowane. Prosimy o zachowanie dostępności pod podanym numerem.",
        ),
      ),
      section(
        "Sprawdzenie przy dostawie",
        p(
          "Możesz sprawdzić paczkę przed zapłatą. Jeśli produkt nie jest zgodny z oczekiwaniami, możesz odmówić odbioru i nic nie płacić — zobacz politykę zwrotów i refundacji.",
        ),
      ),
      section("Kontakt", ...contactBlocks(f), noContact(f)),
    ),
};
