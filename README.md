# Numora — Number System Converter

**Numora** is a fast, 100% client-side educational Number System Suite built with **React**, **Vite**, and arbitrary-precision **`BigInt`** arithmetic. It provides base conversion, multi-base arithmetic, binary bitwise operations, and radix complement calculations with live validation and dynamic step-by-step mathematical explanations.

---

## Key Features

### 1. Number System Converter
- **Standard Mode (Bases 2, 8, 10, 16):** All 12 directed conversion routes between Binary, Octal, Decimal, and Hexadecimal, supporting both integers and fractional values.
- **Custom Base Mode (Bases 2–10):** Supports Binary (2), Ternary (3), Quaternary (4), Quinary (5), Senary (6), Septenary (7), Octal (8), Nonary (9), and Decimal (10) across all 81 routes using a two-step **Source → Decimal → Target** derivation.
- **Stat Values & KaTeX Copy:** Displays equivalent values in **Decimal (10)**, **Binary (2)**, **Octal (8)**, **Hexadecimal (16)**, **Base 32 (32)**, and **Base 36 (36)**, with one-click KaTeX/LaTeX formatted copy (e.g., $(EE)_{16} = (11101110)_2 (238)_{10} (356)_8$).
- **Dynamic Step Generator:** Repeated division & multiplication, positional weight expansion (including negative powers), 3-bit/4-bit grouping & mapping, and two-step Octal ↔ Hexadecimal bridges.

### 2. Number System Arithmetic
- **Supported Bases:** Binary (Base 2), Octal (Base 8), Decimal (Base 10), and Hexadecimal (Base 16).
- **Operations:** Addition (`+`), Subtraction (`−`), Multiplication (`×`), and Division (`÷`).
- **Full Number Support:** Handles arbitrary-precision `BigInt` integers, **fractional numbers**, and **negative values**, displaying both the base result (plus Quotient & Remainder for integer division) and Decimal verification.

### 3. Binary Bitwise Operations
- **Operations:** `AND (&)`, `OR (|)`, `XOR (^)`, `NOT (~)` with configurable `4 / 8 / 16 / 32 / 64`-bit width, `Left Shift (<<)`, and `Right Shift (>>)`.
- **Fractional & Signed Support:** Supports fixed-point fractional binary numbers and negative binary inputs via Two's Complement alignment, complete with bit-by-bit truth-table explanations.

### 4. Number System Complements
- **Supported Complements:** `1's`, `2's` (Binary), `7's`, `8's` (Octal), `9's`, `10's` (Decimal), `15's`, and `16's` (Hexadecimal).
- **Cross-Base & Live Auto-Calculation:** Supports selecting an independent input base (Binary, Octal, Decimal, or Hexadecimal), computes results automatically while typing, and handles **fractional** and **negative** inputs with digit-by-digit step breakdowns.

### 5. Complement Arithmetic
- **Operations & Methods:** Signed **Addition (`A + B`)** and **Subtraction (`A − B`)** using **1's Complement** or **2's Complement** across **Decimal**, **Octal**, and **Hexadecimal** inputs.
- **Automatic Bit Sizing & Flags:** Converts inputs to signed binary (`8-bit`, `16-bit`, `32-bit`+), displays step-by-step binary addition, and reports **Binary Result**, **Final Decimal**, **Bit Length**, **Carry**, **Sign Bit**, and **Overflow** in separate stat cards.

---

## UI Previews

### Converter
![Numora Converter UI](./assets/converter-ui.svg)

### Arithmetic Operations
![Numora Arithmetic UI](./assets/arithmetic-ui.svg)

### Bitwise Operations 
![Numora Bitwise UI](./assets/bitwise-ui.svg)

### Complements 
![Numora Complements UI](./assets/complements-ui.svg)

### Complement Arithmetic
![Numora Complement Arithmetic UI](./assets/complement-arithmetic-ui.svg)


---

### Installation & Local Development

```bash
git clone https://github.com/With-ALIF/Number-System-Converter.git
cd Number-System-Converter
```
#### Install Dependencies & Start Dev Server

```bash
npm install
npm run dev
```

---

## Deployment

### GitHub Pages (Included Workflow)
This repository includes [.github/workflows/deploy.yml](./.github/workflows/deploy.yml)

### Vercel
This repository includes [vercel.json](./vercel.json) preconfigured for Vite:

---

## License

Licensed under the [MIT License](./LICENSE). Developed with by **Alif**.
