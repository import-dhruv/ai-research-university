import { paperById } from "../src/content/index";
for(const id of ["w500-099","g500-057","mtbench2020","zheng2023"]) console.log(id, !!paperById[id], paperById[id]?.title);
