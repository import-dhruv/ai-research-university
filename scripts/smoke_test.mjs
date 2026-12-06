// End-to-end smoke test: real browser, real interactions, real persistence.
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const base = process.env.SMOKE_BASE ?? "http://localhost:3100";
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--ignore-certificate-errors"],
});
const page = await browser.newPage();
const errors = [];
// Vercel Analytics loads /_vercel/insights/script.js, which only exists on a
// Vercel deployment. On a local `next start` it 404s; ignore exactly those
// console messages so the check still catches every other 404.
const isLocal = base.includes("localhost");
const analytics404 = [];
page.on("response", (r) => {
  if (r.status() === 404 && r.url().includes("/_vercel/insights/script.js")) analytics404.push(r.url());
});
const RESOURCE_404 = /Failed to load resource: the server responded with a status of 404 \(Not Found\)/;
page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
page.on("console", (m) => {
  if (m.type() !== "error") return;
  if (isLocal && RESOURCE_404.test(m.text()) && analytics404.length > 0) { analytics404.pop(); return; }
  errors.push(`${page.url()} :: ${m.text()}`);
});

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

// Dashboard hydration and planner
await page.goto(base, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.body.innerText.includes("min ·") && !document.body.innerText.includes("0 min · 0 tasks"), { timeout: 10000 }).catch(() => {});
const dash = await page.evaluate(() => document.body.innerText);
check("dashboard planner produces tasks", /[1-9]\d* min · [1-9]\d* tasks/.test(dash), dash.match(/\d+ min · \d+ tasks/)?.[0] ?? "none");

// Task state change + persistence
await page.goto(`${base}/concept/gradient-descent`, { waitUntil: "networkidle0" });
await page.waitForSelector('button');
const before = await page.evaluate(() => document.body.innerText.match(/Current state: (\w+)/)?.[1]);
const advance = await page.$$("button");
for (const b of advance) {
  const t = await b.evaluate((el) => el.textContent ?? "");
  if (t.includes("Mark")) { await b.click(); break; }
}
await new Promise((r) => setTimeout(r, 300));
const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("airu.state.v1") ?? "{}").taskStates?.["lesson-gradient-descent"]);
check("task state persists to localStorage", !!stored, `before=${before} stored=${stored}`);

// Assessments interaction
await page.goto(`${base}/assessments?concept=gradient-descent`, { waitUntil: "networkidle0" });
const revealButtons = await page.$$("button");
let revealed = false;
for (const b of revealButtons) {
  const t = await b.evaluate((el) => el.textContent ?? "");
  if (t.includes("reveal rubric")) { await b.click(); revealed = true; break; }
}
await new Promise((r) => setTimeout(r, 250));
const assessText = await page.evaluate(() => document.body.innerText);
check("assessment solution reveals", revealed && assessText.includes("Solution"), "");

// Practical task library (10,000 tasks, filterable and paginated)
await page.goto(`${base}/tasks`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("Full library"))?.click();
});
await new Promise((r) => setTimeout(r, 300));
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.trim() === "practical")?.click();
});
await new Promise((r) => setTimeout(r, 400));
const taskText = await page.evaluate(() => document.body.innerText);
check("10,000 practical tasks browsable", /10,000/.test(taskText) && /page 1 \/ 400/.test(taskText), taskText.match(/[\d,]+ · \d+ min today/)?.[0] ?? "");
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("Next →"))?.click();
});
await new Promise((r) => setTimeout(r, 300));
const page2 = await page.evaluate(() => document.body.innerText);
check("task library pagination works", page2.includes("page 2 / 400"), "");

// Knowledge graph: readable two-level navigation
await page.goto(`${base}/graph`, { waitUntil: "networkidle0" });
const graphTop = await page.evaluate(() => document.body.innerText);
check("graph starts at domain overview", /18 domains/i.test(graphTop) && graphTop.includes("cross-domain prerequisite links"), "");
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("Generative AI"))?.click();
});
await new Promise((r) => setTimeout(r, 400));
const graphDomain = await page.evaluate(() => document.body.innerText);
check("graph drills into a domain", /concepts · \d+ edges/.test(graphDomain) && graphDomain.includes("All domains"), "");

