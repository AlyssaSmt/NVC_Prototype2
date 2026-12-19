// Kurzer Zugriff auf Elemente über ihre ID
function byId(id) {
  return document.getElementById(id);
}

// Inhalte von Kapitel 1
const questions = {
  observation: {
    answers: [
      "My roommate is incredibly lazy.",
      "There are dirty dishes in the sink.",
      "My roommate never cleans anything.",
      "My roommate does not respect me."
    ],
    feedback: [
      "“Lazy” is a judgement about a person. What could a camera capture in the kitchen?",
      "This describes something you can see. It leaves your roommate’s motives open.",
      "“Never” generalizes beyond this moment. Try describing just what you see today.",
      "Respect may matter to you. This statement guesses your roommate’s attitude. What can you see?"
    ],
    best: 1
  }
};
const feelings = ["Angry", "Frustrated", "Disappointed", "Sad", "Overwhelmed", "Confused", "Annoyed", "Tired", "Worried", "Calm"];
const strategies = ["To replace my roommate", "Someone to clean everything for me", "To prove that I am right"];
const needs = ["A clean home", ...strategies, "Respect", "Cooperation", "Cleanliness", "Order", "Consideration", "Understanding", "Reliability", "Fairness", "Support", "Rest"];

// Nur der Fortschritt, die Einstellungen und das Journal bleiben nach dem Schließen erhalten.
let data = {
  completed: false,
  entries: [],
  motion: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  guides: false
};
try {
  const stored = localStorage.getItem("nvc-story");
  if (stored) data = JSON.parse(stored);
} catch {
  byId("warning").hidden = false;
}

function saveData() {
  try {
    localStorage.setItem("nvc-story", JSON.stringify(data));
  } catch {
    byId("warning").hidden = false;
  }
}

let chapter = 1;
let choices = {};
let currentScreen = "home";
const steps = ["scene", "observation", "feelings", "needs", "request", "talk", "ending", "reflection"];
const titles = ["Step one", "Observation", "Feelings", "Need", "Request", "Conversation", "Outcome", "Reflection"];

// Navigation ohne Neuladen
function updateProgress(index) {
  byId("progress").hidden = index < 0;
  byId("progress").value = Math.min(index + 1, 7);
  document.querySelector(".tracks").hidden = index >= 0;
}

function showScreen(name) {
  byId("lesson").hidden = name !== "resources" || currentScreen !== "ending";
  byId("sheet").hidden = name !== "ending";
  currentScreen = name;
  const index = steps.indexOf(name);
  document.querySelectorAll("section").forEach(section => {
    section.hidden = section.id !== name;
  });
  document.querySelector("header").hidden = name === "home" || name === "map";
  byId("title").textContent = titles[index] || name[0].toUpperCase() + name.slice(1);
  updateProgress(index);
  if (name === "map") drawMap();
  if (name === "needs") closePicker();
  if (name === "request") positionWheels();
  if (name === "ending") setSheet(sheetState);
  if (name === "journal") loadJournalEntries();
  byId("home").classList.toggle("done", data.completed);
  byId("completed").textContent = data.completed ? 1 : 0;
  byId("count").textContent = data.entries.length;
  const screen = byId(name);
  screen.scrollTop = 0;
  screen.tabIndex = -1;
  screen.focus({preventScroll: true});
}

document.querySelectorAll("[data-go]").forEach(button => {
  button.onclick = () => showScreen(button.dataset.go);
});
byId("back").onclick = () => {
  const index = steps.indexOf(currentScreen);
  if (currentScreen === "resources" && !byId("lesson").hidden) showScreen("ending");
  else if (currentScreen === "ending") showScreen("map");
  else if (index < 0) showScreen("home");
  else if (index === 0) showScreen("map");
  else showScreen(steps[index - 1]);
};

// Die SVG-Bausteine stammen aus index.html. Nur feste Namen werden eingesetzt.
const reactions = ["happy", "thinking", "surprised", "confused", "encouraging"];

