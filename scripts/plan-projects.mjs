#!/usr/bin/env node
// Preserve approved style identities; only plan projects that are not in the approval ledger.
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";

const dirs=fs.readdirSync("videos",{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
const projects=dirs.filter(name=>{
 const p=path.join("videos",name,"manifest.json");
 if(!fs.existsSync(p))return false;
 return JSON.parse(fs.readFileSync(p,"utf8")).seededComposition===true;
});
if(!projects.length)throw new Error("No seededComposition projects found");

const ledgerPath="recent_styles.json";
const ledger=fs.existsSync(ledgerPath)?JSON.parse(fs.readFileSync(ledgerPath,"utf8")):{recent:[]};
const approved=new Set((ledger.recent||[])
 .filter(x=>x.humanQaStatus==="human-approved"||x.approvedBy==="explicit-workflow-approval"||x.source==="explicit --approve-style")
 .map(x=>x.project));

const toPlan=[];
for(const name of projects){
 const manifestPath=path.join("videos",name,"project-manifest.json");
 if(approved.has(name)){
  if(!fs.existsSync(manifestPath))throw new Error("Approved project is missing its saved project-manifest.json; refusing to regenerate an approved identity: "+name);
  console.log("Preserving human-approved project identity: "+name);
  continue;
 }
 fs.rmSync(manifestPath,{force:true});
 toPlan.push(name);
}
for(const name of toPlan){
 console.log("\n=== Planning "+name+" ===");
 const run=spawnSync(process.execPath,["scripts/plan-project.mjs","--project",name],{stdio:"inherit"});
 if(run.status!==0)throw new Error("Planning failed for "+name);
}
console.log("Project identities ready. Newly planned: "+(toPlan.join(", ")||"none")+"; preserved approved: "+([...approved].filter(x=>projects.includes(x)).join(", ")||"none"));
