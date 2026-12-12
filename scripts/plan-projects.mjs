#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
const dirs=fs.readdirSync("videos",{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
const projects=dirs.filter(name=>{const p=path.join("videos",name,"manifest.json");if(!fs.existsSync(p))return false;return JSON.parse(fs.readFileSync(p,"utf8")).seededComposition===true;});
if(!projects.length)throw new Error("No seededComposition projects found");
for(const name of projects)fs.rmSync(path.join("videos",name,"project-manifest.json"),{force:true});
for(const name of projects){console.log("\n=== Planning "+name+" ===");const run=spawnSync(process.execPath,["scripts/plan-project.mjs","--project",name],{stdio:"inherit"});if(run.status!==0)throw new Error("Planning failed for "+name);}
console.log("All project identities are planned in deterministic order: "+projects.join(", "));