// Reference lessons and quality audit
await page.goto(`${base}/reference`, { waitUntil: "networkidle0" });
const refText = await page.evaluate(() => document.body.innerText);
check("reference lessons render", /Thirteen lessons that teach their own subject/.test(refText) && refText.includes("LLM-as-a-Judge") && refText.includes("Rank–nullity theorem") && refText.includes("Quantifiers"), "");
await page.goto(`${base}/reference/llm-as-a-judge`, { waitUntil: "networkidle0" });
const refDetail = await page.evaluate(() => document.body.innerText);
check("reference lesson is topic specific", /Position-swap debiasing/i.test(refDetail) && /swap agreement/i.test(refDetail), "");
await page.goto(`${base}/quality`, { waitUntil: "networkidle0" });
const qualityText = await page.evaluate(() => document.body.innerText);
check("quality audit separates authorship from score", /What is hand-authored/.test(qualityText) && /generated templates/i.test(qualityText) && /not measure correctness/i.test(qualityText), "");

// Generated template honesty
await page.goto(`${base}/concept/mathematics--propositions-and-truth-values`, { waitUntil: "networkidle0" });
const templateText = await page.evaluate(() => document.body.innerText);
check("template page labels itself and drops the generic mastery rubric", /generated template/i.test(templateText) && /No mastery rubric is shown/i.test(templateText) && !/Push a repository containing/i.test(templateText), "");

// Core path
await page.goto(`${base}/start`, { waitUntil: "networkidle0" });
const startText = await page.evaluate(() => document.body.innerText);
check("core path orders hand-authored lessons", /nineteen lessons that teach their subject/i.test(startText) && startText.includes("Rank–nullity theorem") && startText.includes("Transformer Architecture") && /Stage 4 of 4/i.test(startText), "");
check("core path excludes templates explicitly", /generated templates/i.test(startText) && /not a lesson/i.test(startText), "");

// Hand-authored concept correctness and rendering
await page.goto(`${base}/concept/linear-algebra--rank-nullity-theorem`, { waitUntil: "networkidle0" });
const rankNullityText = await page.evaluate(() => document.body.innerText);
const rankNullityErrors = await page.$$eval(".katex-error", (els) => els.length);
check("rank-nullity teaches the actual theorem", rankNullityText.includes("basis of the kernel") && rankNullityText.includes("dim") && rankNullityText.includes("nullity"), "");
check("rank-nullity formulas render without KaTeX errors", rankNullityErrors === 0, `${rankNullityErrors} errors`);
await page.goto(`${base}/concept/transformer-architecture`, { waitUntil: "networkidle0" });
const transformerText = await page.evaluate(() => document.body.innerText);
const transformerErrors = await page.$$eval(".katex-error", (els) => els.length);
check("transformer page teaches the block", /multi-head self-attention/i.test(transformerText) && /causal mask/i.test(transformerText) && /LayerNorm/i.test(transformerText), "");
check("transformer formulas render without KaTeX errors", transformerErrors === 0, `${transformerErrors} errors`);
await page.goto(`${base}/concept/mathematics--quantifiers`, { waitUntil: "networkidle0" });
const quantifierText = await page.evaluate(() => document.body.innerText);
check("quantifiers page teaches quantifier order", /there exists a raven that is not black/i.test(quantifierText) && /quantifier order/i.test(quantifierText), "");
await page.goto(`${base}/concept/gradient-descent`, { waitUntil: "networkidle0" });
const gdText = await page.evaluate(() => document.body.innerText);
const gdErrors = await page.$$eval(".katex-error", (els) => els.length);
check("gradient descent corrected worked example", gdText.includes("550") && gdText.includes("916") && gdText.includes("56"), "");
check("gradient descent formulas render without KaTeX errors", gdErrors === 0, `${gdErrors} errors`);

