#!/usr/bin/env node
// 为管理端「模板工坊」生成浏览器端可直接加载的基准模板数据
// 输出：public/static/template-studio-bases.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { archetypeList } from './presets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function readJson(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

const snapshotPath = path.join(ROOT, 'ssr-data/resume.templates.json');
const snapshot = readJson(snapshotPath);
const bases = {};

for (const archetype of archetypeList) {
  if (archetype.baseFile) continue;
  const baseId = String(archetype.baseId || '');
  if (!baseId) continue;
  const found = snapshot.find((item) => String(item._id?.$oid || item._id) === baseId);
  if (!found || !found.template_json) {
    throw new Error(`基准模板不存在: ${archetype.id} -> ${baseId}`);
  }
  bases[baseId] = found.template_json;
}

const localDir = path.join(__dirname, 'bases');
if (fs.existsSync(localDir)) {
  for (const file of fs.readdirSync(localDir)) {
    if (!file.endsWith('.json')) continue;
    bases[`local:${file}`] = readJson(path.join(localDir, file));
  }
}

const outFile = path.join(ROOT, 'public/static/template-studio-bases.json');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(bases), 'utf8');
const sizeKb = (fs.statSync(outFile).size / 1024).toFixed(1);
console.log(`已生成模板工坊基准模板数据: ${path.relative(ROOT, outFile)} (${Object.keys(bases).length} 个基准, ${sizeKb} KB)`);