function showMascot(place, animal, mood) {
  const host = document.querySelector(place);
  let mouth = "mouth-" + mood;
  if (mood === "happy") mouth = animal === "jackal" ? "grin" : "smile";
  const label = animal === "jackal" ? "Jackal" : "Giraffe";
  const preview = host.classList.contains("mascot") && host.tagName === "BUTTON";
  if (preview) {
    host.setAttribute("aria-label", label + " is " + mood + ". Show next expression");
    host.onclick = () => {
      const next = (reactions.indexOf(mood) + 1) % reactions.length;
      showMascot(place, animal, reactions[next]);
    };
  }
  const oldDrawing = host.querySelector("svg");
  if (oldDrawing) oldDrawing.remove();
  host.insertAdjacentHTML("afterbegin", `
    <svg class="animal ${animal} ${mood}" viewBox="0 0 200 220"
         role="img" aria-label="${label} is ${mood}" aria-hidden="${preview}"
         fill="none" stroke="#48383a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <use href="#${animal}-body"/>
      <g class="animal-head">
        <use href="#${animal}-head"/>
        <use class="eyes" href="#eyes-${mood}"/>
        <use href="#${mouth}"/>
      </g>
    </svg>`);
}

showMascot("#home .mascot", "giraffe", "happy");
showMascot("#profile .mascot", "jackal", "happy");
// Die Karte beginnt unten links.
function drawMap() {
  showMascot("#map .mascot", "jackal", chapter === 1 ? "happy" : "thinking");
  byId("chapter").textContent = "Chapter " + chapter;
  byId("hint").textContent = chapter > 1 ? "Preview" : data.completed ? "Play again?" : "Start at 1!";
  const path = byId("path");
  path.replaceChildren();
  for (let number = 1; number <= 6; number++) {
    const open = chapter === 1 && number === 1;
    const button = document.createElement("button");
    button.className = open ? "level open" : "level";
    button.style.left = number % 2 ? "30%" : "70%";
    button.style.bottom = "auto";
    button.style.top = (6 - number) * 20 + "%";
    button.textContent = number;
    button.setAttribute("aria-label", "Level " + number + (open ? " · The Dirty Dishes" : " · Locked"));
    if (!open) {
      const lock = document.createElement("i");
      lock.className = "lock";
      button.append(lock);
    }
    button.onclick = () => {
      if (open) startLevel();
      else {
        byId("hint").textContent = "Coming soon";
        showMascot("#map .mascot", "jackal", "surprised");
      }
    };
    path.append(button);
    if (number < 6) {
      const line = document.createElement("div");
      line.className = "link";
      line.style.top = (5 - number) * 20 + "%";
      if (number % 2) line.style.transform = "scaleY(-1)";
      path.append(line);
    }
  }
}
byId("previous").onclick = () => {
  chapter = chapter === 1 ? 3 : chapter - 1;
  drawMap();
};
byId("next").onclick = () => {
  chapter = chapter === 3 ? 1 : chapter + 1;
  drawMap();
};

function startLevel() {
  choices = { feelings: [], needs: [], parts: [2, 1, 0] };
  byId("advice").hidden = true;
  updateNeed();
  buildWheels();
  byId("notes").value = "";
  byId("saved").textContent = "";
  byId("save").disabled = false;
  drawAnswers("observation");

  drawCloud("feelings", feelings);

  showScreen("scene");
}

// Beobachtung und Bitte
function drawAnswers(name) {
  const area = byId(name).querySelector(".answers");
  area.replaceChildren();
  const figure = document.createElement("div");
  figure.className = "figure";
  area.append(figure);
  showMascot("#" + name + " .figure", "jackal", "thinking");
  questions[name].answers.forEach((text, index) => {
    const button = document.createElement("button");
    button.textContent = text;
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => selectAnswer(name, index);
    area.append(button);
  });
  byId(name).querySelector(".feedback").textContent = "Choose one option.";
}

function selectAnswer(name, index) {
  const animal = index === questions[name].best ? "giraffe" : "jackal";
  const mood = index === questions[name].best ? "encouraging" : "confused";
  showMascot("#" + name + " .figure", animal, mood);
  choices[name] = questions[name].answers[index];
  byId(name).querySelectorAll(".answers button").forEach((button, i) => {
    button.setAttribute("aria-pressed", i === index);
  });
  const feedback = byId(name).querySelector(".feedback");
  feedback.textContent = (animal === "jackal" ? "Jackal · " : "Giraffe · ") + questions[name].feedback[index];
  const actions = document.createElement("div");
  const retry = document.createElement("button");
  retry.textContent = "Try again";
  retry.onclick = () => {
    drawAnswers(name);
    byId(name).querySelector("button").focus();
  };
  const next = document.createElement("button");
  next.className = "primary";
  next.textContent = "Continue →";
  next.onclick = () => showScreen("feelings");
  actions.append(retry, next);
  feedback.append(actions);
  feedback.scrollIntoView({block: "nearest"});
}

