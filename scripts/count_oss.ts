import { ossRepos } from "../src/content/ossRepos";
console.log({ count: ossRepos.length, unique: new Set(ossRepos.map(r=>r.id)).size });
