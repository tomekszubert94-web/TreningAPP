import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Download,
  Dumbbell,
  Flame,
  GripVertical,
  Info,
  LineChart as LineChartIcon,
  Minus,
  Moon,
  Pencil,
  PersonStanding,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  TriangleAlert,
  X,
  XCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

const STORAGE_KEYS = {
  templates: "fbw_abc_templates_v3",
  logs: "fbw_abc_logs_v3",
  darkMode: "fbw_abc_darkmode_v3",
  restSeconds: "fbw_abc_rest_seconds_v3",
  weightLogs: "fbw_abc_weight_logs_v1",
};

const createId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const DEFAULT_TEMPLATES = {
  A: [
    { id: createId(), name: "Przysiad ze sztangą", sets: 4, minReps: 6, maxReps: 8 },
    { id: createId(), name: "Wyciskanie sztangi leżąc", sets: 4, minReps: 6, maxReps: 8 },
    { id: createId(), name: "Wiosłowanie sztangą", sets: 4, minReps: 8, maxReps: 10 },
    { id: createId(), name: "Wyciskanie żołnierskie", sets: 3, minReps: 8, maxReps: 10 },
    { id: createId(), name: "Uginanie ramion ze sztangą", sets: 3, minReps: 10, maxReps: 12 },
  ],
  B: [
    { id: createId(), name: "Martwy ciąg klasyczny", sets: 3, minReps: 5, maxReps: 6 },
    { id: createId(), name: "Wyciskanie hantli skos dodatni", sets: 4, minReps: 8, maxReps: 10 },
    { id: createId(), name: "Ściąganie drążka do klatki", sets: 4, minReps: 8, maxReps: 12 },
    { id: createId(), name: "Wykroki z hantlami", sets: 3, minReps: 10, maxReps: 12 },
    { id: createId(), name: "Prostowanie ramion na wyciągu", sets: 3, minReps: 10, maxReps: 12 },
  ],
  C: [
    { id: createId(), name: "Front squat / hack squat", sets: 4, minReps: 8, maxReps: 10 },
    { id: createId(), name: "Dipy lub wyciskanie wąsko", sets: 4, minReps: 8, maxReps: 10 },
    { id: createId(), name: "Wiosłowanie na maszynie", sets: 4, minReps: 10, maxReps: 12 },
    { id: createId(), name: "Unoszenie bokiem", sets: 3, minReps: 12, maxReps: 15 },
    { id: createId(), name: "Uginanie młotkowe", sets: 3, minReps: 10, maxReps: 12 },
  ],
};

const EXERCISE_LIBRARY = [
  {
    category: "Nogi",
    exercises: [
      "Przysiad ze sztangą",
      "Front squat / hack squat",
      "Martwy ciąg klasyczny",
      "Martwy ciąg rumuński",
      "Suwnica",
      "Wykroki z hantlami",
      "Bułgarskie przysiady",
      "Prostowanie nóg na maszynie",
      "Uginanie nóg leżąc",
      "Wspięcia na palce",
    ],
  },
  {
    category: "Klatka + barki",
    exercises: [
      "Wyciskanie sztangi leżąc",
      "Wyciskanie hantli skos dodatni",
      "Wyciskanie hantli leżąc",
      "Rozpiętki na bramie",
      "Dipy lub wyciskanie wąsko",
      "Wyciskanie żołnierskie",
      "Arnold press",
      "Unoszenie bokiem",
      "Face pull",
    ],
  },
  {
    category: "Plecy",
    exercises: [
      "Wiosłowanie sztangą",
      "Wiosłowanie na maszynie",
      "Wiosłowanie hantlem jednorącz",
      "Ściąganie drążka do klatki",
      "Podciąganie nachwytem",
      "Podciąganie podchwytem",
      "Przyciąganie linki siedząc",
      "Pullover na wyciągu",
    ],
  },
  {
    category: "Ramiona",
    exercises: [
      "Uginanie ramion ze sztangą",
      "Uginanie młotkowe",
      "Uginanie na modlitewniku",
      "Prostowanie ramion na wyciągu",
      "Francuskie wyciskanie leżąc",
      "Wyciskanie francuskie hantlą nad głową",
    ],
  },
];

const EXERCISE_GUIDES = [
  {
    keys: ["przysiad", "front squat", "hack squat"],
    description:
      "Ustaw stopy mniej więcej na szerokość barków i wkręć je lekko w podłoże, żeby ustabilizować kolana oraz biodra. Przed zejściem nabierz powietrza do brzucha, napnij core i utrzymaj neutralne ustawienie kręgosłupa przez cały ruch. Schodź w dół kontrolowanie, prowadząc kolana w linii palców i utrzymując ciężar rozłożony na całej stopie. W dolnej fazie nie rozluźniaj tułowia ani nie podwijaj miednicy na siłę. Wstawaj dynamicznie z mocnym wybiciem z nóg, ale bez odrywania pięt i bez zapadania kolan do środka. Najczęstsze błędy: utrata napięcia brzucha, zbyt szybkie opadanie, zawijanie odcinka lędźwiowego i przenoszenie ciężaru wyłącznie na palce.",
    animation: "squat",
  },
  {
    keys: ["wyciskanie sztangi leżąc", "wyciskanie hantli", "dipy", "wyciskanie wąsko"],
    description:
      "Połóż się stabilnie na ławce, ściągnij łopatki i lekko wypnij klatkę, aby stworzyć solidną pozycję startową. Stopy dociśnij do podłoża i utrzymuj napięcie całego ciała, nie tylko rąk. Opuszczaj ciężar pod pełną kontrolą, kierując łokcie tak, by barki pozostały stabilne i nie uciekały do przodu. Nadgarstki trzymaj możliwie w jednej linii z przedramieniem, bez załamywania ich do tyłu. W fazie wyciskania prowadź ciężar po naturalnym łuku i nie odbijaj go od klatki. W dipach zachowaj kontrolę barków i nie schodź głębiej, niż pozwala komfortowy zakres. Najczęstsze błędy: brak spięcia łopatek, rozluźnione nogi, zadzieranie barków i zbyt szybkie opuszczanie ciężaru.",
    animation: "bench",
  },
  {
    keys: ["wiosłowanie", "ściąganie drążka", "przyciąganie linki", "podciąganie"],
    description:
      "Ustaw tułów stabilnie, napnij brzuch i utrzymuj klatkę piersiową otwartą, aby grzbiet pracował pełnym zakresem. Ruch inicjuj łokciem, nie dłonią — myśl o przyciąganiu ramion do biodra lub w stronę dolnych żeber. W końcowej fazie dopnij łopatki bez szarpania i bez przeprostu w lędźwiach. W podciąganiu zaczynaj od aktywnego zwisu i depresji łopatek, a dopiero potem ciągnij ciało w górę. W ruchach na wyciągu nie odchylaj się nadmiernie i nie pracuj rozpędem. Ciężar opuszczaj wolno, zachowując napięcie pleców. Najczęstsze błędy: bujanie tułowiem, zadzieranie barków, skracanie ruchu i odpuszczanie fazy ekscentrycznej.",
    animation: "row",
  },
  {
    keys: ["martwy ciąg"],
    description:
      "Podejdź do sztangi tak, aby znajdowała się nad środkiem stopy. Zanim oderwiesz ciężar, napnij brzuch, ustaw plecy sztywno i zablokuj barki w stabilnej pozycji. Łap sztangę blisko ciała, dociągnij luz z gryfu i rozpocznij ruch jednoczesną pracą nóg oraz bioder. Sztanga powinna cały czas iść blisko goleni i ud, bez oddalania się od ciała. Na górze stań prosto, ale nie rób agresywnego przeprostu. W drodze w dół kontroluj ruch, odstawiając ciężar po torze zbliżonym do fazy podnoszenia. Najczęstsze błędy: zaokrąglanie pleców, zbyt nisko ustawione biodra, szarpanie sztangi z podłogi i odchylanie się do tyłu na górze.",
    animation: "deadlift",
  },
  {
    keys: ["wyciskanie żołnierskie", "arnold"],
    description:
      "Stań stabilnie, napnij pośladki i brzuch, a żebra trzymaj schowane, żeby ograniczyć przeprost lędźwi. Ciężar prowadź pionowo nad głowę, pozwalając głowie delikatnie cofnąć się podczas mijania twarzy i wrócić pod ciężar na końcu ruchu. Łokcie ustaw tak, by wyciskanie było mocne, ale bez przeciążania barków. Kontroluj fazę opuszczania i nie pozwól, by hantel czy sztanga spadały bez oporu. W Arnold press płynnie rotuj przedramiona, ale bez tracenia napięcia korpusu. Najczęstsze błędy: wyginanie dolnych pleców, wypychanie żeber, brak kontroli przy opuszczaniu i zbyt szeroki tor ruchu.",
    animation: "press",
  },
  {
    keys: ["uginanie", "młotkowe", "modlitewniku"],
    description:
      "Ustaw łokcie blisko tułowia i trzymaj barki nisko, aby izolować pracę bicepsa. Podnoś ciężar płynnie, bez zarzucania biodrami i bez odchylania sylwetki do tyłu. W górnej fazie dopnij biceps, ale nie unoś barków. Faza opuszczania powinna być spokojna i kontrolowana, bo to ona mocno wpływa na jakość bodźca. W modlitewniku pilnuj, by nie tracić napięcia na dole i nie przeprostowywać łokcia. W wersji młotkowej utrzymuj neutralny chwyt przez cały ruch. Najczęstsze błędy: bujanie tułowiem, odklejanie łokci od ciała, skracanie ekscentryki i używanie zbyt dużego ciężaru kosztem techniki.",
    animation: "curl",
  },
  {
    keys: ["prostowanie ramion", "francuskie"],
    description:
      "Ustaw łokcie stabilnie i nie pozwól im nadmiernie rozchodzić się na boki. W ruchach na wyciągu prostuj ramię do pełnego dopięcia tricepsa, a potem wracaj wolno, utrzymując barki w spokojnej pozycji. W ćwiczeniach francuskich kontroluj tor ciężaru i nie opuszczaj go zbyt głęboko, jeśli barki lub łokcie tracą komfort. Nadgarstki staraj się trzymać sztywno, żeby nie przenosić obciążenia na przedramiona. Nie pomagaj sobie tułowiem i nie zmieniaj ćwiczenia w pompę całym ciałem. Najczęstsze błędy: ruch z barku zamiast z łokcia, rozjeżdżające się łokcie, brak kontroli w dole i przeciążanie stawu łokciowego za dużym ciężarem.",
    animation: "press",
  },
  {
    keys: ["unoszenie bokiem", "face pull"],
    description:
      "W unoszeniach bokiem trzymaj lekko ugięte łokcie i prowadź ruch tak, aby bark pracował bez szarpania. Nie unoś ciężaru za wysoko, jeśli powoduje to przejęcie ruchu przez kaptury. Tułów utrzymuj stabilnie, a szyję rozluźnioną. W face pull prowadź dłonie w stronę twarzy lub górnej części czoła, jednocześnie pracując łopatkami i rotacją zewnętrzną barków. Kontroluj powrót i nie pozwól, by linka odciągała Cię do przodu. Najczęstsze błędy: bujanie ciałem, zadzieranie barków, zbyt duży ciężar i chaotyczny tor ruchu.",
    animation: "raise",
  },
  {
    keys: ["wykroki", "bułgarskie"],
    description:
      "Ustaw się stabilnie i napnij brzuch przed rozpoczęciem ruchu. Wykonaj krok lub ustaw nogę zakroczną tak, aby zachować równowagę i swobodnie kontrolować zejście. Schodź w dół płynnie, pilnując, by kolano nogi pracującej prowadziło się zgodnie z ustawieniem stopy. Tułów utrzymuj możliwie stabilnie — lekki pochył jest w porządku, ale bez zapadania się w odcinku lędźwiowym. Wracaj do góry mocnym wybiciem z nogi wykrocznej / przedniej, bez odbijania i bez utraty kontroli. Najczęstsze błędy: chwianie sylwetką, zbyt krótki krok, zapadanie kolana do środka oraz przenoszenie większości pracy na nogę zakroczną.",
    animation: "lunge",
  },
];