// Bis zu drei Gefühle in der Reihenfolge der Auswahl merken.
function drawCloud(name, words) {
  const cloud = byId(name).querySelector(".cloud");
  cloud.replaceChildren();
  words.forEach(word => {
    const button = document.createElement("button");
    button.textContent = word;
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => toggleWord(name, button);
    cloud.append(button);
  });
  updateCount(name);
  drawPeople();
  updateNeed();
}

function toggleWord(name, button) {
  const selected = choices[name];
  const word = button.textContent;
  if (selected.includes(word)) {
    selected.splice(selected.indexOf(word), 1);
  } else if (selected.length < 3) {
    selected.push(word);
  } else {
    byId(name).querySelector(".actions span").textContent = "Deselect one first.";
    return;
  }
  button.setAttribute("aria-pressed", selected.includes(word));
  updateCount(name);
  drawPeople();
  updateNeed();
}

function updateCount(name) {
  const count = choices[name].length;
  byId(name).querySelector(".actions span").textContent = count + " of 3 selected";
  byId(name).querySelector(".actions button").hidden = count === 0;
}


function joinWords(words) {
  if (words.length < 2) return words.join("");
  return words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}

// Journaltexte immer als reinen Text einfügen.
function saveJournalEntry() {
  const text = byId("notes").value.trim();
  if (!text) {
    byId("saved").textContent = "Write a reflection first.";
    byId("notes").focus();
    return;
  }
  data.entries.unshift({
    date: new Date().toLocaleDateString("en-GB"),
    chapter: 1, level: 1, text,
    scenario: "The Dirty Dishes", observation: choices.observation,
    request: choices.request, conversation: choices.conversation, result: choices.score,
    feelings: choices.feelings.slice(),
    needs: choices.needs.slice()
  });
  saveData();
  byId("saved").textContent = "Saved to Journal.";
  byId("save").disabled = true;
}
byId("save").onclick = saveJournalEntry;
byId("notes").oninput = () => {
  byId("save").disabled = false;
  byId("saved").textContent = "";
};

function loadJournalEntries() {
  const list = byId("entries");
  list.textContent = data.entries.length ? "" : "Your journal is empty. Finish a level to add a reflection.";
  data.entries.forEach((entry, index) => {
    const article = document.createElement("article");
    const title = document.createElement("strong");
    title.textContent = `${entry.date} · Chapter ${entry.chapter} · Level ${entry.level}`;
    const details = document.createElement("p");
    details.textContent = "Feelings: " + joinWords(entry.feelings) + "\nNeeds: " + joinWords(entry.needs);
    if (entry.conversation) {
      title.textContent += " · " + entry.scenario + " · " + entry.result + "%";
      details.textContent += "\n\n" + entry.conversation.join("\n");
    }
    const reflection = document.createElement("p");
    reflection.textContent = entry.text;
    const remove = document.createElement("button");
    remove.textContent = "Delete entry";
    remove.onclick = () => {
      if (!confirm("Delete this journal entry?")) return;
      data.entries.splice(index, 1);
      saveData();
      loadJournalEntries();
    };
    article.append(title, details, reflection, remove);
    list.append(article);
  });
}

// Einstellungen
function applySettings() {
  byId("phone").classList.toggle("no-motion", !data.motion);
  byId("phone").classList.toggle("show-guides", data.guides);
  byId("motion").checked = data.motion;
  byId("guides").checked = data.guides;
}
function resetProgress() {
  if (!confirm("Reset completed levels and delete all journal entries?")) return;
  data.completed = false;
  data.entries = [];
  chapter = 1;
  saveData();
  showScreen("home");
}
byId("reset").onclick = resetProgress;
byId("motion").onchange = byId("guides").onchange = () => {
  data.motion = byId("motion").checked;
  data.guides = byId("guides").checked;
  applySettings();
  saveData();
};


