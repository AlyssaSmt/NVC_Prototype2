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
  },
  request: {
    answers: [
      "Clean your dishes right now!",
      "Why do I always have to do everything?",
      "Would you be willing to wash your dishes before dinner today?",
      "You need to stop being so lazy."
    ],
    feedback: [
      "The action is clear. A command can sound like a demand. Try asking about willingness and leave room for a no.",
      "“Always” can sound like an accusation. Try naming one action that would help today.",
      "This request names a specific action and time. Being open to a no keeps it a request.",
      "“Lazy” labels your roommate and may sound accusing. What specific action could you invite?"
    ],
    best: 2
  }
};
const feelings = ["Angry", "Frustrated", "Disappointed", "Sad", "Overwhelmed", "Confused", "Annoyed", "Tired", "Worried", "Calm"];
const needs = ["Respect", "Cooperation", "Cleanliness", "Order", "Consideration", "Understanding", "Reliability", "Fairness", "Support", "Rest"];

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
const steps = ["scene", "observation", "feelingIntro", "feelings", "needIntro", "needs", "requestIntro", "request", "summary", "reflection"];
const titles = ["Step one", "Observation", "Step two", "Feelings", "Step three", "Needs", "Step four", "Request", "Summary", "Reflection"];

// Navigation ohne Neuladen
function updateProgress(index) {
  byId("progress").hidden = index < 0;
  byId("progress").value = Math.min(index + 1, 8);
  document.querySelector(".tracks").hidden = index >= 0;
}

function showScreen(name) {
  currentScreen = name;
  const index = steps.indexOf(name);
  document.querySelectorAll("section").forEach(section => {
    section.hidden = section.id !== name;
  });
  document.querySelector("header").hidden = name === "home" || name === "map";
  byId("title").textContent = titles[index] || name[0].toUpperCase() + name.slice(1);
  updateProgress(index);
  if (name === "map") drawMap();
  if (name === "summary") showSummary();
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
  if (index < 0) showScreen("home");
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
showMascot("#summary .mascot", "giraffe", "encouraging");
showMascot("#feelingIntro .character", "jackal", "surprised");
showMascot("#needIntro .character", "giraffe", "thinking");
showMascot("#requestIntro .character", "giraffe", "encouraging");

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
  choices = { feelings: [], needs: [] };
  byId("notes").value = "";
  byId("saved").textContent = "";
  byId("save").disabled = false;
  drawAnswers("observation");
  drawAnswers("request");
  drawCloud("feelings", feelings);
  drawCloud("needs", needs);
  showScreen("scene");
}

// Beobachtung und Bitte
function drawAnswers(name) {
  const area = byId(name).querySelector(".answers");
  area.replaceChildren();
  const figure = document.createElement("div");
  figure.className = "figure";
  area.append(figure);
  showMascot("#" + name + " .figure", name === "observation" ? "jackal" : "giraffe", "thinking");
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
  const animal = name === "observation" ? "jackal" : "giraffe";
  const mood = index === questions[name].best ? "encouraging" : "confused";
  showMascot("#" + name + " .figure", animal, mood);
  choices[name] = questions[name].answers[index];
  byId(name).querySelectorAll(".answers button").forEach((button, i) => {
    button.setAttribute("aria-pressed", i === index);
  });
  const feedback = byId(name).querySelector(".feedback");
  feedback.textContent = questions[name].feedback[index];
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
  next.onclick = () => showScreen(name === "observation" ? "feelingIntro" : "summary");
  actions.append(retry, next);
  feedback.append(actions);
  feedback.scrollIntoView({block: "nearest"});
}

// Gefühle und Bedürfnisse haben dieselben Auswahlregeln.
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
}

function updateCount(name) {
  const count = choices[name].length;
  byId(name).querySelector(".actions span").textContent = count + " of 3 selected";
  byId(name).querySelector(".actions button").hidden = count === 0;
}

// Das Beispiel nutzt immer die sachliche Beobachtung und die offene Bitte.
function joinWords(words) {
  if (words.length < 2) return words.join("");
  return words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
}

function showSummary() {
  data.completed = true;
  saveData();
  const results = byId("results");
  results.replaceChildren();
  for (const key of ["observation", "feelings", "needs", "request"]) {
    const label = document.createElement("dt");
    label.textContent = key[0].toUpperCase() + key.slice(1);
    const value = document.createElement("dd");
    value.textContent = Array.isArray(choices[key]) ? joinWords(choices[key]) : choices[key];
    results.append(label, value);
  }
  const feeling = joinWords(choices.feelings).toLowerCase();
  const need = joinWords(choices.needs).toLowerCase();
  const request = questions.request.answers[questions.request.best];
  byId("message").textContent = `Example: “When I see dirty dishes in the sink, I feel ${feeling} because I need ${need}. ${request}”`;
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
applySettings();
showScreen("home");
