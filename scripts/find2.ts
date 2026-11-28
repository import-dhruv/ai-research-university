import { paperById } from "../src/content/index";
for (const id of ["td1988","policygradient2000","lenet1998","alexnet2012","r500-003","z500-055","russell2020","lecun2015","seq2seq2014","m500-063","w500-009"]) console.log(id, !!paperById[id], paperById[id]?.title);