// Dieselben Figuren mit wechselnder Mimik und Körperhaltung
function person(roommate, mood = "", pose = "") {
  const skin = roommate ? "#bd7959" : "#ffd0ac";
  const shirt = roommate ? "#75c6bc" : "#b5a7f3";
  const hair = roommate ? "#403039" : "#914c37";
  const sad = ["Sad", "Worried", "Disappointed", "Overwhelmed", "Tired"].includes(mood);
  const tense = ["Angry", "Frustrated", "Annoyed"].includes(mood);
  const smile = ["Happy", "Calm"].includes(mood);
  const brows = sad ? "M32 37l10 -5M58 32l10 5" : tense ? "M32 32l11 6M57 38l11 -6" :
    mood === "Confused" ? "M32 30q6 -6 11 0M57 36h11" : "M32 35q5 -3 10 -1M58 34q5 -2 10 1";
  const sit = pose === "sit";
  const arms = sit ? "M70 77Q69 108 33 104" : tense ? "M28 75L20 97L62 89M71 75L79 95L38 89" : "M29 75Q16 90 18 115M71 75Q84 90 82 115";
  const back = pose === "back";
  return `<svg viewBox="0 0 100 180" role="img" aria-label="${roommate ? "Roommate" : "You"} ${mood}"
    stroke="#40343e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="${skin}">
    <ellipse cx="50" cy="172" rx="43" ry="6" fill="#546484" opacity=".14" stroke="none"/>
    <g transform="${sit ? "translate(0 46)" : ""}">
      ${sit ? "" : `<path fill="#405675" d="M27 105H73L76 163H55L49 126L44 163H23Z"/>
      <path fill="white" d="M23 160H44V172H15Q13 163 23 160M55 160H76Q87 162 85 172H55Z"/>`}
      <path fill="${shirt}" d="M25 114L29 69Q50 55 71 69L76 114Q50 120 25 114Z"/>
      ${sit ? '<path fill="#536987" d="M78 105Q81 128 41 125H9L14 81Q20 65 34 86Q51 63 58 92Z"/><path fill="#536987" d="M34 86L29 125H51L56 97"/>' : ""}
      <path d="${arms}" fill="none" stroke-width="15"/>
      <path d="${arms}" fill="none" stroke="${shirt}" stroke-width="10"/>
      <g transform="rotate(${sit ? -24 : mood === "Confused" ? 11 : 0} 50 55)">
        ${roommate ? "" : '<circle cx="27" cy="18" r="15" fill="#914c37"/>'}
        <rect x="19" y="9" width="62" height="59" rx="28" fill="${back ? hair : skin}"/>
        <path fill="${hair}" d="${roommate ? "M19 41Q5 29 18 22Q14 9 32 10Q41 -3 55 8Q74 2 76 16Q92 20 81 41L72 25Q59 32 50 24Q35 32 25 26Z" : "M19 44C-1 0 94 -16 81 44Q68 39 61 19Q50 32 19 44Z"}"/>
        ${back ? "" : `<path d="${brows}" fill="none"/>
        <path d="${smile ? "M33 44q5 -7 10 0M57 44q5 -7 10 0" : "M38 43v2M62 43v2"}" stroke-width="4" fill="none"/>
        <path d="M43 55Q50 ${smile ? 63 : sad || tense ? 48 : 55} 57 55" fill="none"/>`}
      </g>
    </g></svg>`;
}

function drawPeople() {
  document.querySelectorAll(".player").forEach(box => {
    box.innerHTML = person(false, box.closest(".opening") ? "" : choices.feelings[0]);
  });
  document.querySelectorAll(".roommate").forEach(box => box.innerHTML = person(true));
}
byId("gather").onclick = async () => {
  const target = document.querySelector("#feelings .player").getBoundingClientRect();
  const flights = [];
  if (data.motion) {
    document.querySelectorAll(".cloud [aria-pressed=true]").forEach(button => {
      const box = button.getBoundingClientRect();
      const x = target.x + target.width / 2 - box.x - box.width / 2;
      const y = target.y + target.height / 2 - box.y - box.height / 2;
      flights.push(button.animate([{translate: "0 0"}, {translate: x+"px "+y+"px", scale: .1, opacity: 0}], 430).finished);
    });
  }
  await Promise.all(flights);
  if (currentScreen === "feelings" && choices.feelings.length) showScreen("needs");
};

