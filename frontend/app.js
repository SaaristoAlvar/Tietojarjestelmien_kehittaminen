// ============================================================
// ASETUKSET: Vaihda USE_MOCK_DATA = false, kun backendin T08 API on valmis
// ============================================================
const USE_MOCK_DATA = false;
const API_BASE_URL =
  window.location.origin && window.location.origin !== "null"
    ? window.location.origin
    : "http://127.0.0.1:5000";

// Vaalipiirit (vakaat tunnisteet + näyttönimet)
const CONSTITUENCIES = [
  { id: "ahvenanmaa", name: "Ahvenanmaan maakunnan vaalipiiri" },
  { id: "helsinki", name: "Helsingin vaalipiiri" },
  { id: "hame", name: "Hämeen vaalipiiri" },
  { id: "kaakkois-suomi", name: "Kaakkois-Suomen vaalipiiri" },
  { id: "keski-suomi", name: "Keski-Suomen vaalipiiri" },
  { id: "lappi", name: "Lapin vaalipiiri" },
  { id: "oulu", name: "Oulun vaalipiiri" },
  { id: "pirkanmaa", name: "Pirkanmaan vaalipiiri" },
  { id: "satakunta", name: "Satakunnan vaalipiiri" },
  { id: "savo-karjala", name: "Savo-Karjalan vaalipiiri" },
  { id: "uusimaa", name: "Uudenmaan vaalipiiri" },
  { id: "vaasa", name: "Vaasan vaalipiiri" },
  { id: "varsinais-suomi", name: "Varsinais-Suomen vaalipiiri" },
];

// Esimerkkidata Eduskunnan avoimen datan kentillä (sisältää ä, ö, å ja puuttuvan puolueen)
const MOCK_RESPONSE_META = {
  source: "Eduskunnan avoin data (kehitysaineisto)",
  updatedAt: "2026-11-29T18:00:00+02:00",
};

const MOCK_MPS = [
  {
    henkilonro: 1001,
    etunimet: "Aino Kyllikki",
    sukunimi: "Mäkinen",
    viimeisinEduskuntaryhma: "Sosialidemokraattinen eduskuntaryhmä",
    viimeisinVaalipiiri: "Helsingin vaalipiiri",
    vaalipiiriId: "helsinki",
  },
  {
    henkilonro: 1002,
    etunimet: "Björn Erik",
    sukunimi: "Åkerman",
    viimeisinEduskuntaryhma: "Ruotsalainen eduskuntaryhmä",
    viimeisinVaalipiiri: "Helsingin vaalipiiri",
    vaalipiiriId: "helsinki",
  },
  {
    henkilonro: 1003,
    etunimet: "Örjan",
    sukunimi: "Österman",
    viimeisinEduskuntaryhma: null, // US02: puuttuvan puolueen testitapaus
    viimeisinVaalipiiri: "Helsingin vaalipiiri",
    vaalipiiriId: "helsinki",
  },
  {
    henkilonro: 1004,
    etunimet: "Sanna-Maria",
    sukunimi: "Kärkkäinen",
    viimeisinEduskuntaryhma: "Kansallisen kokoomuksen eduskuntaryhmä",
    viimeisinVaalipiiri: "Uudenmaan vaalipiiri",
    vaalipiiriId: "uusimaa",
  },
  {
    henkilonro: 1005,
    etunimet: "Mikko",
    sukunimi: "Laine",
    viimeisinEduskuntaryhma: "Perussuomalaisten eduskuntaryhmä",
    viimeisinVaalipiiri: "Uudenmaan vaalipiiri",
    vaalipiiriId: "uusimaa",
  },
  {
    henkilonro: 1006,
    etunimet: "Liisa",
    sukunimi: "Pöyhönen",
    viimeisinEduskuntaryhma: "Keskustan eduskuntaryhmä",
    viimeisinVaalipiiri: "Oulun vaalipiiri",
    vaalipiiriId: "oulu",
  },
  {
    henkilonro: 1007,
    etunimet: "Väinö",
    sukunimi: "Ylä-Jääski",
    viimeisinEduskuntaryhma: "Vihreä eduskuntaryhmä",
    viimeisinVaalipiiri: "Pirkanmaan vaalipiiri",
    vaalipiiriId: "pirkanmaa",
  },
  {
    henkilonro: 1008,
    etunimet: "Åsa",
    sukunimi: "Nyström",
    viimeisinEduskuntaryhma: "Vasemmistoliiton eduskuntaryhmä",
    viimeisinVaalipiiri: "Varsinais-Suomen vaalipiiri",
    vaalipiiriId: "varsinais-suomi",
  },
  {
    henkilonro: 1009,
    etunimet: "Eero",
    sukunimi: "Näkkäläjärvi",
    viimeisinEduskuntaryhma: "Keskustan eduskuntaryhmä",
    viimeisinVaalipiiri: "Lapin vaalipiiri",
    vaalipiiriId: "lappi",
  },
];