const STRETCHING_EXERCISES = [
  {
    id: createId(),
    name: "Rozciąganie klatki przy framudze",
    duration: "2 x 30–45 s / strona",
    description:
      "Oprzyj przedramię o framugę, ustaw łokieć nieco poniżej barku i delikatnie skręć tułów od ręki. Trzymaj żebra schowane i nie wypychaj barku w przód. Pogłębiaj zakres tylko do umiarkowanego napięcia i utrzymuj spokojny oddech.",
  },
  {
    id: createId(),
    name: "Rozciąganie najszerszego grzbietu przy ławce",
    duration: "2 x 30–40 s",
    description:
      "Oprzyj dłonie o ławkę lub box, cofnij biodra i wydłuż linię rąk oraz boków tułowia. Głowę trzymaj neutralnie, a dolne plecy stabilnie. Szukaj rozciągania pod pachą i po bokach grzbietu, a nie przeciążenia barku.",
  },
  {
    id: createId(),
    name: "Rozciąganie pośladka siedząc",
    duration: "2 x 30–45 s / strona",
    description:
      "Usiądź prosto, oprzyj kostkę jednej nogi na kolanie drugiej i pochyl się z biodra przy długim kręgosłupie. Nie zaokrąglaj pleców i nie wciskaj kolana siłą. Napięcie powinno pojawić się głównie w pośladku oraz zewnętrznej części biodra.",
  },
  {
    id: createId(),
    name: "Rozciąganie zginaczy biodra w klęku",
    duration: "2 x 30–45 s / strona",
    description:
      "Uklęknij jedną nogą, podwiń miednicę i przesuń biodra lekko w przód. Nie wyginaj lędźwi i nie nadrabiaj ruchem tułowia. Szukaj napięcia z przodu biodra nogi zakrocznej, utrzymując aktywny pośladek po stronie rozciąganej.",
  },
  {
    id: createId(),
    name: "Tył uda w siadzie / skłon z prostymi plecami",
    duration: "2 x 30–40 s / strona",
    description:
      "Wyprostuj nogę, ustaw palce stopy aktywnie do siebie i pochyl się z biodra, nie z odcinka lędźwiowego. Plecy trzymaj długie, barki opuszczone, a ruch prowadź spokojnie. Rozciąganie powinno być odczuwalne w tylnej części uda i ewentualnie łydce.",
  },
  {
    id: createId(),
    name: "Rozciąganie czworogłowego stojąc",
    duration: "2 x 25–30 s / strona",
    description:
      "Złap stopę za sobą, złącz kolana i delikatnie podwiń miednicę. Nie wypychaj żeber i nie odchylaj się mocno do tyłu. Jeśli trzeba, podeprzyj się ściany lub ławki dla zachowania stabilności.",
  },
  {
    id: createId(),
    name: "Rozciąganie łydki przy ścianie",
    duration: "2 x 25–30 s / strona",
    description:
      "Oprzyj dłonie o ścianę, ustaw jedną nogę z tyłu i dociśnij piętę do podłoża. Nie skręcaj stopy na zewnątrz i trzymaj biodra ustawione prosto. Możesz lekko zmienić ugięcie kolana, by poczuć inną część łydki.",
  },
  {
    id: createId(),
    name: "Rozciąganie barków przez klatkę",
    duration: "2 x 25–30 s / strona",
    description:
      "Przyciągnij prostą rękę przez klatkę drugą dłonią, nie unosząc barku do ucha. Łopatkę trzymaj stabilnie, szyję rozluźnij i nie skręcaj całego tułowia. Napięcie powinno pojawić się w tylnej części barku i górze pleców.",
  },
  {
    id: createId(),
    name: "Pozycja dziecka z wydłużeniem boków",
    duration: "2 x 30–40 s",
    description:
      "Usiądź biodrami na piętach, wyciągnij ręce daleko do przodu i wydłuż kręgosłup. Następnie przesuń dłonie lekko w jedną stronę, by mocniej rozciągnąć przeciwległy bok ciała. Oddychaj głęboko do żeber i nie spiesz się z ruchem.",
  },
  {
    id: createId(),
    name: "Rotacja odcinka piersiowego w leżeniu bokiem",
    duration: "2 x 6–8 powt. / strona",
    description:
      "Połóż się na boku z ugiętymi kolanami, dłonie złączone przed sobą. Otwieraj górną rękę i rotuj klatkę piersiową, zostawiając biodra możliwie nieruchomo. Ruch wykonuj płynnie, bez szarpania i bez bólu w barku.",
  },
  {
    id: createId(),
    name: "Rozluźnienie przedramion i nadgarstków",
    duration: "2 x 20–25 s / ustawienie",
    description:
      "Wyprostuj ramię przed sobą i delikatnie odciągnij dłoń palcami w dół, a potem w górę. Nie dociągaj do bólu. To dobre uzupełnienie po ćwiczeniach z dużą pracą chwytu, takich jak martwy ciąg, wiosłowania i podciąganie.",
  },
];

const WARMUP_EXERCISES = {
  A: [
    {
      id: createId(),
      name: "3–5 minut lekkiego cardio",
      duration: "3–5 min",
      description:
        "Bieżnia, rower, orbitrek lub szybki marsz. Celem jest lekkie podniesienie temperatury ciała, pobudzenie krążenia i wejście w trening bez zmęczenia.",
    },
    {
      id: createId(),
      name: "Mobilizacja kostek i bioder",
      duration: "1–2 rundy",
      description:
        "Mobilizacja stawu skokowego przy ścianie, pogłębiony przysiad z trzymaniem i spokojne krążenia bioder. To poprawia zejście w przysiadzie i ustawienie kolan oraz miednicy.",
    },
    {
      id: createId(),
      name: "Glute bridge + brace",
      duration: "2 x 10–12",
      description:
        "Aktywuj pośladki i połącz to z napięciem brzucha. Po każdym powtórzeniu złap krótki oddech do brzucha, żeby lepiej ustabilizować tułów przed przysiadem i wyciskaniem.",
    },
    {
      id: createId(),
      name: "Band pull-aparts / face pull gumą",
      duration: "2 x 12–15",
      description:
        "Lekka aktywacja łopatek i tylnej części barków przed wyciskaniem oraz wiosłowaniem. Ruch ma zostać płynny i bez unoszenia barków do uszu.",
    },
    {
      id: createId(),
      name: "Goblet squat z pauzą",
      duration: "1–2 x 6–8",
      description:
        "Lekka seria techniczna, która poprawia tor ruchu, otwiera biodra i pozwala poczuć stabilną pozycję dolną przed głównym przysiadem.",
    },
    {
      id: createId(),
      name: "Serie rampujące do przysiadu i wyciskania",
      duration: "2–4 serie",
      description:
        "Wchodź stopniowo do ciężaru roboczego małą liczbą powtórzeń. Rozgrzewka ma przygotować technikę i układ nerwowy, a nie zabrać siłę na serie właściwe.",
    },
  ],
  B: [
    {
      id: createId(),
      name: "3–5 minut lekkiego cardio",
      duration: "3–5 min",
      description:
        "Lekka aktywność ogólna przed martwym ciągiem i górą ciała. Tempo powinno rozgrzać ciało, ale nie wywoływać zadyszki.",
    },
    {
      id: createId(),
      name: "Cat-camel + oddech brzuszny 360°",
      duration: "1–2 min",
      description:
        "Kilka płynnych przejść przez zgięcie i wyprost kręgosłupa oraz 3–4 głębsze oddechy do brzucha i boków tułowia. Pomaga poczuć pozycję neutralną przed hinge i martwym ciągiem.",
    },
    {
      id: createId(),
      name: "Hip hinge drill + lekki RDL",
      duration: "2 x 8–10 + 1–2 lekkie serie",
      description:
        "Ćwicz zawias biodrowy bez zaokrąglania pleców, a potem przejdź do lekkiego RDL albo samego wzorca z kijem. To przypomina tor ruchu i ustawienie bioder.",
    },
    {
      id: createId(),
      name: "Aktywacja najszerszych i łopatek",
      duration: "2 x 10–12",
      description:
        "Lekki pulldown gumą, depresja łopatek na drążku lub prostowanie ramion z gumą. Chodzi o poczucie napięcia pleców jeszcze przed pierwszą serią ciągnięcia.",
    },
    {
      id: createId(),
      name: "Dead bug / bird-dog pod stabilizację",
      duration: "1–2 x 6–8 / strona",
      description:
        "Krótka aktywacja brzucha i stabilizacji centralnej, żeby łatwiej utrzymać napięcie podczas martwego ciągu i wiosłowania.",
    },
    {
      id: createId(),
      name: "Mobilizacja obręczy barkowej i klatki",
      duration: "1–2 rundy",
      description:
        "Krążenia barków, lekkie otwarcie klatki i aktywacja łopatek przygotują wyciskanie skos dodatni oraz pracę na plecy bez sztywności w górze ciała.",
    },
    {
      id: createId(),
      name: "Serie rampujące do martwego ciągu i wyciskania skos",
      duration: "2–4 serie",
      description:
        "Dochodź stopniowo do ciężaru roboczego z małą liczbą powtórzeń. Najpierw zadbaj o napięcie brzucha i bliskość sztangi przy nodze, potem dokładaj ciężar.",
    },
  ],
  C: [
    {
      id: createId(),
      name: "3–5 minut lekkiego cardio",
      duration: "3–5 min",
      description:
        "Szybki marsz lub rower, żeby podnieść temperaturę ciała przed front squat / hack squat, dipami i akcesoriami barkowymi.",
    },
    {
      id: createId(),
      name: "Mobilizacja odcinka piersiowego i barków",
      duration: "1–2 rundy",
      description:
        "Rotacje odcinka piersiowego, krążenia barków, lekkie otwarcie klatki i aktywacja łopatek. To poprawia komfort dipów, wyciskania wąsko i unoszeń bokiem.",
    },
    {
      id: createId(),
      name: "Mobilizacja kolan i bioder pod nogi",
      duration: "1–2 rundy",
      description:
        "Lekki split squat, przysiad z pauzą i spokojne zejścia bez ciężaru poprawią kontrolę kolana i ustawienie bioder przed ćwiczeniami dominującymi na kolano.",
    },
    {
      id: createId(),
      name: "Aktywacja rotatorów i barków",
      duration: "2 x 12–15",
      description:
        "External rotation gumą, lekkie face pull albo unoszenia bokiem na małym oporze. Ma przygotować barki do wyciskania i akcesoriów bez zbędnego zmęczenia.",
    },
    {
      id: createId(),
      name: "Split squat hold / step-up bez ciężaru",
      duration: "2 x 20–25 s / strona lub 2 x 6–8",
      description:
        "Krótka aktywacja nóg i stabilizacji miednicy przed hack squatem, front squatem i pracą unilateralną. Dobrze budzi pośladek i czworogłowy.",
    },
    {
      id: createId(),
      name: "Scap push-up lub pompka na kolanach techniczna",
      duration: "1–2 x 8–10",
      description:
        "Pomaga poczuć ustawienie łopatek i stabilizację barków przed dipami albo wyciskaniem wąsko.",
    },
    {
      id: createId(),
      name: "Serie rampujące do pierwszych 2 ćwiczeń",
      duration: "2–4 serie",
      description:
        "Wchodź krok po kroku na ciężar roboczy i trzymaj perfekcyjny tor ruchu. Jeśli nadal czujesz sztywność, dołóż jedną dodatkową serię przygotowawczą zamiast agresywnie zwiększać ciężar.",
    },
  ],
};

const tabs = [
  { id: "workout", label: "Trening", icon: Dumbbell },
  { id: "warmup", label: "Rozgrzewka", icon: Flame },
  { id: "stretch", label: "Stretch", icon: PersonStanding },
  { id: "weight", label: "Waga", icon: Activity },
  { id: "history", label: "Historia", icon: CalendarDays },
  { id: "charts", label: "Wykresy", icon: LineChartIcon },
  { id: "library", label: "Katalog", icon: Search },
  { id: "settings", label: "Ustawienia", icon: Settings },
];

function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

