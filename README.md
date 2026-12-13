# Calculator

A responsive calculator built with vanilla HTML, CSS and JavaScript. No frameworks, no `eval()`.

## Features

- Add, subtract, multiply, divide, with chained operations (`2 + 3 × 4` evaluates left to right, like a handheld calculator)
- Decimals, percent, plus/minus toggle, backspace, all-clear
- Keyboard support: `0-9 . + - * /`, `Enter` or `=` to calculate, `Backspace` to delete, `Esc` to clear, `%` for percent
- Divide-by-zero and overflow handled with a clear message
- Floating-point cleanup (`0.1 + 0.2` shows `0.3`)
- Calculation history; click an entry to reuse its result
- Thousands separators and automatic font shrinking for long numbers
- Mobile friendly, visible keyboard focus, respects reduced-motion settings

## Run it

Open `index.html` in a browser. There is nothing to install or build.

## Project structure

```
index.html   page structure and buttons
style.css    layout and theme
script.js    Calculator class (logic) + DOM wiring (events, rendering)
```

## How it works

The `Calculator` class holds the state (`current`, `previous`, `operation`) and has no knowledge of the DOM. The bottom of `script.js` connects button clicks and key presses to the class and re-renders the display. Keeping logic and UI separate makes the logic easy to test.

## Possible next steps

- Operator precedence (`2 + 3 × 4 = 14`) using the shunting-yard algorithm
- Scientific functions (square root, powers, trig)
- Unit tests with Jest