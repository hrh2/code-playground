# CodePlayground — Sandpack-Powered Code Editor for E-Learning

A production-ready, beginner-friendly code playground component built with **React**, **TypeScript**, **TailwindCSS**, and **Sandpack**. Drop it into any lesson page to give students an in-browser HTML/CSS/JS editor with a live preview and console — no server required.

---

## Table of Contents

1. [What You Get](#what-you-get)
2. [Installation](#installation)
3. [Dependencies](#dependencies)
4. [How to Integrate](#how-to-integrate)
5. [Example Usage](#example-usage)
6. [How Sandpack Works](#how-sandpack-works)
7. [Security Considerations](#security-considerations)
8. [Folder Structure](#folder-structure)
9. [Customization Guide](#customization-guide)
10. [Future Improvements](#future-improvements)

---

## What You Get

| Feature | Details |
|---|---|
| **Three editors** | HTML, CSS, JavaScript tabs |
| **Live preview** | Sandpack iframe updates on Run |
| **Console panel** | Toggle-able, shows `console.log` output |
| **Run button** | Forces a hard reload of the preview |
| **Reset button** | Restores all files to starter code |
| **Custom starter code** | Pass props to set per-lesson defaults |
| **Dark theme** | Carefully tuned dark palette |
| **Syntax highlighting** | Provided by Sandpack / CodeMirror 6 |
| **TypeScript** | Fully typed props and internals |

---

## Installation

### 1. Start with a Vite + React + TypeScript project

```bash
npm create vite@latest my-elearning-app -- --template react-ts
cd my-elearning-app
```

### 2. Install Tailwind CSS

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Add to `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
};
```

Add to `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3. Install Sandpack

```bash
npm install @codesandbox/sandpack-react
```

> **That's it.** No other packages are needed. Sandpack bundles CodeMirror, its own bundler, and the iframe preview internally.

---

## Dependencies

| Package | Version | Purpose |
|---|---|---|
| `react` | ^18 | UI framework |
| `react-dom` | ^18 | DOM renderer |
| `typescript` | ^5 | Type safety |
| `tailwindcss` | ^3 | Utility-first CSS |
| `@codesandbox/sandpack-react` | ^2 | Editor + Preview + Console |

All Sandpack internals (CodeMirror 6, bundler, iframe) are included in `@codesandbox/sandpack-react` — no extra installs.

---

## How to Integrate

### 1. Copy the component file

Place `CodePlayground.tsx` into your `src/components/` folder:

```
src/
  components/
    CodePlayground.tsx   ← drop it here
```

### 2. Import and use it

```tsx
import CodePlayground from "./components/CodePlayground";

export default function LessonPage() {
  return (
    <main>
      <h1>Lesson 1: Hello World</h1>
      <CodePlayground />
    </main>
  );
}
```

That's all you need for a working playground with default starter code.

---

## Example Usage

### Default starter code

```tsx
<CodePlayground />
```

Uses the built-in HTML/CSS/JS starters.

---

### Custom height

```tsx
<CodePlayground height="700px" />
```

---

### Custom starter code (per-lesson)

```tsx
const lessonHTML = `<!DOCTYPE html>
<html>
  <body>
    <h1 id="title">Change me!</h1>
  </body>
</html>`;

const lessonCSS = `h1 { color: tomato; }`;

const lessonJS = `document.getElementById("title").textContent = "Hello from JS!";`;

<CodePlayground
  initialHTML={lessonHTML}
  initialCSS={lessonCSS}
  initialJS={lessonJS}
  height="600px"
/>
```

---

### Props Reference

```ts
interface CodePlaygroundProps {
  initialHTML?: string;  // Starter HTML (includes full <!DOCTYPE html> doc)
  initialCSS?: string;   // Starter CSS
  initialJS?: string;    // Starter JavaScript
  height?: string;       // Any CSS height value. Default: "600px"
}
```

All props are optional — the component works with zero configuration.

---

## How Sandpack Works

Sandpack is an open-source in-browser code execution environment built by CodeSandbox. Here's the simplified flow:

```
┌──────────────────────────────────────────────────────┐
│  Your React app                                       │
│                                                       │
│  ┌─────────────────────┐   ┌───────────────────────┐ │
│  │  SandpackProvider   │   │  SandpackPreview      │ │
│  │  (manages state,    │──▶│  (sandboxed <iframe>) │ │
│  │   files, bundler)   │   │                       │ │
│  └─────────────────────┘   └───────────────────────┘ │
│           │                                           │
│  ┌────────▼────────────┐   ┌───────────────────────┐ │
│  │  SandpackCodeEditor │   │  SandpackConsole      │ │
│  │  (CodeMirror 6)     │   │  (captures logs)      │ │
│  └─────────────────────┘   └───────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

1. **`SandpackProvider`** wraps everything. It holds the file system (your HTML/CSS/JS) and the in-browser bundler.
2. **`SandpackCodeEditor`** is a full-featured code editor powered by CodeMirror 6. It reads/writes files inside the Provider.
3. **`SandpackPreview`** renders the output in an isolated `<iframe>`. The iframe communicates with the bundler via `postMessage`.
4. **`SandpackConsole`** intercepts `console.log`, `console.error`, etc. from the iframe and displays them.
5. **`useSandpack()`** is a hook that gives you programmatic access to the file system (to change active file, update files, etc.).

The bundler runs **entirely in the browser** using a Service Worker — no Node.js server is required at runtime.

---

## Security Considerations

### Iframe sandboxing
Sandpack renders user code in an `<iframe>` with a `sandbox` attribute. This means:
- No access to the parent page's DOM or JavaScript
- No access to cookies or localStorage of your domain
- Network requests from student code are blocked by default

### No server execution
Student code **never runs on your server**. The bundler is 100% client-side. This eliminates the most dangerous class of code execution vulnerabilities.

### XSS in the editor
The editor itself is safe — student input is treated as source code, not rendered HTML in your app. Only the isolated Sandpack iframe executes it.

### Content Security Policy (CSP)
If you add a strict CSP header to your app, you'll need to allow:
- `frame-src https://codesandbox.io` (if using cloud bundler)
- `worker-src blob:` (for the in-browser Service Worker bundler)

### Data persistence
By default, `CodePlayground` stores **no student code** — it's ephemeral session state. If you want to save student work, wire the Sandpack file state to your own backend (see Future Improvements).

---

## Folder Structure

Recommended placement in a Vite + React project:

```
my-elearning-app/
├── public/
├── src/
│   ├── components/
│   │   └── CodePlayground.tsx     ← the component
│   ├── pages/
│   │   └── LessonPage.tsx         ← example page using it
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## Customization Guide

### Change the color theme

Inside `CodePlayground.tsx`, find the `theme` prop on `<SandpackProvider>` and edit the `colors` object:

```tsx
theme={{
  colors: {
    surface1: "#0f1117",   // Editor background
    surface2: "#151820",   // Sidebar / hover
    surface3: "#1e2130",   // Border / active tab
    accent:   "#7dd3fc",   // Highlight color (currently sky blue)
    base:     "#e2e8f0",   // Default text
    // ...
  }
}}
```

### Change the font

```tsx
theme={{
  font: {
    mono: "'Fira Code', monospace",
    size: "14px",
    lineHeight: "1.8",
  }
}}
```

Don't forget to load the font (e.g., via Google Fonts in `index.html`).

### Change the default starter code

Edit the constants at the top of `CodePlayground.tsx`:

```ts
const DEFAULT_HTML = `...your HTML...`;
const DEFAULT_CSS  = `...your CSS...`;
const DEFAULT_JS   = `...your JS...`;
```

### Change the split ratio (editor vs preview)

Find the two `flex: "0 0 50%"` values in the `SandpackLayout` section and adjust them (they must add to 100%):

```tsx
// 60% editor, 40% preview:
style={{ flex: "0 0 60%" }}  // editor
style={{ flex: "0 0 40%" }}  // preview
```

### Enable auto-run (remove the Run button requirement)

In `SandpackProvider`, set:

```tsx
options={{
  recompileMode: "immediate",
  recompileDelay: 500,
}}
```

Then you can hide the Run button since the preview updates automatically.

---

## Future Improvements

Here are production features worth adding once the MVP is working:

| Feature | Description |
|---|---|
| **Save student work** | Serialize Sandpack file state and POST to your API on blur |
| **Completion tracking** | Add a "Submit" button that validates output against expected DOM state |
| **Hints system** | Reveal hints progressively (after N failed runs) |
| **Diff view** | Show what changed vs. the starter code |
| **Multiple file support** | Extend to multi-file projects (e.g., React, Vue) |
| **TypeScript support** | Add a `.ts` tab using the `react-ts` Sandpack template |
| **Mobile layout** | Stack editor and preview vertically below a breakpoint |
| **Autosave to localStorage** | Keep student progress across page reloads |
| **Instructor mode** | Lock certain files (e.g., HTML-only lessons) via `readOnly` prop |
| **Tests panel** | Run simple assertion tests against student output |

---

## License

MIT — free to use in personal and commercial e-learning projects.