// DOM-elementit
const constituencySelect = document.getElementById("constituency-select");
const nameSearchInput = document.getElementById("name-search");
const resultCountEl = document.getElementById("result-count");
const metaSourceEl = document.getElementById("meta-source");
const metaUpdatedEl = document.getElementById("meta-updated");
const statusAreaEl = document.getElementById("status-area");
const mpListEl = document.getElementById("mp-list");
const mpDetailDialog = document.getElementById("mp-detail-dialog");
const mpDetailContent = document.getElementById("mp-detail-content");

const partyStatsSection = document.getElementById("party-stats-section");
const partyStatsTitle = document.getElementById("party-stats-title");
const partyStatsSummary = document.getElementById("party-stats-summary");
const partyStatsList = document.getElementById("party-stats-list");

// Sovelluksen tila
let currentConstituencyId = "";
let currentMps = [];
let activeRequestId = 0; // Estää vanhan pyynnön ylikirjoittamasta uutta valintaa

// Alustus
function init() {
  populateConstituencySelect();
  constituencySelect.addEventListener("change", handleConstituencyChange);
  nameSearchInput.addEventListener("input", renderFilteredList);
}

function populateConstituencySelect() {
  CONSTITUENCIES.forEach((c) => {
    const option = document.createElement("option");
    option.value = c.id;
    option.textContent = c.name;
    constituencySelect.appendChild(option);
  });
}

// US01 & US03: Vaalipiirin vaihto
async function handleConstituencyChange() {
  const selectedId = constituencySelect.value;
  currentConstituencyId = selectedId;
  nameSearchInput.value = "";
clearPartyStats();

  if (!selectedId) {
    currentMps = [];
    nameSearchInput.disabled = true;
    mpListEl.innerHTML = "";
    statusAreaEl.innerHTML = "";
    resultCountEl.textContent = "Valitse vaalipiiri listasta.";
    return;
  }

  await loadMpsForConstituency(selectedId);
}

async function loadMpsForConstituency(constituencyId) {
  const requestId = ++activeRequestId;

  // US03: Tyhjennetään edellinen lista heti, ettei vanha data jää näkyviin virhetilassa
  currentMps = [];
  mpListEl.innerHTML = "";
  clearPartyStats();
  nameSearchInput.disabled = true;
  resultCountEl.textContent = "Ladataan edustajia...";
  showStatus("Ladataan valitun vaalipiirin edustajia...", "loading");

  try {
    const result = USE_MOCK_DATA
      ? await fetchMockMps(constituencyId)
      : await fetchApiMps(constituencyId);

    // Jos käyttäjä ehti vaihtaa vaalipiiriä kesken haun, ohitetaan vanha vastaus
    if (requestId !== activeRequestId) return;

    updateMeta(result.source, result.updatedAt);
    currentMps = Array.isArray(result.members) ? result.members : [];
    nameSearchInput.disabled = currentMps.length === 0;

    if (currentMps.length === 0) {
      clearPartyStats();
      resultCountEl.textContent = "0 edustajaa";
      showStatus("Valitussa vaalipiirissä ei ole edustajia.", "empty");
      return;
    }

    statusAreaEl.innerHTML = "";
    clearPartyStats();
    renderFilteredList();
  } catch (error) {
    if (requestId !== activeRequestId) return;

    currentMps = []; clearPartyStats();
    mpListEl.innerHTML = "";
    nameSearchInput.disabled = true;
    resultCountEl.textContent = "Tietojen haku epäonnistui.";
    showErrorStatus(
      "Edustajatietojen haku epäonnistui. Tarkista verkkoyhteys tai yritä uudelleen.",
      () => loadMpsForConstituency(constituencyId),
    );
  }
}

