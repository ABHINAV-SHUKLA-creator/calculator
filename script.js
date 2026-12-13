"use strict";

/**
 * Calculator logic is kept in a class, separate from the DOM wiring below.
 * State:
 *   current   - the number being typed / shown (string, to keep "0." and "5." intact)
 *   previous  - the left operand once an operator is chosen (string)
 *   operation - "+", "-", "*", "/" or null
 *   overwrite - true when the next digit should start a new number
 *   error     - true when showing an error message
 */
const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };
const MAX_DIGITS = 15;

class Calculator {
  constructor() {
    this.history = [];
    this.clear();
  }

  clear() {
    this.current = "0";
    this.previous = "";
    this.operation = null;
    this.overwrite = false;
    this.error = false;
  }

  delete() {
    if (this.error) return this.clear();
    if (this.overwrite) return; // don't edit a computed result digit by digit
    const isSingleDigit =
      this.current.length === 1 ||
      (this.current.length === 2 && this.current.startsWith("-"));
    this.current = isSingleDigit ? "0" : this.current.slice(0, -1);
  }

  appendNumber(digit) {
    if (this.error) this.clear();
    if (this.overwrite) {
      this.current = "0";
      this.overwrite = false;
    }
    if (digit === "." && this.current.includes(".")) return;
    const digitCount = this.current.replace(/[-.]/g, "").length;
    if (digitCount >= MAX_DIGITS) return;

    if (this.current === "0" && digit !== ".") this.current = digit;
    else this.current += digit;
  }

  chooseOperation(op) {
    if (this.error) return;
    // Chain: 2 + 3 + ... evaluates 2 + 3 before storing the new operator
    if (this.operation && !this.overwrite) {
      this.evaluate();
      if (this.error) return;
    }
    this.operation = op;
    this.previous = this.current;
    this.overwrite = true;
  }

  equals() {
    if (this.error || !this.operation) return;
    this.evaluate();
  }

  percent() {
    if (this.error) return;
    this.current = this.clean(parseFloat(this.current) / 100);
    this.overwrite = true;
  }

  toggleSign() {
    if (this.error || this.current === "0") return;
    this.current = this.current.startsWith("-")
      ? this.current.slice(1)
      : "-" + this.current;
  }

  evaluate() {
    const a = parseFloat(this.previous);
    const b = parseFloat(this.current);
    let result;

    switch (this.operation) {
      case "+": result = a + b; break;
      case "-": result = a - b; break;
      case "*": result = a * b; break;
      case "/":
        if (b === 0) return this.fail("Cannot divide by zero");
        result = a / b;
        break;
      default: return;
    }

    if (!Number.isFinite(result)) return this.fail("Result too large");

    const text = this.clean(result);
    this.history.unshift({
      expression: `${format(this.previous)} ${SYMBOLS[this.operation]} ${format(this.current)}`,
      result: text,
    });

    this.current = text;
    this.previous = "";
    this.operation = null;
    this.overwrite = true;
  }

  fail(message) {
    this.current = message;
    this.previous = "";
    this.operation = null;
    this.error = true;
  }

  // 0.1 + 0.2 gives 0.30000000000000004 in JS; trim floating-point noise.
  clean(number) {
    return String(parseFloat(number.toPrecision(12)));
  }
}

/* ---------- formatting ---------- */

function format(str) {
  if (str.includes("e")) return str; // scientific notation: leave as is
  const negative = str.startsWith("-");
  const [intPart, decPart] = str.replace("-", "").split(".");
  const grouped = Number(intPart).toLocaleString("en-US");
  return (negative ? "-" : "") + grouped + (decPart !== undefined ? "." + decPart : "");
}

/* ---------- DOM wiring ---------- */

const calc = new Calculator();
const previousEl = document.getElementById("previous");
const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history-list");
const opButtons = document.querySelectorAll("[data-operator]");

function render() {
  currentEl.textContent = calc.error ? calc.current : format(calc.current);
  currentEl.classList.toggle("error", calc.error);

  const len = currentEl.textContent.length;
  currentEl.classList.toggle("small", !calc.error && len > 10 && len <= 15);
  currentEl.classList.toggle("tiny", !calc.error && len > 15);

  previousEl.textContent = calc.operation
    ? `${format(calc.previous)} ${SYMBOLS[calc.operation]}`
    : "";

  opButtons.forEach((btn) =>
    btn.classList.toggle(
      "selected",
      calc.overwrite && btn.dataset.operator === calc.operation
    )
  );

  renderHistory();
}

function renderHistory() {
  historyEl.innerHTML = "";
  if (calc.history.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Calculations you finish will show up here.";
    historyEl.appendChild(li);
    return;
  }
  calc.history.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.expression} = ${format(item.result)}`;
    li.title = "Click to reuse this result";
    li.addEventListener("click", () => {
      calc.clear();
      calc.current = item.result;
      calc.overwrite = true;
      render();
    });
    historyEl.appendChild(li);
  });
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;

  if (btn.dataset.number !== undefined) calc.appendNumber(btn.dataset.number);
  else if (btn.dataset.operator) calc.chooseOperation(btn.dataset.operator);
  else {
    switch (btn.dataset.action) {
      case "clear": calc.clear(); break;
      case "delete": calc.delete(); break;
      case "percent": calc.percent(); break;
      case "sign": calc.toggleSign(); break;
      case "equals": calc.equals(); break;
    }
  }
  render();
});

document.getElementById("clear-history").addEventListener("click", () => {
  calc.history = [];
  render();
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  if (/^[0-9]$/.test(e.key) || e.key === ".") calc.appendNumber(e.key);
  else if (["+", "-", "*", "/"].includes(e.key)) {
    e.preventDefault(); // "/" opens quick-find in some browsers
    calc.chooseOperation(e.key);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault(); // stop Enter from re-clicking a focused button
    calc.equals();
  } else if (e.key === "Backspace") calc.delete();
  else if (e.key === "Escape") calc.clear();
  else if (e.key === "%") calc.percent();
  else return;

  render();
});

render();