// Suchfeld und Vorschläge
showMascot("#tip span", "giraffe", "thinking");
byId("tip").onclick = () => {
  byId("advice").hidden = !byId("advice").hidden;
  byId("advice").textContent = "What matters to you? Can you meet that need in more than one way?";
};
function updateNeed() {
  const need = choices.needs[0];
  choices.needPhrase = need?.toLowerCase().replace(" i am", " I am");
  byId("sentence").textContent = "I feel " + joinWords(choices.feelings).toLowerCase() +
    " because I need" + (need ? " " + choices.needPhrase + "." : "…");
  byId("choose").textContent = (need ? "Change need" : "Choose a need") + " ▾";
  document.querySelector("#needs .primary").disabled = !need;
}
function closePicker() {
  byId("picker").hidden = true;
  byId("choose").setAttribute("aria-expanded", "false");
}
function suggestions() {
  const list = byId("options");
  list.replaceChildren();
  for (const need of needs) {
    if (!need.toLowerCase().includes(byId("search").value.trim().toLowerCase())) continue;
    const button = document.createElement("button");
    button.textContent = need;
    button.setAttribute("aria-pressed", choices.needs.includes(need));
    button.onclick = () => {
      choices.needs = [need];
      updateNeed();
      closePicker();
      byId("choose").focus();
    };
    list.append(button);
  }
  if (!list.children.length) list.textContent = "No matches. Try another word.";
}
byId("choose").onclick = () => {
  if (!byId("picker").hidden) return closePicker();
  byId("picker").hidden = false;
  byId("choose").setAttribute("aria-expanded", "true");
  byId("search").value = "";
  suggestions();
  byId("search").focus();
  byId("options").querySelector("[aria-pressed=true]")?.scrollIntoView({block:"nearest"});
};
byId("search").oninput = suggestions;
byId("needs").onkeydown = event => {
  if (event.key === "Escape") closePicker();
};
byId("needs").onclick = event => {
  if (!event.target.closest("#choose, #picker")) closePicker();
};

// Drei unabhängige Walzen mit wiederholten Wörtern für den Übergang am Ende
const columns = [
  ["Could you", "Would you be willing to", "Please", "You must"],
  ["wash", "clean", "put away"],
  ["your dishes before dinner", "the plates after eating", "your cups this evening", "the dishes right now"]
];
function preview() {
  const words = columns.map((column, i) => column[choices.parts[i]]);
  choices.request = words.join(" ") + (choices.parts[0] < 2 ? "?" : choices.parts[0] === 2 ? "." : "!");
  byId("preview").textContent = choices.request;
}
function positionWheels() {
  document.querySelectorAll(".reel").forEach((reel, i) => {
    reel.scrollTop = (columns[i].length * 2 + choices.parts[i] - 1) * reel.firstChild.getBoundingClientRect().height;
  });
}
window.addEventListener("resize", () => {
  if (currentScreen === "request") positionWheels();
});
function buildWheels() {
  byId("wheels").replaceChildren();
  columns.forEach((column, i) => {
    const box = document.createElement("div");
    box.innerHTML = '<button aria-label="Previous word">⌃</button><div class="reel"></div><button aria-label="Next word">⌄</button>';
    byId("wheels").append(box);
    const reel = box.querySelector(".reel");
    const height = () => reel.firstChild.getBoundingClientRect().height;
    const row = () => Math.round(reel.scrollTop / height()) + 1;
    let drag;
    function move(index) {
      reel.scrollTo({top: (index - 1) * height(), behavior: data.motion ? "smooth" : "instant"});
    }
    for (let j = 0; j < column.length * 5; j++) {
      const word = document.createElement("button");
      word.textContent = column[j % column.length];
      word.tabIndex = -1;
      word.onclick = () => move(j);
      reel.append(word);
    }
    box.firstChild.onclick = () => move(row() - 1);
    box.lastChild.onclick = () => move(row() + 1);
    reel.onscroll = () => {
      if (!height()) return;
      choices.parts[i] = row() % column.length;
      preview();
    };
    reel.onscrollend = () => {
      if (!drag && height()) reel.scrollTop = (2 * column.length + row() % column.length - 1) * height();
    };
    reel.onwheel = event => {
      event.preventDefault();
      move(row() + Math.sign(event.deltaY));
    };
    reel.onpointerdown = event => {
      if (event.pointerType !== "mouse") return;
      drag = {y:event.clientY, top:reel.scrollTop};
    };
    reel.onpointermove = event => {
      if (!drag || !event.buttons || Math.abs(drag.y - event.clientY) < 4) return;
      reel.setPointerCapture(event.pointerId);
      reel.style.scrollSnapType = "none";
      reel.scrollTop = drag.top + drag.y - event.clientY;
    };
    reel.onpointerleave = event => { if (!reel.hasPointerCapture(event.pointerId)) drag = null; };
    reel.onpointercancel = reel.onpointerup = () => {
      drag = null;
      reel.style.scrollSnapType = "";
    };
  });
  preview();
}

