/**
 * Checks the files contributors edit by hand: /data and /messages.
 * Runs in CI; run it locally with `npm run data:validate`.
 */
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const errors = [];
const check = (condition, message) => condition || errors.push(message);

const LEVELS = [
  ['division', 'divisions', null],
  ['district', 'districts', 'division'],
  ['upazila', 'upazilas', 'district'],
  ['union', 'unions', 'upazila'],
  ['thana', 'thanas', 'district'],
];

const ids = {};
for (const [level, file, parentLevel] of LEVELS) {
  const units = read(`data/${file}.json`);
  ids[level] = new Set(units.map((unit) => unit.id));
  check(ids[level].size === units.length, `${file}: duplicate ids`);
  for (const unit of units) {
    const label = `${file}: ${unit.id}`;
    check(unit.level === level, `${label} has level "${unit.level}"`);
    check(/[\u0980-\u09FF]/.test(unit.name_bn ?? ''), `${label} has no Bangla name`);
    check(Boolean(unit.name_en?.trim()), `${label} has no English name`);
    check(
      parentLevel ? ids[parentLevel].has(unit.parent_id) : unit.parent_id === null,
      `${label} has unknown parent "${unit.parent_id}"`,
    );
  }
}
check(ids.division.size === 8, `expected 8 divisions, found ${ids.division.size}`);
check(ids.district.size === 64, `expected 64 districts, found ${ids.district.size}`);

const stats = read('data/division-stats.json').divisions;
for (const id of ids.division) check(stats[id], `division-stats.json: no entry for ${id}`);

for (const [level, file] of LEVELS.slice(0, 2)) {
  const parents = new Map(read(`data/${file}.json`).map((unit) => [unit.id, unit.parent_id]));
  const { features } = read(`data/geojson/${file}.geojson`);
  const outlines = new Set(features.map((feature) => feature.properties.id));
  for (const id of ids[level]) check(outlines.has(id), `${file}.geojson: no outline for ${id}`);
  for (const { properties } of features) {
    check(
      properties.parent_id === parents.get(properties.id),
      `${file}.geojson: ${properties.id} does not match its record in ${file}.json`,
    );
  }
}

const keys = (node, prefix = '') =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
  );
const bn = new Set(keys(read('messages/bn.json')));
const en = new Set(keys(read('messages/en.json')));
for (const key of bn) check(en.has(key), `messages/en.json is missing "${key}"`);
for (const key of en) check(bn.has(key), `messages/bn.json is missing "${key}"`);

if (errors.length) {
  console.error(`${errors.length} problem(s):\n` + errors.slice(0, 50).join('\n'));
  process.exit(1);
}
console.log('Data and translations are valid.');
