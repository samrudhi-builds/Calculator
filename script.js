const display = document.getElementById("inputbox");
const operators = new Set(["+", "-", "*", "/"]);
const pending = [];
let entry = "";
let error = "";
let replaceEntry = false;

function formatResult(value) {
  if (!Number.isFinite(value)) throw new Error("Result out of range");
  const rounded = Number(value.toPrecision(15));
  return String(Number.isFinite(rounded) ? rounded : value);
}

function evaluate() {
  let sum = 0;
  let term = Number(pending[0] ?? entry);

  for (let i = 1; i < pending.length; i += 2) {
    const next = Number(pending[i + 1] ?? entry);
    const operator = pending[i];
    if (operator === "*") {
      term *= next;
    } else if (operator === "/") {
      if (next === 0) throw new Error("Cannot divide by zero");
      term /= next;
    } else {
      sum += term;
      term = operator === "-" ? -next : next;
    }
  }

  return formatResult(sum + term);
}

function reset() {
  pending.length = 0;
  entry = "";
  error = "";
  replaceEntry = false;
}

function addOperator(operator) {
  replaceEntry = false;
  if (!entry && operator === "-") {
    entry = "-";
  } else if (entry && entry !== "-") {
    pending.push(entry, operator);
    entry = "";
  } else if (pending.length && operator !== "-") {
    pending[pending.length - 1] = operator;
    entry = "";
  }
}

function addToEntry(key) {
  if (replaceEntry) entry = "";
  replaceEntry = false;
  if (key === ".") {
    if (entry.includes(".")) return;
    if (!entry || entry === "-") entry += "0";
  }
  if (entry.length + key.length <= 16) entry += key;
}

function calculate(key) {
  if (!entry || entry === "-") {
    if (key === "=" && (pending.length || entry)) error = "Incomplete expression";
    return;
  }

  try {
    if (key === "%") {
      entry = formatResult(Number(entry) / 100);
    } else {
      entry = evaluate();
      pending.length = 0;
    }
    replaceEntry = true;
  } catch (problem) {
    error = problem.message;
  }
}

function pressKey(key) {
  if (key === "AC") {
    reset();
    return;
  }
  if (error) {
    if (key === "=" || key === "%") return;
    reset();
  }

  if (key === "DEL") {
    if (entry) {
      entry = entry.includes("e") ? "" : entry.slice(0, -1);
    } else if (pending.length) {
      pending.pop();
      entry = pending.pop();
    }
    replaceEntry = false;
  } else if (key === "=" || key === "%") {
    calculate(key);
  } else if (operators.has(key)) {
    addOperator(key);
  } else {
    addToEntry(key);
  }
}

for (const button of document.querySelectorAll(".keypad button")) {
  button.addEventListener("click", () => {
    pressKey(button.textContent.trim());
    display.value = error || [...pending, entry].join(" ").trim();
    display.classList.toggle("error", Boolean(error));
  });
}