// Derivation laboratory
await page.goto(`${base}/derivations`, { waitUntil: "networkidle0" });
const derivationText = await page.evaluate(() => document.body.innerText);
check("derivation library renders", /524 derivations to work through/.test(derivationText) && /Hand-authored/i.test(derivationText) && /First-principles method/i.test(derivationText), "");
await page.goto(`${base}/derivations/der-optimization-0`, { waitUntil: "networkidle0" });
const derivationDetail = await page.evaluate(() => document.body.innerText);
check("derivation detail has steps and verification", /derivation steps/i.test(derivationDetail) && /numerical verification/i.test(derivationDetail) && /guided outline/i.test(derivationDetail), "");
for (const [id, needle] of [
  ["der-flag-0", "Cauchy–Schwarz"],
  ["der-flag-1", "outer product"],
  ["der-flag-2", "softmax Jacobian"],
  ["der-flag-3", "fixed point"],
  ["der-flag-4", "Jensen"],
  ["der-flag-10", "DDPM"],
  ["der-flag-14", "arithmetic intensity"],
  ["der-flag-15", "online softmax"],
]) {
  await page.goto(`${base}/derivations/${id}`, { waitUntil: "networkidle0" });
  const text = await page.evaluate(() => document.body.innerText);
  const errs = await page.$$eval(".katex-error", (els) => els.length);
  const crux = await page.evaluate(() => document.body.innerText.includes("THE CRUX STEP"));
  check(`deep derivation ${id} is topic-specific`, new RegExp(needle, "i").test(text) && crux && /hand-authored/i.test(text), "");
  check(`deep derivation ${id} renders math`, errs === 0, `${errs} KaTeX errors`);
}

// Research platform
await page.goto(`${base}/research`, { waitUntil: "networkidle0" });
const researchLibraryText = await page.evaluate(() => document.body.innerText);
check("research library lists all documents and domains", /Research documents and domain frontiers/i.test(researchLibraryText) && /18.*research documents/is.test(researchLibraryText) && researchLibraryText.includes("Mechanistic Interpretability and Causal Evidence"), "");
for (const [domainId, needle] of [["machine-learning", "Generalization and Empirical Risk"], ["reinforcement-learning", "Sample Efficiency and Offline RL"], ["mathematics", "Logic and Proof as a Research Language"]]) {
  await page.goto(`${base}/domain/${domainId}`, { waitUntil: "networkidle0" });
  const hub = await page.evaluate(() => document.body.innerText);
  check(`domain ${domainId} research hub`, /The scientific problem/i.test(hub) && /Critical research analysis/i.test(hub) && /Open research frontier/i.test(hub) && hub.includes(needle) && /Topic taxonomy/i.test(hub), "");
}
for (const [domainId, slug, needle] of [
  ["machine-learning", "generalization-and-empirical-risk", "empirical risk"],
  ["research-specializations", "mechanistic-interpretability-and-causal-evidence", "intervention"],
  ["gpu-infrastructure", "io-aware-attention-and-serving", "roofline"],
]) {
  await page.goto(`${base}/domain/${domainId}/research/${slug}`, { waitUntil: "networkidle0" });
  const doc = await page.evaluate(() => document.body.innerText);
  const errs = await page.$$eval(".katex-error", (els) => els.length);
  check(`research document ${slug} is substantive`, new RegExp(needle, "i").test(doc) && /Open research questions/i.test(doc) && /Document map/i.test(doc) && /Research literature/i.test(doc), "");
  check(`research document ${slug} renders math`, errs === 0, `${errs} KaTeX errors`);
}

