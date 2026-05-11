// src/pages/ExamplePage.tsx
// ─── Example integration page showing how to use CodePlayground ──────────────

import CodePlayground from "../components/CodePlayground";

const lessonHTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Button Exercise</title>
  </head>
  <body>
    <h1>Click the Button!</h1>
    <button id="btn">Click me</button>
    <p id="output"></p>
  </body>
</html>`;

const lessonCSS = `body {
  font-family: sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px;
  background: #f8fafc;
}

button {
  padding: 12px 28px;
  background: royalblue;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

button:hover {
  background: #2563eb;
}`;

const lessonJS = `const btn = document.getElementById("btn");
const output = document.getElementById("output");
let count = 0;

btn.addEventListener("click", () => {
  count++;
  output.textContent = \`You clicked \${count} time\${count !== 1 ? "s" : ""}!\`;
  console.log("Button clicked! Count:", count);
});`;

export default function ExamplePage() {
  return (
    <main className="min-h-screen bg-[#060910] p-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Lesson 3: DOM Events
        </h1>
        <p className="text-[#6b7280] mt-2 text-sm">
          Edit the code below and click <strong className="text-[#7dd3fc]">Run</strong> to see your changes live.
        </p>
      </header>

      {/* Basic usage with defaults */}
      <section className="mb-12">
        <h2 className="text-[#9ca3af] text-xs uppercase tracking-widest mb-3 font-semibold">
          Exercise — Default Starter
        </h2>
        <CodePlayground height="560px" />
      </section>

      {/* Custom lesson code */}
      <section>
        <h2 className="text-[#9ca3af] text-xs uppercase tracking-widest mb-3 font-semibold">
          Exercise — Button Click Counter
        </h2>
        <CodePlayground
          initialHTML={lessonHTML}
          initialCSS={lessonCSS}
          initialJS={lessonJS}
          height="560px"
        />
      </section>
    </main>
  );
}