// Esimerkkihaku (simuloi pientä verkkoviivettä)
function fetchMockMps(constituencyId) {
  return new Promise((resolve) => {
    setTimeout(() => {
     const members = MOCK_MPS.filter(
        (mp) => constituencyId === "all" ||
            mp.vaalipiiriId === constituencyId,
      );
      resolve({
        source: MOCK_RESPONSE_META.source,
        updatedAt: MOCK_RESPONSE_META.updatedAt,
        members,
      });
    }, 250);
  });
}

// Varsinainen API-haku (käytetään kun T08 on valmis)
async function fetchApiMps(constituencyId) {
  const url = `${API_BASE_URL}/api/mps?constituency=${encodeURIComponent(constituencyId)}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data = await response.json();

  const normalizeMember = (mp) => {
    const rawParty = mp.viimeisinEduskuntaryhma ?? mp.party ?? null;

    return {
      henkilonro: mp.henkilonro ?? mp.personNumber,
      etunimet: mp.etunimet ?? mp.first,
      sukunimi: mp.sukunimi ?? mp.last,
      viimeisinEduskuntaryhma:
        typeof rawParty === "string"
          ? PARTY_NAMES[rawParty.toLocaleLowerCase("fi-FI")] || rawParty
          : rawParty,
      viimeisinVaalipiiri: mp.viimeisinVaalipiiri ?? mp.constituency ?? null,
      syntymavuosi: mp.syntymavuosi ?? mp.bornYear ?? null,
      syntymavuosiRaw: mp.bornYear ?? mp.syntymavuosi ?? null,
      istumapaikka: mp.istumapaikka ?? mp.seatNumber ?? null,
      ministeri: mp.minister ?? mp.ministeri ?? false,
      twitter: mp.twitter ?? null,
      picture: mp.picture ?? null,
    };
  };

  // Tukee sekä suoraa taulukkoa että { members, source, updatedAt } -rakennetta
  if (Array.isArray(data)) {
    return {
      source: null,
      updatedAt: null,
      members: data.map(normalizeMember),
    };
  }

  return {
    source: data.source || null,
    updatedAt: data.updatedAt || null,
    members: (data.members || []).map(normalizeMember),
  };
}

// Puolueiden prosenttiosuudet valitussa vaalipiirissä
function calculatePartyStats(members) {
  const total = members.length;
  if (total === 0) return [];

  const counts = new Map();

  members.forEach((mp) => {
    const hasParty = Boolean(
      mp.viimeisinEduskuntaryhma && mp.viimeisinEduskuntaryhma.trim(),
    );
    const partyName = hasParty
      ? mp.viimeisinEduskuntaryhma.trim()
      : "Puolue tuntematon";

    counts.set(partyName, (counts.get(partyName) || 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([party, count]) => ({
      party,
      count,
      percentage: (count / total) * 100,
    }))
    .sort(
      (a, b) =>
        b.count - a.count || a.party.localeCompare(b.party, "fi-FI"),
    );
}

function clearPartyStats() {
  if (!partyStatsSection || !partyStatsList) return;
  partyStatsSection.hidden = true;
  partyStatsList.innerHTML = "";
  if (partyStatsSummary) partyStatsSummary.textContent = "";
}

function renderPartyStats() {
  if (!partyStatsSection || !partyStatsList) return;

  const stats = calculatePartyStats(currentMps);
  if (stats.length === 0) {
    clearPartyStats();
    return;
  }

  const selectedConstituency = CONSTITUENCIES.find(
    (c) => c.id === currentConstituencyId,
  );
  const constituencyName = selectedConstituency
    ? selectedConstituency.name
    : "Valittu vaalipiiri";

  partyStatsTitle.textContent = `Puolueiden osuudet – ${constituencyName}`;
  partyStatsSummary.textContent = `Yhteensä ${currentMps.length} edustajaa`;
  partyStatsList.innerHTML = "";

  stats.forEach(({ party, count, percentage }) => {
    const li = document.createElement("li");
    li.className = "party-stat-item";

    const rowHeader = document.createElement("div");
    rowHeader.className = "party-stat-row";

    const nameEl = document.createElement("span");
    nameEl.className =
      party === "Puolue tuntematon"
        ? "party-stat-name party-stat-name--missing"
        : "party-stat-name";
    nameEl.textContent = party;

    const valueEl = document.createElement("span");
    valueEl.className = "party-stat-value";
    const formattedPct = percentage.toFixed(1).replace(".", ",");
    const seatLabel = count === 1 ? "1 edustaja" : `${count} edustajaa`;
    valueEl.textContent = `${formattedPct} % (${seatLabel})`;

    rowHeader.append(nameEl, valueEl);

    const barTrack = document.createElement("div");
    barTrack.className = "party-stat-bar-track";

    const barFill = document.createElement("div");
    barFill.className = "party-stat-bar-fill";
    barFill.style.width = `${percentage.toFixed(1)}%`;

    barTrack.appendChild(barFill);
    li.append(rowHeader, barTrack);
    partyStatsList.appendChild(li);
  });

  partyStatsSection.hidden = false;
}

// US14: Suodatus nimellä (ääkköset ja kirjainkoko huomioiden)
function renderFilteredList() {
  const query = nameSearchInput.value.trim().toLocaleLowerCase("fi-FI");

  const filtered = currentMps.filter((mp) => {
    const fullName = `${mp.etunimet || ""} ${mp.sukunimi || ""}`
      .trim()
      .toLocaleLowerCase("fi-FI");
    return fullName.includes(query);
  });

  mpListEl.innerHTML = "";

  if (filtered.length === 0) {
    resultCountEl.textContent = `0 / ${currentMps.length} edustajaa`;
    showStatus(
      `Haulla "${nameSearchInput.value.trim()}" ei löytynyt edustajia tästä vaalipiiristä.`,
      "empty",
    );
    return;
  }

  statusAreaEl.innerHTML = "";
  resultCountEl.textContent = query
    ? `Näytetään ${filtered.length} / ${currentMps.length} edustajaa`
    : `${filtered.length} edustajaa`;

  filtered.forEach((mp) => {
    const li = document.createElement("li");
    li.className = "mp-card";

    const infoDiv = document.createElement("div");
    infoDiv.className = "mp-info";

    const nameEl = document.createElement("button");
    nameEl.type = "button";
    nameEl.className = "mp-name-button";
    nameEl.textContent = `${mp.etunimet || ""} ${mp.sukunimi || ""}`.trim();
    nameEl.addEventListener("click", () => openMpDetails(mp));

    const constituencyEl = document.createElement("p");
    constituencyEl.className = "mp-constituency";
    constituencyEl.textContent = mp.viimeisinVaalipiiri || "";

    infoDiv.appendChild(nameEl);
    infoDiv.appendChild(constituencyEl);

    // US02: Puolue / eduskuntaryhmä (puuttuva arvo ei estä näkymistä)
    const partyEl = document.createElement("span");
    const hasParty = Boolean(
      mp.viimeisinEduskuntaryhma && mp.viimeisinEduskuntaryhma.trim(),
    );
    partyEl.className = hasParty ? "mp-party" : "mp-party mp-party--missing";
    partyEl.textContent = hasParty
      ? mp.viimeisinEduskuntaryhma
      : "Puolue tuntematon";

    li.appendChild(infoDiv);

    const partyColor = PARTY_COLORS[mp.viimeisinEduskuntaryhma];

    if (partyColor) {
      partyEl.style.backgroundColor = partyColor;
      partyEl.style.color = "#ffffff";

      if (["#FFDE00", "#F5C542", "#61BF1A"].includes(partyColor)) {
        partyEl.style.color = "#222222";
      }
    }

    li.appendChild(partyEl);
    mpListEl.appendChild(li);
  });
}
// US13: Lähde ja päivitysaika (ei arvata, jos tieto puuttuu)
function updateMeta(source, updatedAt) {
  metaSourceEl.textContent = source || "Ei saatavilla";

  if (!updatedAt) {
    metaUpdatedEl.textContent = "Ei saatavilla";
    return;
  }

  const parsedDate = new Date(updatedAt);
  metaUpdatedEl.textContent = Number.isNaN(parsedDate.getTime())
    ? updatedAt
    : parsedDate.toLocaleString("fi-FI");
}

function showStatus(message, type) {
  statusAreaEl.innerHTML = "";
  const box = document.createElement("div");
  box.className = `status-box status-box--${type}`;
  box.textContent = message;
  statusAreaEl.appendChild(box);
}

function showErrorStatus(message, onRetry) {
  statusAreaEl.innerHTML = "";
  const box = document.createElement("div");
  box.className = "status-box status-box--error";

  const text = document.createElement("p");
  text.style.margin = "0";
  text.textContent = message;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "retry-btn";
  button.textContent = "Yritä uudelleen";
  button.addEventListener("click", onRetry);

  box.appendChild(text);
  box.appendChild(button);
  statusAreaEl.appendChild(box);
}

async function openMpDetails(mp) {
  mpDetailContent.innerHTML = "";
  mpDetailContent.appendChild(
    createDetailRow("Ladataan", "Haetaan edustajan lisätietoja..."),
  );
  mpDetailDialog.showModal();

  try {
    const personNumber = mp.henkilonro;
    const response = await fetch(`${API_BASE_URL}/api/mps/${personNumber}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    mpDetailContent.innerHTML = "";

    const name =
      `${data.first || mp.etunimet || ""} ${data.last || mp.sukunimi || ""}`.trim();
    const title = document.createElement("h2");
    title.className = "mp-detail-title";
    title.textContent = name;
    mpDetailContent.appendChild(title);

    mpDetailContent.appendChild(
      createDetailRow(
        "Vaalipiiri",
        data.constituency || mp.viimeisinVaalipiiri || "Ei saatavilla",
      ),
    );
    mpDetailContent.appendChild(
      createDetailRow(
        "Puolue",
        PARTY_NAMES[(data.party || "").toLocaleLowerCase("fi-FI")] ||
          data.party ||
          mp.viimeisinEduskuntaryhma ||
          "Ei saatavilla",
      ),
    );
    mpDetailContent.appendChild(
      createDetailRow(
        "Syntymävuosi",
        data.bornYear ?? mp.syntymavuosiRaw ?? "Ei saatavilla",
      ),
    );
    mpDetailContent.appendChild(
      createDetailRow(
        "Istumapaikka",
        data.seatNumber ?? mp.istumapaikka ?? "Ei saatavilla",
      ),
    );
    mpDetailContent.appendChild(
      createDetailRow(
        "Ministeri",
        data.minister === true
          ? "Kyllä"
          : data.minister === false
            ? "Ei"
            : "Ei saatavilla",
      ),
    );

    if (data.twitter) {
      const row = createDetailRow("X / Twitter", "");
      const link = document.createElement("a");
      link.href = data.twitter;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = data.twitter;
      row.querySelector("dd").appendChild(link);
      mpDetailContent.appendChild(row);
    }
  } catch (error) {
    mpDetailContent.innerHTML = "";
    mpDetailContent.appendChild(
      createDetailRow("Virhe", "Edustajan lisätietoja ei voitu hakea."),
    );
  }
}

