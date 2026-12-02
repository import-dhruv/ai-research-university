import { paperById } from "../src/content/index";
const ids=["mtbench2023","judge2023","helm2022","swebench2024","webarena2024","agentbench2023","circuits2020","inductionheads2022","sparseautoencoder2023","flashattention2022","flashattention2","triton2019"];
for(const id of ids) console.log(id, !!paperById[id], paperById[id]?.title);