// Nur die bestätigte Kombination zählt. Jedes Kriterium ist 20 Punkte wert.
function evaluate() {
  const [start, action] = choices.parts;
  const objective = choices.observation === questions.observation.answers[questions.observation.best];
  const need = !strategies.includes(choices.needs[0]);
  const respectful = start !== 3;
  const concrete = action !== 1;
  const choice = start < 2;
  choices.score = [objective, need, respectful, concrete, choice].filter(Boolean).length * 20;
  const tips = [];
  if (!respectful) tips.push("“You must” can sound like an order.");
  if (!concrete) tips.push("Specify what “clean” means here, such as washing the dishes.");
  if (!choice) tips.push("Ask about willingness to leave room for a no.");
  return [
    objective ? "" : questions.observation.feedback[questions.observation.answers.indexOf(choices.observation)],
    "",
    need ? "" : "That describes one solution. What would it give you, such as support or fairness?",
    tips.join(" ")
  ];
}

let line = 0;
byId("confirmRequest").onclick = () => {
  const tips = evaluate();
  const happy = choices.score >= 60;
  const action = columns[1][choices.parts[1]] + " " + columns[2][choices.parts[2]].replace("your", "my");
  choices.conversation = [
    "You · " + choices.observation,
    "You · I feel " + joinWords(choices.feelings).toLowerCase() + "…",
    "You · Because I need " + choices.needPhrase + ".",
    "You · " + choices.request,
    happy ? "Roommate · I didn’t realize it bothered you. I’ll " + action + "." :
      "Roommate · I feel like you’re blaming me.",
    happy ? "You · Thank you. That would really help me." : "You · That didn’t go the way I expected."
  ];
  prepareReview(tips);
  line = 0;
  showScreen("talk");
  speak();
};

function cast(id, ending) {
  const happy = choices.score >= 60;
  const left = ending ? person(false, happy ? "Happy" : "Sad", happy ? "" : "sit") : person(false, choices.feelings[0]);
  const right = person(true, ending && happy ? "Happy" : "Confused", ending && !happy ? "back" : "");
  const host = byId(id);
  host.className = "cast " + (ending ? happy ? "together" : "apart" : "");
  host.innerHTML = document.querySelector(".kitchen .sink").outerHTML +
    '<div class="left">' + left + '</div><div class="right">' + right + '</div><div class="guide"></div><div class="friend"></div>';
  showMascot("#"+id+" .guide", "giraffe", ending ? "encouraging" : "thinking");
  showMascot("#"+id+" .friend", "jackal", ending && happy ? "happy" : "surprised");
}
function speak() {
  if (line === 4) {
    const happy = choices.score >= 60;
    data.completed = true;
    saveData();
    byId("exchange").innerHTML = choices.conversation.slice(4).map(text => "<p>"+text+"</p>").join("") +
      (happy ? "" : "<small>Giraffe · Take a breath. You can try again.</small>");
    cast("finalCast", true);
    document.querySelector("#reflection label").textContent = happy ?
      "What helped you communicate your feelings and needs?" : "What could you express differently next time?";
    sheet.classList.add("arriving");
    sheet.onanimationend = () => sheet.classList.remove("arriving");
    sheetState = 0;
    showScreen("ending");
    return;
  }
  if (!line) cast("cast", false);
  byId("speech").innerHTML = "<strong>" + choices.conversation[line] + "</strong><small>Tap to continue →</small>";
}
byId("speech").onclick = () => { line++; speak(); };
byId("cast").onclick = byId("speech").onclick;