function createDetailRow(label, value) {
  const row = document.createElement("dl");
  row.className = "mp-detail-row";

  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = value;

  row.append(term, description);
  return row;
}

const PARTY_NAMES = {
  sdp: "Sosialidemokraattinen eduskuntaryhmä",
  sd: "Sosialidemokraattinen eduskuntaryhmä",
  kok: "Kansallisen kokoomuksen eduskuntaryhmä",
  ps: "Perussuomalaisten eduskuntaryhmä",
  kesk: "Keskustan eduskuntaryhmä",
  vihr: "Vihreä eduskuntaryhmä",
  vas: "Vasemmistoliiton eduskuntaryhmä",
  r: "Ruotsalainen eduskuntaryhmä",
  kd: "Kristillisdemokraattinen eduskuntaryhmä",
  liik: "Liike Nyt -eduskuntaryhmä",
};

const PARTY_COLORS = {
  "Sosialidemokraattinen eduskuntaryhmä": "#E11931",
  "Kansallisen kokoomuksen eduskuntaryhmä": "#0066A6",
  "Perussuomalaisten eduskuntaryhmä": "#FFDE00",
  "Keskustan eduskuntaryhmä": "#00954C",
  "Vihreä eduskuntaryhmä": "#61BF1A",
  "Vasemmistoliiton eduskuntaryhmä": "#D62976",
  "Ruotsalainen eduskuntaryhmä": "#F5C542",
  "Kristillisdemokraattinen eduskuntaryhmä": "#005B94",
  "Liike Nyt -eduskuntaryhmä": "#B4148C",
};

init();