// Paper Writing Studio (local-first drafting, verified citations, PDF export)
const downloadDir = "/tmp/opencode/airu-downloads";
fs.mkdirSync(downloadDir, { recursive: true });
for (const f of fs.readdirSync(downloadDir)) fs.rmSync(`${downloadDir}/${f}`, { force: true });
const cdp = await page.createCDPSession();
await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: downloadDir });
await page.goto(`${base}/paper-writing`, { waitUntil: "networkidle0" });
const studioText = await page.evaluate(() => document.body.innerText);
check("paper writing studio renders", /Write the paper, not the formatting/i.test(studioText) && /Download PDF/i.test(studioText) && /Reference manager/i.test(studioText) && /Empirical study/.test(studioText), "");
await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => b.textContent === "Theory paper")?.click(); });
const theoryText = await page.evaluate(() => document.body.innerText);
check("paper template switching changes sections", theoryText.includes("Notation and assumptions") && theoryText.includes("Proofs"), "");
await page.evaluate(() => {
  const input = document.querySelector("input.input");
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(input, "Test paper on gradient descent");
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.evaluate(() => {
  const search = [...document.querySelectorAll("input")].find((x) => x.placeholder?.includes("library papers"));
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(search, "Attention Is All You Need");
  search.dispatchEvent(new Event("input", { bubbles: true }));
});
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "add")?.click(); });
const citationText = await page.evaluate(() => document.body.innerText);
check("citation manager uses verified library metadata", citationText.includes("Ashish Vaswani") && citationText.includes("NeurIPS"), "");
await page.evaluate(() => { [...document.querySelectorAll("button")].find((b) => b.textContent?.includes("Download PDF"))?.click(); });
await new Promise((r) => setTimeout(r, 2500));
const files = fs.readdirSync(downloadDir).filter((f) => f.endsWith(".pdf"));
const pdfOk = files.length > 0 && fs.readFileSync(`${downloadDir}/${files[0]}`).subarray(0, 4).toString() === "%PDF";
check("paper writing studio exports a real PDF", pdfOk, files.join(", "));
await page.reload({ waitUntil: "networkidle0" });
const persisted = await page.evaluate(() => (document.querySelector("input.input") ?? {}).value);
check("draft persists locally across reload", String(persisted).includes("Test paper on gradient descent"), String(persisted));

// Visual Atlas: every concept and paper rendered
await page.goto(`${base}/atlas`, { waitUntil: "networkidle0" });
const atlasCounts = await page.evaluate(() => ({
  concepts: document.querySelectorAll('[data-atlas-item="concept"]').length,
  papers: document.querySelectorAll('[data-atlas-item="paper"]').length,
}));
check("atlas renders every concept and paper", atlasCounts.concepts === 900 && atlasCounts.papers === 1987, JSON.stringify(atlasCounts));

// Open source contribution section
await page.goto(`${base}/opensource`, { waitUntil: "networkidle0" });
const ossText = await page.evaluate(() => document.body.innerText);
check("open source section renders", /132 repositories worth contributing to/.test(ossText) && ossText.includes("pytorch/pytorch"), "");

// Experiment Studio (three separate sections)
await page.goto(`${base}/experiments`, { waitUntil: "networkidle0" });
const expHub = await page.evaluate(() => document.body.innerText);
check("experiment studio hub renders", /6,675 designed experiments/.test(expHub) && expHub.includes("Reinforcement Learning Experiments"), "");
for (const track of ["rl", "interpretability", "evals"]) {
  await page.goto(`${base}/experiments/${track}`, { waitUntil: "networkidle0" });
  const t = await page.evaluate(() => document.body.innerText);
  check(`experiment section ${track} renders`, /experiments in this section/.test(t) && t.length > 500, "");
}

// Practical laboratory scale
await page.goto(`${base}/labs`, { waitUntil: "networkidle0" });
const labsText = await page.evaluate(() => document.body.innerText);
check("labs library exceeds 1000", /1024 hands-on labs/.test(labsText) && labsText.includes("Show interactive visualizers"), "");

// Expanded reading library
await page.goto(`${base}/reading`, { waitUntil: "networkidle0" });
const readingText = await page.evaluate(() => document.body.innerText);
check("reading library expanded", /AI for chemistry/.test(readingText) && /structured reading sequences/i.test(readingText), "");

// Research-grade project library
await page.goto(`${base}/projects`, { waitUntil: "networkidle0" });
const projectsText = await page.evaluate(() => document.body.innerText);
check("research project library present", /853/.test(projectsText) && projectsText.includes("Research-grade only"), "");
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("Research-grade only"))?.click();
});
await new Promise((r) => setTimeout(r, 300));
const researchText = await page.evaluate(() => document.body.innerText);
check("research-only filter works", /508 found/.test(researchText), "");