// Auswertung und passendes Beispiel in den vorhandenen Lerninhalten
function prepareReview(tips) {
  const labels = ["Observation", "Feeling", "Need", "Request"];
  const values = [choices.observation, joinWords(choices.feelings), choices.needs[0], choices.request];
  const praise = ["You described what you could actually see.", "You named your feelings. Each one is welcome.",
    "You identified what is important to you.", "Your request names a clear action and leaves room for a no."];
  const examples = ["I see dirty dishes in the sink.", "I feel frustrated.", "I need cooperation.",
    "Would you be willing to wash your dishes before dinner?"];
  byId("answers").innerHTML = labels.map((label, i) => `
    <article><strong>${i+1}. ${label}</strong><p>Your answer<br>“${values[i]}”</p>
    <p>Feedback<br>${tips[i] || praise[i]}</p></article>`).join("");
  const focus = tips.findIndex(Boolean);
  const i = focus < 0 ? 3 : focus;
  const explanation = document.querySelectorAll("#resources dd")[i].textContent;
  byId("lesson").innerHTML = `<button class="primary">← Back to results</button>
    <article><h2>${labels[i]}</h2><p>${explanation}</p><p>You chose “${values[i]}”</p>
    <p>Another way to say it</p><strong>“${examples[i] === values[i] ? "Could you wash the plates after eating?" : examples[i]}”</strong>
    <div class="pair"><span></span><p>Giraffe · ${tips[i] || praise[i]}</p></div></article>`;
  showMascot("#lesson span", "giraffe", "thinking");
  byId("lesson").querySelector("button").onclick = () => showScreen("ending");
  byId("outcome").textContent = choices.score >= 60 ? "You found a solution together!" : "You can try a different approach.";
}
byId("repeat").onclick = startLevel;
byId("learn").onclick = () => showScreen("resources");

// Das Blatt wird am Griff bewegt. Ganz geöffnet scrollen die Antworten separat.
const sheet = byId("sheet");
const levels = [20, 55, 96];
let sheetState = 0;
let frame;
function animateScore() {
  cancelAnimationFrame(frame);
  const start = performance.now();
  function paint(now) {
    const fraction = data.motion ? Math.max(0, Math.min(1, (now - start) / 800)) : 1;
    const percent = Math.round(choices.score * fraction);
    byId("ring").style.setProperty("--score", percent + "%");
    byId("ring").firstChild.textContent = percent + "%";
    if (fraction < 1) frame = requestAnimationFrame(paint);
  }
  paint(start);
}
function setSheet(state) {
  sheetState = state;
  sheet.dataset.state = state;
  sheet.style.height = levels[state] + "%";
  byId("handle").setAttribute("aria-label", state === 2 ? "Collapse results" : "Expand results");
  byId("review").inert = state !== 2;
  if (state !== 2) byId("review").scrollTop = 0;
  if (state === 1) animateScore();
}
let pull;
let moved = false;
sheet.onpointerdown = event => {
  if (event.target.closest("#exit") || (sheetState === 2 && !event.target.closest("#handle"))) return;
  moved = false;
  event.target.setPointerCapture(event.pointerId);
  pull = {y:event.clientY, height:sheet.offsetHeight};
};
sheet.onpointermove = event => {
  if (!pull) return;
  const delta = pull.y - event.clientY;
  if (Math.abs(delta) < 4 && !moved) return;
  moved = true;
  sheet.setPointerCapture(event.pointerId);
  sheet.style.transition = "none";
  sheet.style.height = Math.min(96, Math.max(20, (pull.height + delta) * 100 / byId("phone").clientHeight)) + "%";
};
sheet.onpointerup = sheet.onpointercancel = event => {
  if (!pull) return;
  const distance = pull.y - event.clientY;
  pull = null;
  sheet.style.transition = "";
  const height = sheet.offsetHeight * 100 / byId("phone").clientHeight;
  let next = height < 37.5 ? 0 : height < 75.5 ? 1 : 2;
  if (next === sheetState && Math.abs(distance) > 40) next += Math.sign(distance);
  if (moved) setSheet(Math.max(0, Math.min(2, next)));
};
byId("handle").onclick = event => {
  if (!moved || !event.detail) setSheet(sheetState === 2 ? 1 : sheetState + 1);
};

// Start erst nach der Einrichtung aller Bedienelemente
applySettings();
showScreen("home");
