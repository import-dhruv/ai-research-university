import { concepts } from "../src/content/index";
for (const c of concepts.filter((x) => x.status === "deep")) {
  console.log("=== " + c.id + " ===");
  console.log(c.sections.implementation_scratch ?? "");
}