// Research heroes / motivation reading
await page.goto(`${base}/biographies`, { waitUntil: "networkidle0" });
const bios = await page.evaluate(() => document.body.innerText);
check("biographies render", /30 biographies/.test(bios) && bios.includes("Geoffrey Hinton"), "");
await page.goto(`${base}/biographies/geoffrey-hinton`, { waitUntil: "networkidle0" });
const bioDetail = await page.evaluate(() => document.body.innerText);
check("biography detail shows obstacle and lesson", /the obstacle/i.test(bioDetail) && /when you feel lost/i.test(bioDetail), "");

// One-paper-at-a-time guided study
await page.goto(`${base}/papers/transformer2017/study`, { waitUntil: "networkidle0" });
const stage1 = await page.evaluate(() => document.body.innerText);
check("paper study stage 1 renders", stage1.includes("1. Problem & motivation") && stage1.includes("Stage 1 of 14"), "");
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("Mark complete & continue"))?.click();
});
await new Promise((r) => setTimeout(r, 350));
const stage2 = await page.evaluate(() => document.body.innerText);
const paperProg = await page.evaluate(() => JSON.parse(localStorage.getItem("airu.state.v1") ?? "{}").paperProgress?.["transformer2017"]?.completed?.length ?? 0);
check("paper study advances one stage and persists", stage2.includes("2. Prior work & positioning") && paperProg === 1, `completed=${paperProg}`);

// Research workspace CRUD
await page.goto(`${base}/workspace?tab=ideas`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("New idea"))?.click();
});
await new Promise((r) => setTimeout(r, 300));
const ideas = await page.evaluate(() => JSON.parse(localStorage.getItem("airu.state.v1") ?? "{}").ideas?.length ?? 0);
check("research idea created and persisted", ideas >= 1, `ideas=${ideas}`);

// Visualizer interaction
await page.goto(`${base}/labs`, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.textContent?.includes("interactive visualizers"))?.click();
});
await new Promise((r) => setTimeout(r, 300));
const vizText = await page.evaluate(() => document.body.innerText);
check("interactive visualizers render", vizText.includes("Gradient descent on a loss surface") && vizText.includes("Scaled dot-product attention"), "");

// Search
await page.goto(`${base}/search?q=attention`, { waitUntil: "networkidle0" });
const searchText = await page.evaluate(() => document.body.innerText);
check("global search returns results", /results/.test(searchText) && searchText.includes("Self-attention"), "");

// Mobile nav
await page.setViewport({ width: 390, height: 844 });
await page.goto(base, { waitUntil: "networkidle0" });
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  btns.find((b) => b.getAttribute("aria-label") === "Open menu")?.click();
});
await new Promise((r) => setTimeout(r, 250));
const mobile = await page.evaluate(() => document.body.innerText);
check("mobile navigation opens", mobile.includes("Coverage Audit"), "");

// Mobile layout: no page may scroll sideways.
await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
for (const path of ["/", "/start", "/reference", "/quality", "/audit", "/atlas", "/graph", "/concept/gradient-descent", "/concept/transformer-architecture", "/reference/llm-as-a-judge", "/tasks", "/labs", "/progress"]) {
  await page.goto(base + path, { waitUntil: "networkidle0" });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: document.documentElement.clientWidth }));
  check(`mobile layout fits: ${path}`, widths.scroll <= widths.view + 2, `${widths.scroll} > ${widths.view}`);
}

// Narrow phones (320px) are where long titles, selects and equations break.
await page.setViewport({ width: 320, height: 800, isMobile: true, hasTouch: true });
for (const path of ["/", "/atlas", "/research", "/domain/machine-learning", "/domain/machine-learning/research/generalization-and-empirical-risk", "/derivations", "/derivations/der-flag-0", "/derivations/der-flag-10", "/concept/gradient-descent", "/start"]) {
  await page.goto(base + path, { waitUntil: "networkidle0" });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, view: document.documentElement.clientWidth }));
  check(`narrow phone layout fits: ${path}`, widths.scroll <= widths.view + 2, `${widths.scroll} > ${widths.view}`);
}

check("no client-side runtime errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
