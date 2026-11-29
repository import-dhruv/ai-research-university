import { DERIVATIONS, derivationTasks } from "../src/content/derivations";
const missing = DERIVATIONS.filter((d) => !d.statement || d.steps.length < 5 || !d.result || !d.verification || !d.failure);
console.log({ derivations: DERIVATIONS.length, tasks: derivationTasks.length, experimental: DERIVATIONS.filter(d=>d.type==='experiment').length, invalid: missing.length });
if (DERIVATIONS.length < 500 || missing.length) process.exit(1);