function todayKey(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function prettyDate(dateString) {
  return new Date(dateString).toLocaleDateString("pl-PL", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getSortableTimestamp(item) {
  return item?.updatedAt || item?.createdAt || item?.date || "";
}

function nextWorkoutType(lastType) {
  if (!lastType) return "A";
  if (lastType === "A") return "B";
  if (lastType === "B") return "C";
  return "A";
}

function normalizeName(name = "") {
  return name.toLowerCase().trim();
}

function getGuideObject(name) {
  const normalized = normalizeName(name);
  return (
    EXERCISE_GUIDES.find((item) => item.keys.some((key) => normalized.includes(key))) || {
      description:
        "Utrzymuj stabilny korpus, pełną kontrolę fazy opuszczania i wykonuj ruch w bezbolesnym zakresie. Dobierz ciężar tak, aby technika pozostała czysta od pierwszej do ostatniej serii.",
      animation: "generic",
    }
  );
}

function compoundJump(name) {
  const n = normalizeName(name);
  const strong = [
    "przysiad",
    "martwy",
    "wyciskanie",
    "wiosłowanie",
    "front squat",
    "hack squat",
    "dipy",
    "ściąganie",
  ];
  return strong.some((k) => n.includes(k)) ? 5 : 2.5;
}

function formatKg(num) {
  const n = Number(num) || 0;
  return Number.isInteger(n) ? `${n} kg` : `${n.toFixed(1)} kg`;
}

function formatSignedKg(num) {
  const n = Number(num);
  if (!Number.isFinite(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return Number.isInteger(n) ? `${sign}${n} kg` : `${sign}${n.toFixed(1)} kg`;
}

function getTopWeight(exercise) {
  const values = (exercise.setWeights || []).map((v) => Number(v) || 0);
  return values.length ? Math.max(...values, 0) : Number(exercise.weight) || 0;
}

function calculateVolume(exercise) {
  const weights = exercise.setWeights || [];
  return (exercise.repsDone || []).reduce(
    (sum, reps, idx) => sum + (Number(weights[idx]) || 0) * (Number(reps) || 0),
    0
  );
}

function getExerciseStatus(exercise) {
  const pairs = (exercise.repsDone || [])
    .map((reps, idx) => ({
      reps: Number(reps) || 0,
      weight: Number(exercise.setWeights?.[idx]) || 0,
    }))
    .filter((set) => set.reps > 0 || set.weight > 0);

  if (!pairs.length) {
    return { type: "none", label: "Brak danych", icon: null, suggestionWeights: null, topSuggestion: null };
  }

  const allAtUpper = pairs.every((set) => set.reps >= exercise.maxReps && set.reps > 0);
  const anyBelowLower = pairs.some((set) => set.reps > 0 && set.reps < exercise.minReps);
  const jump = compoundJump(exercise.name);

  if (allAtUpper) {
    const suggestionWeights = (exercise.setWeights || []).map((weight) => {
      const n = Number(weight) || 0;
      return n > 0 ? n + jump : 0;
    });
    return {
      type: "progress",
      label: "Progres",
      icon: CheckCircle2,
      suggestionWeights,
      topSuggestion: Math.max(...suggestionWeights, 0),
    };
  }

  if (anyBelowLower) {
    return { type: "regress", label: "Regres", icon: XCircle, suggestionWeights: null, topSuggestion: null };
  }

  return { type: "stagnation", label: "Stagnacja", icon: TriangleAlert, suggestionWeights: null, topSuggestion: null };
}

function getStatusStyles(type) {
  switch (type) {
    case "progress":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20";
    case "regress":
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20";
    case "stagnation":
      return "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20";
    default:
      return "bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20";
  }
}

function getSetProgressMeta(exercise, setIdx) {
  const reps = Number(exercise.repsDone?.[setIdx]) || 0;
  const weight = Number(exercise.setWeights?.[setIdx]) || 0;
  const done = !!exercise.done?.[setIdx];

  if (!reps && !weight) {
    return {
      card: "bg-slate-50 border-slate-200 dark:bg-slate-800 dark:border-slate-700",
      badge: "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
      label: "Brak danych",
    };
  }

  if (done && reps >= exercise.maxReps) {
    return {
      card: "bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30",
      badge: "bg-emerald-500 text-white",
      label: "Progres",
    };
  }

  if (done && reps < exercise.minReps) {
    return {
      card: "bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/30",
      badge: "bg-rose-500 text-white",
      label: "Za mało",
    };
  }

  if (done) {
    return {
      card: "bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30",
      badge: "bg-amber-500 text-white",
      label: "W zakresie",
    };
  }

  return {
    card: "bg-indigo-50 border-indigo-200 dark:bg-indigo-500/10 dark:border-indigo-500/30",
    badge: "bg-indigo-500 text-white",
    label: "W trakcie",
  };
}

function ensureArrayLength(arr, len, fillValue = "") {
  return Array.from({ length: len }, (_, i) => arr?.[i] ?? fillValue);
}

function createDraftFromTemplate(template, logs, dateKey) {
  return template.map((exercise) => {
    const last = [...logs]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .flatMap((log) => log.exercises.map((ex) => ({ ...ex, date: log.date })))
      .find((ex) => normalizeName(ex.name) === normalizeName(exercise.name) && ex.date !== dateKey);

    const sets = exercise.sets;
    const legacyWeight = last?.weight ?? "";
    const rememberedWeights = Array.isArray(last?.lastSetWeights)
      ? last.lastSetWeights
      : Array.isArray(last?.setWeights)
      ? last.setWeights
      : null;

    const lastSetWeights = rememberedWeights
      ? ensureArrayLength(rememberedWeights, sets, "")
      : Array.from({ length: sets }, () => legacyWeight);

    return {
      ...exercise,
      setWeights: [...lastSetWeights],
      lastSetWeights,
      repsDone: Array.from({ length: sets }, () => ""),
      done: Array.from({ length: sets }, () => false),
      note: "",
      showInfo: false,
    };
  });
}

function mergeDraftWithSaved(template, saved) {
  return template.map((exercise) => {
    const found = saved?.exercises?.find((ex) => normalizeName(ex.name) === normalizeName(exercise.name));
    const sets = exercise.sets;
    const fallbackWeight = found?.weight ?? "";

    return {
      ...exercise,
      setWeights: Array.isArray(found?.setWeights)
        ? ensureArrayLength(found.setWeights, sets, "")
        : Array.from({ length: sets }, () => fallbackWeight),
      lastSetWeights: Array.isArray(found?.lastSetWeights)
        ? ensureArrayLength(found.lastSetWeights, sets, "")
        : Array.isArray(found?.setWeights)
        ? ensureArrayLength(found.setWeights, sets, "")
        : Array.from({ length: sets }, () => fallbackWeight),
      repsDone: ensureArrayLength(found?.repsDone, sets, ""),
      done: ensureArrayLength(found?.done, sets, false),
      note: found?.note ?? "",
      showInfo: false,
    };
  });
}

function ExerciseAnimation({ type }) {
  const wrapper =
    "relative h-32 overflow-hidden rounded-2xl border border-slate-200/70 bg-gradient-to-br from-slate-50 to-slate-100 dark:border-slate-700 dark:from-slate-900 dark:to-slate-800";
  const bar = "absolute left-1/2 h-2 -translate-x-1/2 rounded-full bg-indigo-500";
  const joint = "absolute rounded-full bg-slate-900 dark:bg-white";
  const limb = "absolute rounded-full bg-slate-400 dark:bg-slate-500";

  if (type === "bench") {
    return (
      <div className={wrapper}>
        <div className="absolute bottom-6 left-1/2 h-3 w-24 -translate-x-1/2 rounded-full bg-slate-300 dark:bg-slate-700" />
        <motion.div
          animate={{ y: [0, 22, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className={`${bar} top-6 w-28`}
        >
          <div className="absolute -left-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
          <div className="absolute -right-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
        </motion.div>
        <div className={`${joint} bottom-10 left-1/2 h-4 w-4 -translate-x-1/2`} />
        <div className={`${limb} bottom-12 left-[42%] h-2 w-12 rotate-[25deg]`} />
        <div className={`${limb} bottom-12 right-[42%] h-2 w-12 -rotate-[25deg]`} />
      </div>
    );
  }

  if (type === "squat") {
    return (
      <div className={wrapper}>
        <motion.div
          animate={{ y: [0, 18, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute left-1/2 top-4 -translate-x-1/2"
        >
          <div className={`${bar} top-2 w-24`} />
          <div className={`${joint} absolute left-1/2 top-6 h-5 w-5 -translate-x-1/2`} />
          <div className={`${limb} absolute left-1/2 top-11 h-12 w-2 -translate-x-1/2`} />
          <div className={`${limb} absolute left-[calc(50%-2px)] top-20 h-2 w-12 -rotate-[28deg] origin-left`} />
          <div className={`${limb} absolute left-[calc(50%+2px)] top-20 h-2 w-12 rotate-[28deg] origin-left`} />
          <div className={`${limb} absolute left-[calc(50%-38px)] top-[100px] h-2 w-12 rotate-[20deg] origin-right`} />
          <div className={`${limb} absolute left-[calc(50%+2px)] top-[100px] h-2 w-12 -rotate-[20deg] origin-left`} />
        </motion.div>
      </div>
    );
  }

  if (type === "deadlift") {
    return (
      <div className={wrapper}>
        <div className="absolute bottom-5 left-5 right-5 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        <motion.div
          animate={{ y: [14, -6, 14] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute left-1/2 bottom-6 -translate-x-1/2"
        >
          <div className="absolute left-1/2 bottom-12 h-5 w-5 -translate-x-1/2 rounded-full bg-slate-900 dark:bg-white" />
          <div className="absolute left-1/2 bottom-2 h-11 w-2 -translate-x-1/2 rounded-full bg-slate-400 dark:bg-slate-500" />
          <div className="absolute left-[calc(50%-2px)] bottom-6 h-2 w-10 -rotate-[35deg] origin-right rounded-full bg-slate-400 dark:bg-slate-500" />
          <div className="absolute left-[calc(50%+2px)] bottom-6 h-2 w-10 rotate-[35deg] origin-left rounded-full bg-slate-400 dark:bg-slate-500" />
          <div className={`${bar} bottom-0 w-24`}>
            <div className="absolute -left-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
            <div className="absolute -right-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
          </div>
        </motion.div>
      </div>
    );
  }

  if (type === "row") {
    return (
      <div className={wrapper}>
        <div className="absolute left-1/2 top-7 h-5 w-5 -translate-x-1/2 rounded-full bg-slate-900 dark:bg-white" />
        <div className="absolute left-1/2 top-12 h-12 w-2 -translate-x-1/2 rounded-full bg-slate-400 dark:bg-slate-500" />
        <motion.div
          animate={{ x: [-16, 14, -16] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute left-1/2 top-16 -translate-x-1/2"
        >
          <div className={`${bar} top-0 w-20`}>
            <div className="absolute -left-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
            <div className="absolute -right-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
          </div>
        </motion.div>
      </div>
    );
  }

  if (type === "press") {
    return (
      <div className={wrapper}>
        <motion.div
          animate={{ y: [18, 0, 18] }}
          transition={{ repeat: Infinity, duration: 1.7, ease: "easeInOut" }}
          className="absolute left-1/2 top-6 -translate-x-1/2"
        >
          <div className={`${joint} absolute left-1/2 top-2 h-5 w-5 -translate-x-1/2`} />
          <div className={`${limb} absolute left-1/2 top-8 h-12 w-2 -translate-x-1/2`} />
          <div className={`${bar} top-0 w-24`}>
            <div className="absolute -left-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
            <div className="absolute -right-2 -top-1 h-4 w-4 rounded-full bg-indigo-500/80" />
          </div>
        </motion.div>
      </div>
    );
  }

  if (type === "curl") {
    return (
      <div className={wrapper}>
        <div className={`${joint} absolute left-1/2 top-8 h-5 w-5 -translate-x-1/2`} />
        <div className={`${limb} absolute left-1/2 top-14 h-10 w-2 -translate-x-1/2`} />
        <motion.div
          animate={{ rotate: [-20, 35, -20] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
          className="absolute left-1/2 top-[72px] h-2 w-20 origin-left rounded-full bg-indigo-500"
        />
      </div>
    );
  }

  if (type === "raise") {
    return (
      <div className={wrapper}>
        <div className={`${joint} absolute left-1/2 top-8 h-5 w-5 -translate-x-1/2`} />
        <div className={`${limb} absolute left-1/2 top-13 h-12 w-2 -translate-x-1/2`} />
        <motion.div
          animate={{ rotate: [0, 55, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute left-[calc(50%-2px)] top-16 h-2 w-16 origin-right rounded-full bg-indigo-500"
        />
        <motion.div
          animate={{ rotate: [0, -55, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute left-[calc(50%+2px)] top-16 h-2 w-16 origin-left rounded-full bg-indigo-500"
        />
      </div>
    );
  }

  if (type === "lunge") {
    return (
      <div className={wrapper}>
        <motion.div
          animate={{ x: [-8, 8, -8] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="absolute left-1/2 top-6 -translate-x-1/2"
        >
          <div className={`${joint} absolute left-1/2 top-2 h-5 w-5 -translate-x-1/2`} />
          <div className={`${limb} absolute left-1/2 top-8 h-12 w-2 -translate-x-1/2`} />
          <div className={`${limb} absolute left-[calc(50%-2px)] top-[72px] h-2 w-16 -rotate-[28deg] origin-right`} />
          <div className={`${limb} absolute left-[calc(50%+2px)] top-[88px] h-2 w-16 -rotate-[4deg] origin-left`} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className={wrapper}>
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <Dumbbell className="text-indigo-500" size={36} />
      </motion.div>
    </div>
  );
}

function ExerciseLibrarySheet({ open, onClose, onPick, selectedNames }) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filteredCategories = useMemo(() => {
    const q = normalizeName(query);
    return EXERCISE_LIBRARY.map((group) => ({
      ...group,
      exercises: group.exercises.filter((name) => !q || normalizeName(name).includes(q)),
    })).filter((group) => group.exercises.length);
  }, [query]);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 260 }}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-3xl rounded-t-[32px] border border-slate-200/80 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-950"
            style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
          >
            <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-slate-300 dark:bg-slate-700" />
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Katalog ćwiczeń</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Najpopularniejsze ćwiczenia do szybkiego dodania do planu.</p>
              </div>
              <button
                onClick={onClose}
                className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mb-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-900">
              <Search size={16} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Szukaj ćwiczenia..."
                className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-white"
              />
            </div>

            <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
              {filteredCategories.map((group) => (
                <div key={group.category}>
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{group.category}</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {group.exercises.map((name) => {
                      const alreadyAdded = selectedNames.has(normalizeName(name));
                      return (
                        <button
                          key={name}
                          onClick={() => onPick(name)}
                          disabled={alreadyAdded}
                          className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                            alreadyAdded
                              ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                              : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>{name}</span>
                            {alreadyAdded ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Plus size={16} className="text-slate-400" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function ExerciseLibraryTab({ selectedNames, planNames, onPickCurrent, onPickPlan, onOpenWorkout }) {
  const [query, setQuery] = useState("");
  const [openGuides, setOpenGuides] = useState({});

  const filteredCategories = useMemo(() => {
    const q = normalizeName(query);
    return EXERCISE_LIBRARY.map((group) => ({
      ...group,
      exercises: group.exercises.filter((name) => !q || normalizeName(name).includes(q)),
    })).filter((group) => group.exercises.length);
  }, [query]);

  return (
    <div className="space-y-4 pb-28">
      <div className="rounded-[28px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:rounded-[32px]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Katalog ćwiczeń</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Dodawaj ćwiczenia do bieżącego treningu lub bezpośrednio do planu A, B albo C.
            </p>
          </div>
          <button
            onClick={onOpenWorkout}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
          >
            <Dumbbell size={16} /> Wróć do treningu
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-900">
          <Search size={16} className="text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj ćwiczenia..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-white"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredCategories.map((group) => (
          <div
            key={group.category}
            className="rounded-[28px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 sm:rounded-[32px]"
          >
            <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {group.category}
            </div>

            <div className="space-y-2.5">
              {group.exercises.map((name) => {
                const normalized = normalizeName(name);
                const inCurrent = selectedNames.has(normalized);
                const inPlanA = planNames.A.has(normalized);
                const inPlanB = planNames.B.has(normalized);
                const inPlanC = planNames.C.has(normalized);
                const guide = getGuideObject(name);
                const showGuide = !!openGuides[normalized];

                return (
                  <div
                    key={name}
                    className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 max-w-full flex-1">
                        <div className="flex items-start gap-2">
                          <div className="min-w-0 flex-1 font-medium text-slate-900 dark:text-white">{name}</div>
                          <button
                            onClick={() => setOpenGuides((prev) => ({ ...prev, [normalized]: !prev[normalized] }))}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-500/10 text-indigo-600 transition hover:scale-95 active:scale-95 dark:text-indigo-300"
                            title="Informacja o ćwiczeniu"
                          >
                            <Info size={15} />
                          </button>
                        </div>

                        {showGuide ? (
                          <div className="mt-2 rounded-2xl bg-indigo-500/10 p-3 text-xs leading-5 text-indigo-900 dark:text-indigo-100">
                            {guide.description}
                          </div>
                        ) : null}

                        <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                          {inCurrent ? (
                            <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                              Jest w treningu
                            </span>
                          ) : null}
                          {inPlanA ? (
                            <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 font-semibold text-indigo-700 dark:text-indigo-300">Plan A</span>
                          ) : null}
                          {inPlanB ? (
                            <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 font-semibold text-indigo-700 dark:text-indigo-300">Plan B</span>
                          ) : null}
                          {inPlanC ? (
                            <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 font-semibold text-indigo-700 dark:text-indigo-300">Plan C</span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 lg:justify-end">
                        <button
                          onClick={() => onPickCurrent(name)}
                          disabled={inCurrent}
                          className={`inline-flex min-h-10 items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                            inCurrent
                              ? "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600"
                              : "bg-emerald-600 text-white hover:opacity-90"
                          }`}
                        >
                          {inCurrent ? <CheckCircle2 size={14} /> : <Plus size={14} />} Do treningu
                        </button>

                        {(["A", "B", "C"]).map((planId) => {
                          const alreadyInPlan = planId === "A" ? inPlanA : planId === "B" ? inPlanB : inPlanC;
                          return (
                            <button
                              key={planId}
                              onClick={() => onPickPlan(planId, name)}
                              disabled={alreadyInPlan}
                              className={`inline-flex min-h-10 items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                                alreadyInPlan
                                  ? "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600"
                                  : "bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300"
                              }`}
                            >
                              {alreadyInPlan ? <CheckCircle2 size={14} /> : <Plus size={14} />} Do planu {planId}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeightView({ latestWeightEntry, latestTodayWeightEntry, weightLogs, bodyWeightStats, saveWeightEntry, deleteWeightEntry }) {
  const [weightInput, setWeightInput] = useState(latestWeightEntry?.weight ? String(latestWeightEntry.weight) : "");

  useEffect(() => {
    setWeightInput(latestWeightEntry?.weight ? String(latestWeightEntry.weight) : "");
  }, [latestWeightEntry?.date, latestWeightEntry?.weight]);

  const chartData = useMemo(() => {
    const sorted = [...weightLogs].sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1));
    if (!sorted.length) return [];

    const points = sorted.map((entry, index) => ({
      rawDate: entry.date,
      sortableTs: getSortableTimestamp(entry),
      label: new Date(getSortableTimestamp(entry) || entry.date).toLocaleDateString("pl-PL", {
        day: "2-digit",
        month: "2-digit",
      }),
      fullDate: new Date(getSortableTimestamp(entry) || entry.date).toLocaleString("pl-PL", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      weight: Number(entry.weight) || 0,
      index,
    }));

    const movingAverageWindow = 7;
    const xs = points.map((p) => p.index);
    const ys = points.map((p) => p.weight);
    const meanX = xs.reduce((sum, v) => sum + v, 0) / xs.length;
    const meanY = ys.reduce((sum, v) => sum + v, 0) / ys.length;
    const numerator = xs.reduce((sum, x, idx) => sum + (x - meanX) * (ys[idx] - meanY), 0);
    const denominator = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0);
    const slope = denominator ? numerator / denominator : 0;
    const intercept = meanY - slope * meanX;

    return points.map((point, idx, arr) => {
      const start = Math.max(0, idx - movingAverageWindow + 1);
      const windowSlice = arr.slice(start, idx + 1);
      const avg = windowSlice.reduce((sum, item) => sum + item.weight, 0) / windowSlice.length;

      return {
        ...point,
        movingAvg: Number(avg.toFixed(2)),
        trend: Number((intercept + slope * point.index).toFixed(2)),
      };
    });
  }, [weightLogs]);

  const recentWeightLogs = useMemo(
    () => [...weightLogs].sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1)).slice(0, 12),
    [weightLogs]
  );

  return (
    <div className="space-y-4 pb-28">
      <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <Activity size={18} />
          <h2 className="text-xl font-bold">Masa ciała</h2>
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Zapisuj wagę, śledź średnią kroczącą z ostatnich 7 pomiarów i obserwuj trend całościowy na wykresie.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,auto]">
          <div>
            <div className="mb-2 text-xs text-slate-500 dark:text-slate-400">Aktualna waga</div>
            <div className="grid grid-cols-[1fr,72px] gap-2">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                min={0}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="np. 82.4"
                className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-lg font-semibold text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <div className="grid h-12 place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                kg
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => saveWeightEntry(weightInput, "new")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
            >
              <Save size={16} /> Zapisz jako nowy
            </button>
            <button
              onClick={() => saveWeightEntry(weightInput, "edit")}
              disabled={!latestTodayWeightEntry}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Pencil size={16} /> Edytuj ostatni z dziś
            </button>
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Ostatni zapis: {latestWeightEntry ? `${prettyDate(latestWeightEntry.date)} · ${formatKg(latestWeightEntry.weight)}` : "brak pomiarów"}
        </div>
        {latestTodayWeightEntry ? (
          <div className="mt-2 text-xs text-indigo-600 dark:text-indigo-300">
            Dzisiejszy ostatni wpis: {formatKg(latestTodayWeightEntry.weight)}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Aktualna waga" value={bodyWeightStats.current != null ? formatKg(bodyWeightStats.current) : "—"} helper="ostatni zapis" />
        <StatCard title="Zmiana vs poprzedni" value={bodyWeightStats.deltaPrev != null ? formatSignedKg(bodyWeightStats.deltaPrev) : "—"} helper="ostatni pomiar" />
        <StatCard title="Średnia / 7 dni" value={bodyWeightStats.avg7 != null ? formatKg(bodyWeightStats.avg7) : "—"} helper="uśredniona masa" />
        <StatCard title="Trend całościowy" value={bodyWeightStats.totalChange != null ? formatSignedKg(bodyWeightStats.totalChange) : "—"} helper="od pierwszego wpisu" />
      </div>

      <div className="grid gap-4 md:grid-cols-[1.35fr,0.65fr]">
        <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Wykres masy ciała</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Zielona linia = pomiar, niebieska = średnia krocząca z 7 ostatnich wpisów, fioletowa = linia trendu.
          </p>
          <div className="mt-4 h-80 rounded-2xl bg-slate-50 p-2 dark:bg-slate-800">
            {chartData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#64748b" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit=" kg" domain={["auto", "auto"]} />
                  <Tooltip
                    formatter={(value, name) => [formatKg(value), name === "weight" ? "Masa ciała" : name === "movingAvg" ? "Średnia krocząca" : "Linia trendu"]}
                    labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="weight" name="Pomiar" stroke="#16a34a" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="movingAvg" name="Średnia krocząca" stroke="#2563eb" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="trend" name="Trend line" stroke="#7c3aed" strokeWidth={2} dot={false} strokeDasharray="6 4" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-center text-sm text-slate-500 dark:text-slate-400">
                Zapisz pierwszy pomiar, aby zobaczyć progres masy ciała.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Zakres pomiarów</h3>
            <div className="mt-4 grid gap-3">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Najniższa waga</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{bodyWeightStats.min != null ? formatKg(bodyWeightStats.min) : "—"}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Najwyższa waga</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{bodyWeightStats.max != null ? formatKg(bodyWeightStats.max) : "—"}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Liczba wpisów</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{bodyWeightStats.entries}</div>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <CalendarDays size={18} />
              <h3 className="text-lg font-bold">Ostatnie pomiary</h3>
            </div>
            <div className="mt-4 space-y-2">
              {recentWeightLogs.map((entry) => (
                <div
                  key={entry.id || `${entry.date}-${entry.createdAt || ""}`}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-3 text-sm dark:bg-slate-800"
                >
                  <div className="min-w-0">
                    <div className="text-slate-600 dark:text-slate-300">{prettyDate(entry.date)}</div>
                    <div className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                      {entry.createdAt || entry.updatedAt ? new Date(entry.updatedAt || entry.createdAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }) : ""}
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{formatKg(entry.weight)}</span>
                    <button
                      onClick={() => deleteWeightEntry(entry.id)}
                      className="grid h-9 w-9 place-items-center rounded-xl bg-rose-500/10 text-rose-600 transition hover:bg-rose-500/20 active:scale-95"
                      title="Usuń wpis"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {!weightLogs.length ? (
                <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Brak zapisanych pomiarów.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SetRow({ exercise, setIdx, onSetWeightChange, onRepChange, onDoneToggle, onBumpWeight, onBumpReps }) {
  const weightValue = exercise.setWeights?.[setIdx] ?? "";
  const repsValue = exercise.repsDone?.[setIdx] ?? "";
  const progressMeta = getSetProgressMeta(exercise, setIdx);

  return (
    <motion.div
      layout
      className={`min-w-0 max-w-full overflow-hidden rounded-[24px] border p-3 transition-colors ${progressMeta.card}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-semibold text-slate-800 dark:text-white">Seria {setIdx + 1}</div>
        <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${progressMeta.badge}`}>
          {progressMeta.label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 min-[390px]:grid-cols-2">
        <div className="rounded-2xl bg-white/70 p-2.5 dark:bg-slate-900/60">
          <div className="mb-2 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300">Ciężar</div>
          <div className="grid grid-cols-[34px,1fr,34px] items-center gap-1.5">
            <button onClick={() => onBumpWeight(setIdx, -2.5)} className="grid h-9 w-[34px] place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" title="Zmniejsz ciężar">
              <Minus size={14} />
            </button>
            <input type="number" inputMode="decimal" step="0.5" placeholder="0" value={weightValue} onChange={(e) => onSetWeightChange(setIdx, e.target.value)} className="h-9 min-w-0 rounded-lg border border-slate-200 bg-white px-1 text-center text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <button onClick={() => onBumpWeight(setIdx, 2.5)} className="grid h-9 w-[34px] place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" title="Zwiększ ciężar">
              <Plus size={14} />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-white/70 p-2.5 dark:bg-slate-900/60">
          <div className="mb-2 text-center text-[11px] font-medium text-slate-600 dark:text-slate-300">Powt.</div>
          <div className="grid grid-cols-[34px,1fr,34px] items-center gap-1.5">
            <button onClick={() => onBumpReps(setIdx, -1)} className="grid h-9 w-[34px] place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" title="Zmniejsz powtórzenia">
              <Minus size={14} />
            </button>
            <input type="number" inputMode="numeric" min={0} placeholder={`${exercise.minReps}-${exercise.maxReps}`} value={repsValue} onChange={(e) => onRepChange(setIdx, e.target.value)} className="h-9 min-w-0 rounded-lg border border-slate-200 bg-white px-1 text-center text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
            <button onClick={() => onBumpReps(setIdx, 1)} className="grid h-9 w-[34px] place-items-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" title="Zwiększ powtórzenia">
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>

      <button onClick={() => onDoneToggle(setIdx)} className={`mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition active:scale-95 ${exercise.done?.[setIdx] ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`} title="Odhacz serię">
        <CheckCircle2 size={15} /> OK
      </button>
    </motion.div>
  );
}

function WorkoutView({
  workoutType,
  setWorkoutType,
  currentRotation,
  draftExercises,
  setDraftExercises,
  isEditingTemplates,
  setIsEditingTemplates,
  saveWorkout,
  saveTemplates,
  totalVolume,
  timer,
  setTimerPreset,
  startTimer,
  stopTimer,
  resetTimer,
  latestTodayWorkoutEntry,
}) {
  const cardRefs = useRef({});
  const dragRuntimeRef = useRef({ cleanup: null });
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [dragExerciseId, setDragExerciseId] = useState(null);
  const [dragOverExerciseId, setDragOverExerciseId] = useState(null);
  const [expandedExerciseIds, setExpandedExerciseIds] = useState(() => new Set());

  const selectedNames = useMemo(
    () => new Set(draftExercises.map((ex) => normalizeName(ex.name))),
    [draftExercises]
  );

  useEffect(() => {
    setDragExerciseId(null);
    setDragOverExerciseId(null);
    cardRefs.current = {};
    if (dragRuntimeRef.current.cleanup) {
      dragRuntimeRef.current.cleanup();
      dragRuntimeRef.current.cleanup = null;
    }
    if (isEditingTemplates) {
      setExpandedExerciseIds(new Set());
    }
  }, [workoutType, isEditingTemplates]);

  useEffect(() => {
    if (isEditingTemplates) return;

    const existingIds = new Set(draftExercises.map((exercise) => exercise.id));
    setExpandedExerciseIds((prev) => new Set([...prev].filter((id) => existingIds.has(id))));
  }, [draftExercises, isEditingTemplates]);

  const toggleExerciseExpanded = (exerciseId) => {
    const willExpand = !expandedExerciseIds.has(exerciseId);

    setExpandedExerciseIds((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });

    if (willExpand) {
      setTimeout(() => {
        cardRefs.current[exerciseId]?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 120);
    }
  };

  const updateExercise = (idx, patch) => {
    setDraftExercises((prev) => prev.map((ex, i) => (i === idx ? { ...ex, ...patch } : ex)));
  };

  const changeSetValue = (exerciseIndex, setIndex, key, value) => {
    setDraftExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exerciseIndex) return ex;
        const arr = [...(ex[key] || [])];
        arr[setIndex] = value;
        return { ...ex, [key]: arr };
      })
    );
  };

  const bumpSetWeight = (exerciseIndex, setIndex, diff) => {
    setDraftExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exerciseIndex) return ex;
        const setWeights = [...(ex.setWeights || [])];
        const current = Number(setWeights[setIndex]) || 0;
        const next = Math.max(0, current + diff);
        setWeights[setIndex] = next ? Number(next.toFixed(1)) : "";
        return { ...ex, setWeights };
      })
    );
  };

  const bumpSetReps = (exerciseIndex, setIndex, diff) => {
    setDraftExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exerciseIndex) return ex;
        const repsDone = [...(ex.repsDone || [])];
        const current = Number(repsDone[setIndex]) || 0;
        const next = Math.max(0, current + diff);
        repsDone[setIndex] = next ? String(next) : "";
        return { ...ex, repsDone };
      })
    );
  };

  const toggleSetDone = (exerciseIndex, setIndex) => {
    setDraftExercises((prev) => {
      const next = prev.map((ex, i) => {
        if (i !== exerciseIndex) return ex;
        const done = [...(ex.done || [])];
        done[setIndex] = !done[setIndex];
        return { ...ex, done };
      });

      const current = next[exerciseIndex];
      const finished = current.done.every(Boolean);
      const nextExerciseId = next[exerciseIndex + 1]?.id;
      if (finished && nextExerciseId) {
        setExpandedExerciseIds((prevExpanded) => {
          const updated = new Set(prevExpanded);
          updated.add(nextExerciseId);
          return updated;
        });
        if (cardRefs.current[nextExerciseId]) {
          setTimeout(() => {
            cardRefs.current[nextExerciseId]?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 140);
        }
      }
      return next;
    });
  };

  const applyLastSetWeights = (idx) => {
    setDraftExercises((prev) => prev.map((ex, i) => (i === idx ? { ...ex, setWeights: [...(ex.lastSetWeights || [])] } : ex)));
  };

  const applySuggestedWeights = (idx, suggestionWeights) => {
    if (!suggestionWeights) return;
    setDraftExercises((prev) => prev.map((ex, i) => (i === idx ? { ...ex, setWeights: [...suggestionWeights] } : ex)));
  };

  const addExercise = () => {
    setDraftExercises((prev) => [
      ...prev,
      {
        id: createId(),
        name: "Nowe ćwiczenie",
        sets: 3,
        minReps: 8,
        maxReps: 10,
        setWeights: ["", "", ""],
        lastSetWeights: ["", "", ""],
        repsDone: ["", "", ""],
        done: [false, false, false],
        note: "",
        showInfo: false,
      },
    ]);
  };

  const addExerciseFromLibrary = (name) => {
    setDraftExercises((prev) => [
      ...prev,
      {
        id: createId(),
        name,
        sets: 3,
        minReps: 8,
        maxReps: 10,
        setWeights: ["", "", ""],
        lastSetWeights: ["", "", ""],
        repsDone: ["", "", ""],
        done: [false, false, false],
        note: "",
        showInfo: false,
      },
    ]);
  };

  const addSet = (idx) => {
    setDraftExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== idx) return ex;
        const sets = ex.sets + 1;
        return {
          ...ex,
          sets,
          setWeights: [...(ex.setWeights || []), ex.setWeights?.[ex.sets - 1] ?? ""],
          lastSetWeights: [...(ex.lastSetWeights || []), ex.lastSetWeights?.[ex.sets - 1] ?? ""],
          repsDone: [...(ex.repsDone || []), ""],
          done: [...(ex.done || []), false],
        };
      })
    );
  };

  const removeSet = (idx) => {
    setDraftExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== idx || ex.sets <= 1) return ex;
        const sets = ex.sets - 1;
        return {
          ...ex,
          sets,
          setWeights: (ex.setWeights || []).slice(0, sets),
          lastSetWeights: (ex.lastSetWeights || []).slice(0, sets),
          repsDone: (ex.repsDone || []).slice(0, sets),
          done: (ex.done || []).slice(0, sets),
        };
      })
    );
  };

  const removeExercise = (idx) => setDraftExercises((prev) => prev.filter((_, i) => i !== idx));

  const reorderExercises = (sourceId, targetId) => {
    if (!sourceId || !targetId || sourceId === targetId) return;

    setDraftExercises((prev) => {
      const sourceIndex = prev.findIndex((item) => item.id === sourceId);
      const targetIndex = prev.findIndex((item) => item.id === targetId);
      if (sourceIndex === -1 || targetIndex === -1) return prev;

      const next = [...prev];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const beginExerciseDrag = (event, sourceId) => {
    if (!isEditingTemplates) return;

    event.preventDefault();
    event.stopPropagation();

    const root = document.documentElement;
    const body = document.body;
    const previousUserSelect = body.style.userSelect;
    const previousTouchAction = root.style.touchAction;

    setDragExerciseId(sourceId);
    setDragOverExerciseId(sourceId);

    body.style.userSelect = "none";
    root.style.touchAction = "none";

    const updateOverId = (clientX, clientY) => {
      const threshold = 96;
      if (clientY < threshold) {
        window.scrollBy({ top: -16, behavior: "auto" });
      } else if (clientY > window.innerHeight - threshold) {
        window.scrollBy({ top: 16, behavior: "auto" });
      }

      const target = document.elementFromPoint(clientX, clientY)?.closest("[data-exercise-id]");
      const targetId = target?.getAttribute("data-exercise-id");
      if (targetId) {
        setDragOverExerciseId(targetId);
      }
    };

    const handleMouseMove = (moveEvent) => updateOverId(moveEvent.clientX, moveEvent.clientY);
    const handleTouchMove = (moveEvent) => {
      const touch = moveEvent.touches?.[0];
      if (!touch) return;
      moveEvent.preventDefault();
      updateOverId(touch.clientX, touch.clientY);
    };

    const finishDrag = () => {
      setDragExerciseId((currentSourceId) => {
        setDragOverExerciseId((currentTargetId) => {
          if (currentSourceId && currentTargetId && currentSourceId !== currentTargetId) {
            reorderExercises(currentSourceId, currentTargetId);
          }
          return null;
        });
        return null;
      });
      cleanup();
    };

    const cleanup = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", finishDrag);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", finishDrag);
      document.removeEventListener("touchcancel", finishDrag);
      body.style.userSelect = previousUserSelect;
      root.style.touchAction = previousTouchAction;
      dragRuntimeRef.current.cleanup = null;
    };

    dragRuntimeRef.current.cleanup = cleanup;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", finishDrag, { once: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", finishDrag, { once: true });
    document.addEventListener("touchcancel", finishDrag, { once: true });
  };

  const renderExerciseCard = (exercise, idx) => {
    const status = getExerciseStatus(exercise);
    const StatusIcon = status.icon;
    const guide = getGuideObject(exercise.name);
    const isExpanded = isEditingTemplates ? true : expandedExerciseIds.has(exercise.id);

    return (
      <motion.div
        key={`${workoutType}-${exercise.id}`}
        ref={(node) => {
          cardRefs.current[exercise.id] = node;
        }}
        data-exercise-id={exercise.id}
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        className={`overflow-hidden rounded-[28px] border p-4 shadow-sm backdrop-blur transition-all dark:border-slate-800 dark:bg-slate-900/70 ${
          dragExerciseId === exercise.id
            ? "scale-[0.99] border-indigo-400 bg-indigo-50/90 shadow-lg dark:border-indigo-500/60 dark:bg-slate-900/80"
            : dragOverExerciseId === exercise.id && dragExerciseId && dragExerciseId !== exercise.id
            ? "border-emerald-400 bg-emerald-50/90 dark:border-emerald-500/60 dark:bg-slate-900/80"
            : "border-slate-200/80 bg-white/90"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 max-w-full flex-1">
            {isEditingTemplates ? (
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <input
                    value={exercise.name}
                    onChange={(e) => updateExercise(idx, { name: e.target.value })}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-base font-bold text-slate-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <button
                  onClick={() => updateExercise(idx, { showInfo: !exercise.showInfo })}
                  className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-600 transition hover:scale-95 active:scale-95 dark:text-indigo-300"
                  title="Opis ćwiczenia"
                >
                  <Info size={18} />
                </button>
                <button
                  onMouseDown={(event) => beginExerciseDrag(event, exercise.id)}
                  onTouchStart={(event) => beginExerciseDrag(event, exercise.id)}
                  className="grid h-12 w-12 touch-none place-items-center rounded-2xl bg-slate-100 text-slate-700 transition hover:scale-95 active:scale-95 dark:bg-slate-800 dark:text-slate-200"
                  title="Przeciągnij, aby zmienić kolejność"
                >
                  <GripVertical size={18} />
                </button>
                <button
                  onClick={() => removeExercise(idx)}
                  className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-500/10 text-rose-600 transition hover:scale-95 active:scale-95"
                  title="Usuń ćwiczenie"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => toggleExerciseExpanded(exercise.id)}
                className="flex w-full min-w-0 items-start gap-3 overflow-hidden text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="min-w-0 break-words text-lg font-bold tracking-tight text-slate-900 dark:text-white">{exercise.name}</h3>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {exercise.sets} serii
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {exercise.minReps}-{exercise.maxReps} powt.
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 ${getStatusStyles(status.type)}`}>
                      {StatusIcon ? <StatusIcon size={12} /> : <Activity size={12} />}
                      {status.label}
                    </span>
                    <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-indigo-700 dark:text-indigo-300">
                      {isExpanded ? "Zwiń" : "Rozwiń"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      updateExercise(idx, { showInfo: !exercise.showInfo });
                    }}
                    className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-600 transition hover:scale-95 active:scale-95 dark:text-indigo-300"
                    title="Opis ćwiczenia"
                  >
                    <Info size={18} />
                  </button>
                  {isExpanded ? <ChevronUp className="mt-1 shrink-0 text-slate-500" /> : <ChevronDown className="mt-1 shrink-0 text-slate-500" />}
                </div>
              </button>
            )}

            {isEditingTemplates ? (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800">{exercise.sets} serii</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800">{exercise.minReps}-{exercise.maxReps} powt.</span>
              </div>
            ) : null}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {exercise.showInfo ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 grid gap-3 md:grid-cols-[1.1fr,0.9fr]">
                <ExerciseAnimation type={guide.animation} />
                <div className="rounded-2xl bg-indigo-500/10 p-3 text-sm text-indigo-900 dark:text-indigo-100">{guide.description}</div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {isEditingTemplates ? (
          <>
            <div className="mt-3 rounded-2xl bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              W trybie edycji przeciągaj za uchwyt przy ćwiczeniu. Na iPhonie działa najlepiej po krótkim przytrzymaniu i przesunięciu palcem.
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="mb-2 block text-xs text-slate-500 dark:text-slate-400">Serie</span>
                <div className="grid grid-cols-[42px,1fr,42px] items-center gap-2">
                  <button
                    onClick={() => removeSet(idx)}
                    className="grid h-10 place-items-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    disabled={exercise.sets <= 1}
                  >
                    <Minus size={16} />
                  </button>
                  <div className="text-center text-lg font-semibold text-slate-900 dark:text-white">{exercise.sets}</div>
                  <button
                    onClick={() => {
                      const sets = Math.min(12, exercise.sets + 1);
                      updateExercise(idx, {
                        sets,
                        setWeights: ensureArrayLength(exercise.setWeights, sets, ""),
                        lastSetWeights: ensureArrayLength(exercise.lastSetWeights, sets, ""),
                        repsDone: ensureArrayLength(exercise.repsDone, sets, ""),
                        done: ensureArrayLength(exercise.done, sets, false),
                      });
                    }}
                    className="grid h-10 place-items-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    disabled={exercise.sets >= 12}
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
              <label className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="mb-2 block text-xs text-slate-500 dark:text-slate-400">Min powt.</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={exercise.minReps}
                  onChange={(e) => updateExercise(idx, { minReps: Math.max(1, Number(e.target.value) || 1) })}
                  className="w-full bg-transparent text-lg font-semibold text-slate-900 outline-none dark:text-white"
                />
              </label>
              <label className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="mb-2 block text-xs text-slate-500 dark:text-slate-400">Max powt.</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={exercise.maxReps}
                  onChange={(e) => updateExercise(idx, { maxReps: Math.max(exercise.minReps, Number(e.target.value) || exercise.minReps) })}
                  className="w-full bg-transparent text-lg font-semibold text-slate-900 outline-none dark:text-white"
                />
              </label>
            </div>
          </>
        ) : isExpanded ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => applyLastSetWeights(idx)}
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 active:scale-95 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <RotateCcw size={14} /> Użyj ostatniego ciężaru
              </button>
              {status.type === "progress" && status.suggestionWeights ? (
                <button
                  onClick={() => applySuggestedWeights(idx, status.suggestionWeights)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
                >
                  <Sparkles size={14} /> Użyj sugestii (+{formatKg(compoundJump(exercise.name))})
                </button>
              ) : null}
              <button
                onClick={() => removeSet(idx)}
                disabled={exercise.sets <= 1}
                className="rounded-2xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-1">
                  <Minus size={14} /> Usuń serię
                </span>
              </button>
              <button
                onClick={() => addSet(idx)}
                className="rounded-2xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-1">
                  <Plus size={14} /> Dodaj serię
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2">
              {Array.from({ length: exercise.sets }).map((_, setIdx) => (
                <SetRow
                  key={setIdx}
                  exercise={exercise}
                  setIdx={setIdx}
                  onSetWeightChange={(innerIndex, value) => changeSetValue(idx, innerIndex, "setWeights", value)}
                  onRepChange={(innerIndex, value) => changeSetValue(idx, innerIndex, "repsDone", value)}
                  onDoneToggle={(innerIndex) => toggleSetDone(idx, innerIndex)}
                  onBumpWeight={(innerIndex, diff) => bumpSetWeight(idx, innerIndex, diff)}
                  onBumpReps={(innerIndex, diff) => bumpSetReps(idx, innerIndex, diff)}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Objętość ćwiczenia</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">{formatKg(calculateVolume(exercise))}</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400">Top set / sugestia</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                  {status.type === "progress" && status.topSuggestion
                    ? `${formatKg(getTopWeight(exercise))} → ${formatKg(status.topSuggestion)}`
                    : status.type === "regress"
                    ? "Zredukuj ciężar lub serię"
                    : `${formatKg(getTopWeight(exercise)) || "—"}`}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </motion.div>
    );
  };

  return (
    <div className="space-y-4 pb-[calc(10rem+env(safe-area-inset-bottom))]">
      <div className="overflow-hidden rounded-[32px] border border-slate-200/80 bg-gradient-to-br from-white via-white to-indigo-50 p-4 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">Rotacja {currentRotation}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">Trening co 3 dzień</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">FBW {workoutType}</h2>
                    </div>
          <button
            onClick={() => setIsEditingTemplates((v) => !v)}
            className={`rounded-2xl px-4 py-2 text-sm font-semibold transition active:scale-95 ${
              isEditingTemplates ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Pencil size={16} /> {isEditingTemplates ? "Zamknij edycję" : "Edytuj plan"}
            </span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {(["A", "B", "C"]).map((type) => (
            <button
              key={type}
              onClick={() => setWorkoutType(type)}
              className={`rounded-2xl px-4 py-3 text-center text-sm font-semibold transition active:scale-95 ${
                type === workoutType ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              }`}
            >
              FBW {type}
              {type === currentRotation ? <span className="ml-2 text-[10px] opacity-75">TERAZ</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.3fr,0.7fr]">
        <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {isEditingTemplates ? `Edytor planu FBW ${workoutType}` : `Log treningu FBW ${workoutType}`}
            </h3>
            {isEditingTemplates ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLibraryOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Plus size={16} /> Dodaj z katalogu
                </button>
                <button
                  onClick={() => {
                    saveTemplates();
                    setIsEditingTemplates(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
                >
                  <Save size={16} /> Zapisz plan
                </button>
              </div>
            ) : null}
          </div>

          <div key={`${workoutType}-${isEditingTemplates ? "edit" : "log"}`} className="space-y-4">
            {isEditingTemplates ? draftExercises.map((exercise, idx) => renderExerciseCard(exercise, idx)) : <AnimatePresence initial={false}>{draftExercises.map((exercise, idx) => renderExerciseCard(exercise, idx))}</AnimatePresence>}
          </div>

          {isEditingTemplates ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={addExercise}
                className="inline-flex items-center gap-2 rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-400 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Plus size={16} /> Dodaj ręcznie
              </button>
              <button
                onClick={() => setLibraryOpen(true)}
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-500/10 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-500/20 active:scale-95 dark:text-indigo-300"
              >
                <Search size={16} /> Otwórz katalog ćwiczeń
              </button>
            </div>
          ) : null}

          {!isEditingTemplates ? (
            <div className="mt-4 rounded-[28px] border border-slate-200/80 bg-slate-50/90 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/60">
              <div className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2">
                <button
                  onClick={() => saveWorkout("new")}
                  className="inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.99]"
                >
                  <Save size={17} /> Zapisz jako nowy
                </button>

                <button
                  onClick={() => saveWorkout("edit")}
                  disabled={!latestTodayWorkoutEntry}
                  className="inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Pencil size={17} /> Edytuj ostatni zapis
                </button>
              </div>

              {latestTodayWorkoutEntry ? (
                <div className="mt-2 text-center text-xs text-indigo-600 dark:text-indigo-300">
                  Ostatni dzisiejszy zapis FBW {workoutType} możesz nadpisać przyciskiem „Edytuj ostatni zapis”.
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Clock3 size={18} />
              <h3 className="text-lg font-bold">Timer przerw</h3>
            </div>
            <div className="mt-4 text-center text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              {String(Math.floor(timer.remaining / 60)).padStart(2, "0")}:{String(timer.remaining % 60).padStart(2, "0")}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[60, 90, 120].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setTimerPreset(preset)}
                  className={`rounded-2xl px-3 py-2 text-sm font-semibold transition active:scale-95 ${
                    timer.preset === preset ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {preset}s
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button onClick={startTimer} className="rounded-2xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white active:scale-95">Start</button>
              <button onClick={stopTimer} className="rounded-2xl bg-amber-500 px-3 py-2 text-sm font-semibold text-white active:scale-95">Pauza</button>
              <button onClick={resetTimer} className="rounded-2xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 active:scale-95 dark:bg-slate-800 dark:text-slate-200">Reset</button>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-sm text-slate-500 dark:text-slate-400">Objętość bieżącego treningu</div>
            <div className="mt-1 text-3xl font-black text-slate-900 dark:text-white">{formatKg(totalVolume)}</div>
            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-indigo-500/10 p-3 text-sm text-indigo-700 dark:text-indigo-300">
              <ArrowRight size={16} />
              Po zapisaniu rotacja automatycznie przejdzie na kolejny trening.
            </div>
          </div>

        
        </div>
      </div>

      <ExerciseLibrarySheet
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        onPick={(name) => {
          addExerciseFromLibrary(name);
          setLibraryOpen(false);
        }}
        selectedNames={selectedNames}
      />
    </div>
  );
}

function WarmupView({ workoutType }) {
  const warmupItems = WARMUP_EXERCISES[workoutType] || WARMUP_EXERCISES.A;

  return (
    <div className="space-y-4 pb-28">
      <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <Flame size={18} />
          <h2 className="text-xl font-bold">Rozgrzewka pod FBW {workoutType}</h2>
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Ta zakładka zmienia się zależnie od wybranego planu FBW A / B / C. Dobra rozgrzewka do FBW powinna iść w 4 krokach: lekkie podniesienie temperatury ciała, mobilizacja stawów potrzebnych w danym dniu, aktywacja kluczowych grup mięśniowych oraz krótkie serie rampujące do ćwiczeń głównych.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.1fr,0.9fr]">
        <div className="space-y-3">
          {warmupItems.map((item) => (
            <div
              key={item.id}
              className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">{item.name}</h3>
                  <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                    <Flame size={12} /> {item.duration}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Jak ma wyglądać dobra rozgrzewka?</h3>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">1. Podnieś temperaturę</div>
                <div className="mt-1">2–5 minut lekkiego cardio lub marszu wystarczy, żeby ciało weszło na obroty i zaczęło pracować płynniej.</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">2. Rusz tym, co będzie pracować</div>
                <div className="mt-1">Mobilizacja ma być celowana: kostka i biodro pod przysiad, hinge i brzuch pod martwy ciąg, barki i łopatki pod wyciskania oraz ruchy ciągnięcia.</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">3. Aktywuj kluczowe grupy</div>
                <div className="mt-1">Pośladek, brzuch, łopatki, stabilizacja barku i czasem praca jednostronna nóg — to daje lepsze czucie ruchu i poprawia start cięższych serii.</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">4. Rampuj ciężar</div>
                <div className="mt-1">Przed pierwszymi bojami zrób 2–4 serie narastające z małą liczbą powtórzeń. Rozgrzewka nie ma męczyć — ma przygotować układ nerwowy i technikę.</div>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Szybka checklista przed pierwszym bojem</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <li>• Czuję wyraźnie brzuch i potrafię napiąć tułów.</li>
              <li>• Stawy, które dziś pracują najmocniej, ruszają się swobodniej niż na wejściu.</li>
              <li>• Łopatki / pośladki / rotatory są aktywne, a nie „uśpione”.</li>
              <li>• Ostatnia seria rozgrzewkowa wygląda technicznie bardzo czysto.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function StretchView() {
  return (
    <div className="space-y-4 pb-28">
      <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <PersonStanding size={18} />
          <h2 className="text-xl font-bold">Rozciąganie po treningu</h2>
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Po FBW najlepszy jest spokojny cooldown: uspokojenie oddechu, obniżenie napięcia i lekkie statyczne rozciąganie przeciążonych obszarów — bez agresywnego dociskania i bez bólu.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[1.05fr,0.95fr]">
        <div className="space-y-3">
          {STRETCHING_EXERCISES.map((item) => (
            <div
              key={item.id}
              className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">{item.name}</h3>
                  <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                    <Flame size={12} /> {item.duration}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Jak powinien wyglądać dobry cooldown?</h3>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">1. Najpierw uspokój oddech</div>
                <div className="mt-1">Po ciężkim treningu warto dać sobie 1–2 minuty spokojnego oddychania i lekkiego marszu, zanim wejdziesz w stretching statyczny.</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">2. Rozciągaj to, co było najbardziej przeciążone</div>
                <div className="mt-1">Po FBW zwykle warto zadbać o klatkę, barki, najszersze, biodra, pośladki i tył uda — ale zawsze dobieraj priorytety do tego, co czujesz po sesji.</div>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="font-semibold text-slate-900 dark:text-white">3. Nie walcz z zakresem</div>
                <div className="mt-1">Stretching po treningu ma obniżyć napięcie, a nie poprawiać mobilność siłą. Utrzymuj zakres, w którym czujesz komfortowe rozciąganie i możesz spokojnie oddychać.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HistoryView({ logs }) {
  const [openLogs, setOpenLogs] = useState({});

  const sortedLogs = useMemo(
    () => [...logs].sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1)),
    [logs]
  );

  const totalVolume = useMemo(
    () => sortedLogs.reduce((sum, log) => sum + (Number(log.totalVolume) || 0), 0),
    [sortedLogs]
  );

  if (!sortedLogs.length) {
    return (
      <EmptyState
        title="Brak historii treningów"
        description="Zapisz pierwszy trening, a tutaj zobaczysz kompletną historię z możliwością rozwijania szczegółów."
        icon={CalendarDays}
      />
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard title="Liczba treningów" value={sortedLogs.length} helper="cała historia" />
        <StatCard title="Objętość łącznie" value={formatKg(totalVolume)} helper="zapisane sesje" />
        <StatCard title="Ostatni trening" value={`FBW ${sortedLogs[0]?.type || "—"}`} helper={prettyDate(sortedLogs[0]?.date || todayKey())} />
      </div>

      <div className="space-y-3">
        {sortedLogs.map((log, index) => {
          const logKey = log.id || `${log.date}-${log.type}-${log.updatedAt || log.createdAt || index}`;
          const isOpen = !!openLogs[logKey];

          return (
            <motion.div
              layout
              key={logKey}
              className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70"
            >
              <button
                onClick={() => setOpenLogs((prev) => ({ ...prev, [logKey]: !prev[logKey] }))}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{prettyDate(log.date)}</div>
                  <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">FBW {log.type}</h3>
                  <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {log.exercises.length} ćw. · objętość {formatKg(log.totalVolume)}
                  </div>
                </div>
                {isOpen ? <ChevronUp className="shrink-0 text-slate-500" /> : <ChevronDown className="shrink-0 text-slate-500" />}
              </button>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 space-y-3">
                      {log.exercises.map((ex, exIdx) => {
                        const status = getExerciseStatus(ex);
                        const StatusIcon = status.icon || Activity;
                        return (
                          <div key={`${logKey}-${ex.id || exIdx}`} className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h4 className="font-semibold text-slate-900 dark:text-white">{ex.name}</h4>
                                <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                  top set {formatKg(getTopWeight(ex))} · {ex.sets} serii · zakres {ex.minReps}-{ex.maxReps}
                                </div>
                              </div>
                              <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${getStatusStyles(status.type)}`}>
                                <StatusIcon size={12} /> {status.label}
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {(ex.repsDone || []).map((rep, setIdx) => (
                                <span
                                  key={`${logKey}-${ex.id || exIdx}-${setIdx}`}
                                  className="rounded-full bg-white px-3 py-1 text-sm text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200"
                                >
                                  S{setIdx + 1}: {rep || "—"} × {formatKg(ex.setWeights?.[setIdx] || 0)}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function ChartView({ logs }) {
  const allExercises = useMemo(() => {
    return Array.from(new Set(logs.flatMap((log) => log.exercises.map((ex) => ex.name)).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, "pl")
    );
  }, [logs]);
  const [selectedExercise, setSelectedExercise] = useState("");

  useEffect(() => {
    if (!selectedExercise && allExercises.length) {
      setSelectedExercise(allExercises[0]);
    }
  }, [allExercises, selectedExercise]);

  const chartData = useMemo(() => {
    if (!selectedExercise) return [];
    return [...logs]
      .sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1))
      .map((log) => {
        const ex = log.exercises.find((e) => e.name === selectedExercise);
        return ex ? { date: log.date.slice(5), fullDate: log.date, weight: getTopWeight(ex) || 0 } : null;
      })
      .filter(Boolean);
  }, [logs, selectedExercise]);

  if (!logs.length) {
    return (
      <EmptyState
        title="Brak danych do wykresu"
        description="Zaloguj kilka treningów, aby podejrzeć progres ciężaru dla wybranego ćwiczenia."
        icon={LineChartIcon}
      />
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Wykres progresu ciężaru</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Oś X = data, oś Y = najcięższa seria zanotowana w danym ćwiczeniu.
        </p>
        <select
          value={selectedExercise}
          onChange={(e) => setSelectedExercise(e.target.value)}
          className="mt-4 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          {allExercises.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <div className="mt-4 h-80 rounded-2xl bg-slate-50 p-2 dark:bg-slate-800">
          {chartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit=" kg" />
                <Tooltip
                  formatter={(value) => [formatKg(value), "Top set"]}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="grid h-full place-items-center text-center text-sm text-slate-500 dark:text-slate-400">
              Brak danych dla wybranego ćwiczenia.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SettingsView({ exportData, resetAllData, weeklyStats, darkMode, toggleDarkMode }) {
  return (
    <div className="space-y-4 pb-24">
      <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Tryb ciemny</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Przełącz motyw aplikacji jednym kliknięciem.</p>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`inline-flex h-12 items-center gap-2 rounded-2xl px-4 text-sm font-semibold transition active:scale-95 ${
              darkMode
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            {darkMode ? <Moon size={18} /> : <Sun size={18} />}
            {darkMode ? "Ciemny" : "Jasny"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Treningi / 7 dni" value={weeklyStats.workouts} helper="zapisane sesje" />
        <StatCard title="Objętość / 7 dni" value={formatKg(weeklyStats.volume)} helper="suma kg" />
        <StatCard title="Średnia / trening" value={formatKg(weeklyStats.avgVolume)} helper="średnia objętość" />
      </div>

      <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Dane</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <button
            onClick={exportData}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
          >
            <Download size={16} /> Eksport do JSON
          </button>
          <button
            onClick={resetAllData}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
          >
            <RotateCcw size={16} /> Reset danych
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Dane przechowywane lokalnie w localStorage. Gotowe pod późniejszą rozbudowę o synchronizację z backendem i logowanie użytkownika.
        </p>
      </div>
    </div>
  );
}

function StatCard({ title, value, helper }) {
  return (
    <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
      <div className="text-sm text-slate-500 dark:text-slate-400">{title}</div>
      <div className="mt-2 text-3xl font-black text-slate-900 dark:text-white">{value}</div>
      <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helper}</div>
    </div>
  );
}

function EmptyState({ title, description, icon: Icon }) {
  return (
    <div className="rounded-[32px] border border-dashed border-slate-300 bg-white/90 p-6 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        <Icon size={24} />
      </div>
      <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{description}</p>
    </div>
  );
}

export default function FBWTrainerApp() {
  const [templates, setTemplates] = useState(() => readStorage(STORAGE_KEYS.templates, DEFAULT_TEMPLATES));
  const [logs, setLogs] = useState(() => readStorage(STORAGE_KEYS.logs, []));
  const [weightLogs, setWeightLogs] = useState(() => readStorage(STORAGE_KEYS.weightLogs, []));
  const [darkMode, setDarkMode] = useState(() => readStorage(STORAGE_KEYS.darkMode, true));
  const [activeTab, setActiveTab] = useState("workout");
  const [isEditingTemplates, setIsEditingTemplates] = useState(false);
  const [toast, setToast] = useState("");
  const timerFinishedAlertRef = useRef(false);

  const lastLog = useMemo(
    () => [...logs].sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1))[0],
    [logs]
  );
  const automaticRotation = nextWorkoutType(lastLog?.type);
  const [workoutType, setWorkoutType] = useState(automaticRotation);

  const [timer, setTimer] = useState(() => {
    const preset = readStorage(STORAGE_KEYS.restSeconds, 90);
    return { preset, remaining: preset, running: false };
  });

  const today = todayKey();
  const savedForToday = useMemo(
    () =>
      [...logs]
        .filter((log) => log.date === today && log.type === workoutType)
        .sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1))[0],
    [logs, today, workoutType]
  );
  const [draftExercises, setDraftExercises] = useState(() => {
    return savedForToday
      ? mergeDraftWithSaved(templates[workoutType], savedForToday)
      : createDraftFromTemplate(templates[workoutType], logs, today);
  });

  useEffect(() => {
    const saved = [...logs]
      .filter((log) => log.date === today && log.type === workoutType)
      .sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1))[0];

    setDraftExercises(
      saved
        ? mergeDraftWithSaved(templates[workoutType], saved)
        : createDraftFromTemplate(templates[workoutType], logs, today)
    );
  }, [templates, logs, today, workoutType]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.templates, templates);
  }, [templates]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.logs, logs);
  }, [logs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.weightLogs, weightLogs);
  }, [weightLogs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.darkMode, darkMode);
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.restSeconds, timer.preset);
  }, [timer.preset]);

  useEffect(() => {
    const interval = timer.running
      ? setInterval(() => {
          setTimer((prev) => {
            if (prev.remaining <= 1) return { ...prev, running: false, remaining: 0 };
            return { ...prev, remaining: prev.remaining - 1 };
          });
        }, 1000)
      : null;
    return () => interval && clearInterval(interval);
  }, [timer.running]);

  useEffect(() => {
    if (timer.remaining === 0 && !timer.running && !timerFinishedAlertRef.current) {
      timerFinishedAlertRef.current = true;
      window.alert("Koniec przerwy!");
    }
  }, [timer.remaining, timer.running]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const totalVolume = useMemo(() => draftExercises.reduce((sum, ex) => sum + calculateVolume(ex), 0), [draftExercises]);

  const selectedNames = useMemo(
    () => new Set(draftExercises.map((ex) => normalizeName(ex.name))),
    [draftExercises]
  );

  const planNames = useMemo(
    () => ({
      A: new Set((templates.A || []).map((ex) => normalizeName(ex.name))),
      B: new Set((templates.B || []).map((ex) => normalizeName(ex.name))),
      C: new Set((templates.C || []).map((ex) => normalizeName(ex.name))),
    }),
    [templates]
  );

  const sortedWeightLogs = useMemo(
    () => [...weightLogs].sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1)),
    [weightLogs]
  );

  const latestWeightEntry = sortedWeightLogs.length ? sortedWeightLogs[sortedWeightLogs.length - 1] : null;

  const weeklyStats = useMemo(() => {
    const now = new Date();
    const from = new Date(now);
    from.setDate(now.getDate() - 6);
    const inWeek = logs.filter((log) => new Date(log.date) >= new Date(from.toDateString()));
    const volume = inWeek.reduce((sum, log) => sum + (log.totalVolume || 0), 0);
    return {
      workouts: inWeek.length,
      volume,
      avgVolume: inWeek.length ? volume / inWeek.length : 0,
    };
  }, [logs]);

  const bodyWeightStats = useMemo(() => {
    if (!sortedWeightLogs.length) {
      return {
        current: null,
        deltaPrev: null,
        avg7: null,
        min: null,
        max: null,
        totalChange: null,
        entries: 0,
      };
    }

    const weights = sortedWeightLogs.map((entry) => Number(entry.weight) || 0);
    const latest = sortedWeightLogs[sortedWeightLogs.length - 1];
    const previous = sortedWeightLogs.length > 1 ? sortedWeightLogs[sortedWeightLogs.length - 2] : null;

    const now = new Date();
    const from7 = new Date(now);
    from7.setDate(now.getDate() - 6);
    const in7 = sortedWeightLogs.filter((entry) => new Date(entry.date) >= new Date(from7.toDateString()));
    const avg7 = in7.length
      ? in7.reduce((sum, entry) => sum + (Number(entry.weight) || 0), 0) / in7.length
      : null;

    return {
      current: Number(latest.weight) || 0,
      deltaPrev: previous ? (Number(latest.weight) || 0) - (Number(previous.weight) || 0) : null,
      avg7,
      min: Math.min(...weights),
      max: Math.max(...weights),
      totalChange:
        sortedWeightLogs.length > 1
          ? (Number(latest.weight) || 0) - (Number(sortedWeightLogs[0].weight) || 0)
          : 0,
      entries: sortedWeightLogs.length,
    };
  }, [sortedWeightLogs]);

  const todayWeightEntries = useMemo(
    () =>
      [...weightLogs]
        .filter((entry) => entry.date === today)
        .sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1)),
    [weightLogs, today]
  );

  const latestTodayWeightEntry = todayWeightEntries[0] || null;

  const todayWorkoutEntries = useMemo(
    () =>
      [...logs]
        .filter((log) => log.date === today && log.type === workoutType)
        .sort((a, b) => (getSortableTimestamp(a) < getSortableTimestamp(b) ? 1 : -1)),
    [logs, today, workoutType]
  );

  const latestTodayWorkoutEntry = todayWorkoutEntries[0] || null;

  const addExerciseToCurrentWorkout = (name) => {
    const normalized = normalizeName(name);
    if (draftExercises.some((ex) => normalizeName(ex.name) === normalized)) {
      setToast(`Ćwiczenie „${name}” jest już w aktualnym treningu.`);
      return;
    }

    setDraftExercises((prev) => [
      ...prev,
      {
        id: createId(),
        name,
        sets: 3,
        minReps: 8,
        maxReps: 10,
        setWeights: ["", "", ""],
        lastSetWeights: ["", "", ""],
        repsDone: ["", "", ""],
        done: [false, false, false],
        note: "",
        showInfo: false,
      },
    ]);

    setToast(`Dodano „${name}” do treningu FBW ${workoutType}.`);
  };

  const addExerciseToPlan = (planId, name) => {
    const normalized = normalizeName(name);
    if ((templates[planId] || []).some((ex) => normalizeName(ex.name) === normalized)) {
      setToast(`Ćwiczenie „${name}” jest już w planie ${planId}.`);
      return;
    }

    setTemplates((prev) => ({
      ...prev,
      [planId]: [
        ...(prev[planId] || []),
        {
          id: createId(),
          name,
          sets: 3,
          minReps: 8,
          maxReps: 10,
        },
      ],
    }));

    setToast(`Dodano „${name}” do planu FBW ${planId}.`);
  };

  const saveWeightEntry = (value, mode = "new") => {
    const parsed = Number(value);
    if (!parsed || parsed <= 0) {
      setToast("Podaj poprawną wagę większą od 0.");
      return;
    }

    const normalizedWeight = Number(parsed.toFixed(1));
    const nowIso = new Date().toISOString();

    if (mode === "edit" && latestTodayWeightEntry) {
      setWeightLogs((prev) =>
        prev
          .map((entry) =>
            entry.id === latestTodayWeightEntry.id
              ? {
                  ...entry,
                  weight: normalizedWeight,
                  updatedAt: nowIso,
                }
              : entry
          )
          .sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1))
      );

      setToast(`Zaktualizowano ostatni dzisiejszy pomiar: ${formatKg(normalizedWeight)}.`);
      return;
    }

    const entry = {
      id: `${today}-weight-${Date.now()}`,
      date: today,
      weight: normalizedWeight,
      createdAt: nowIso,
    };

    setWeightLogs((prev) =>
      [...prev, entry].sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1))
    );

    setToast(`Pomiar masy ciała zapisany: ${formatKg(normalizedWeight)}.`);
  };

  const deleteWeightEntry = (entryId) => {
    const target = weightLogs.find((entry) => entry.id === entryId);
    if (!target) return;

    const ok = window.confirm(`Usunąć wpis wagi ${formatKg(target.weight)} z dnia ${prettyDate(target.date)}?`);
    if (!ok) return;

    setWeightLogs((prev) => prev.filter((entry) => entry.id !== entryId));
    setToast(`Usunięto wpis wagi: ${formatKg(target.weight)}.`);
  };

  const syncTemplatesFromDraft = () => {
    setTemplates((prev) => ({
      ...prev,
      [workoutType]: draftExercises.map(({ id, name, sets, minReps, maxReps }) => ({ id, name, sets, minReps, maxReps })),
    }));
    setToast(`Plan FBW ${workoutType} zapisany.`);
  };

  const saveWorkout = (mode = "new") => {
    const nowIso = new Date().toISOString();

    const payload = {
      date: today,
      type: workoutType,
      exercises: draftExercises.map((ex) => ({
        id: ex.id,
        name: ex.name,
        sets: ex.sets,
        minReps: ex.minReps,
        maxReps: ex.maxReps,
        weight: getTopWeight(ex),
        setWeights: (ex.setWeights || []).map((w) => Number(w) || 0),
        lastSetWeights: (ex.setWeights || ex.lastSetWeights || []).map((w) => Number(w) || 0),
        repsDone: (ex.repsDone || []).map((r) => Number(r) || 0),
        done: ex.done || [],
        note: ex.note || "",
      })),
      totalVolume,
    };

    if (mode === "edit" && latestTodayWorkoutEntry) {
      setLogs((prev) =>
        prev
          .map((log) =>
            log.id === latestTodayWorkoutEntry.id
              ? {
                  ...log,
                  ...payload,
                  updatedAt: nowIso,
                }
              : log
          )
          .sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1))
      );

      const nextType = nextWorkoutType(workoutType);
      setWorkoutType(nextType);
      setToast(`Zaktualizowano ostatni zapis FBW ${workoutType}. Następny: FBW ${nextType}.`);
      return;
    }

    const entry = {
      id: `${today}-${workoutType}-${Date.now()}`,
      ...payload,
      createdAt: nowIso,
    };

    setLogs((prev) =>
      [...prev, entry].sort((a, b) => (getSortableTimestamp(a) > getSortableTimestamp(b) ? 1 : -1))
    );

    const nextType = nextWorkoutType(workoutType);
    setWorkoutType(nextType);
    setToast(`Trening FBW ${workoutType} zapisany jako nowy. Następny: FBW ${nextType}.`);
  };

  const exportData = () => {
    const data = { templates, logs, weightLogs, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `fbw-abc-export-${today}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    setToast("Dane wyeksportowane do JSON.");
  };

  const resetAllData = () => {
    const ok = window.confirm("Na pewno usunąć wszystkie treningi, pomiary wagi i przywrócić domyślny plan?");
    if (!ok) return;
    setTemplates(DEFAULT_TEMPLATES);
    setLogs([]);
    setWeightLogs([]);
    setWorkoutType("A");
    setDraftExercises(createDraftFromTemplate(DEFAULT_TEMPLATES.A, [], today));
    setToast("Wszystkie dane zostały zresetowane.");
  };

  const setTimerPreset = (preset) => setTimer({ preset, remaining: preset, running: false });
  const startTimer = () => {
    timerFinishedAlertRef.current = false;
    setTimer((prev) => ({ ...prev, running: true, remaining: prev.remaining || prev.preset }));
  };
  const stopTimer = () => setTimer((prev) => ({ ...prev, running: false }));
  const resetTimer = () => {
    timerFinishedAlertRef.current = false;
    setTimer((prev) => ({ ...prev, running: false, remaining: prev.preset }));
  };

  const shellBg = darkMode ? "dark min-h-screen bg-slate-950 text-slate-50" : "min-h-screen bg-slate-100 text-slate-900";

  return (
    <div className={`${shellBg} overflow-x-hidden`}>
      <div className="mx-auto flex min-h-screen w-full max-w-[430px] min-w-0 flex-col overflow-x-hidden px-3 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-3 sm:px-4 md:max-w-6xl lg:px-8">
        <header className="mb-3 rounded-[24px] border border-slate-200/80 bg-white/90 px-3 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/85 sm:rounded-[28px] sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">FBW ABC MASS BUILDER</div>
              <h1 className="mt-1 text-xl font-black tracking-tight text-slate-900 dark:text-white">Trener siłowy</h1>
            </div>
            <button
              onClick={() => setDarkMode((v) => !v)}
              className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-700 transition hover:scale-95 active:scale-95 dark:bg-slate-800 dark:text-slate-100"
              title="Przełącz tryb ciemny"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-hidden">
          {activeTab === "workout" ? (
            <WorkoutView
              workoutType={workoutType}
              setWorkoutType={setWorkoutType}
              currentRotation={automaticRotation}
              draftExercises={draftExercises}
              setDraftExercises={setDraftExercises}
              isEditingTemplates={isEditingTemplates}
              setIsEditingTemplates={setIsEditingTemplates}
              saveWorkout={saveWorkout}
              saveTemplates={syncTemplatesFromDraft}
              totalVolume={totalVolume}
              timer={timer}
              setTimerPreset={setTimerPreset}
              startTimer={startTimer}
              stopTimer={stopTimer}
              resetTimer={resetTimer}
              latestTodayWorkoutEntry={latestTodayWorkoutEntry}
            />
          ) : null}

          {activeTab === "library" ? (
            <ExerciseLibraryTab
              selectedNames={selectedNames}
              planNames={planNames}
              onPickCurrent={addExerciseToCurrentWorkout}
              onPickPlan={addExerciseToPlan}
              onOpenWorkout={() => setActiveTab("workout")}
            />
          ) : null}

          {activeTab === "weight" ? (
            <WeightView
              latestWeightEntry={latestWeightEntry}
              latestTodayWeightEntry={latestTodayWeightEntry}
              weightLogs={weightLogs}
              bodyWeightStats={bodyWeightStats}
              saveWeightEntry={saveWeightEntry}
              deleteWeightEntry={deleteWeightEntry}
            />
          ) : null}

          {activeTab === "warmup" ? <WarmupView workoutType={workoutType} /> : null}
          {activeTab === "stretch" ? <StretchView /> : null}
          {activeTab === "history" ? <HistoryView logs={logs} /> : null}
          {activeTab === "charts" ? <ChartView logs={logs} /> : null}
          {activeTab === "settings" ? (
            <SettingsView
              exportData={exportData}
              resetAllData={resetAllData}
              weeklyStats={weeklyStats}
              darkMode={darkMode}
              toggleDarkMode={() => setDarkMode((v) => !v)}
            />
          ) : null}
        </main>

        <nav
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/80 bg-white/95 px-2 py-1.5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95"
          style={{ paddingBottom: "calc(0.25rem + env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto flex max-w-[430px] gap-1 overflow-x-auto snap-x snap-mandatory md:max-w-6xl md:gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-w-[68px] snap-center flex-col items-center justify-center rounded-2xl px-2 py-2 text-[9px] font-semibold transition active:scale-95 sm:min-w-[72px] sm:text-[10px] ${
                    active ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <Icon size={15} />
                  <span className="mt-0.5 leading-none">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <AnimatePresence>
          {toast ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl dark:bg-white dark:text-slate-900"
            >
              {toast}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
