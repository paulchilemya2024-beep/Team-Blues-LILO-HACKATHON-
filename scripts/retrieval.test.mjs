import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';

const catalog = JSON.parse(readFileSync('rag.json', 'utf8'));
const source = readFileSync('lib/rag.ts', 'utf8')
  .replace("import ragData from '@/rag.json';", 'const ragData = ' + JSON.stringify(catalog) + ';');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const { retrieveKnowledge } = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

test('catalog title lookup and prompt retrieval', () => {
  const titles = catalog.filter(item => retrieveKnowledge(item.title)[0]?.id === item.id);
  const prompts = catalog.filter(item => retrieveKnowledge(item.prompt).some(match => match.id === item.id));
  console.log('Title top-1:', titles.length, 'Prompt top-4:', prompts.length, 'Total:', catalog.length);
  assert.equal(titles.length, catalog.length);
  assert.equal(prompts.length, catalog.length);
});

test('empty and unrelated questions return no evidence', () => {
  assert.deepEqual(retrieveKnowledge('the and is'), []);
  assert.deepEqual(retrieveKnowledge('xylophone'), []);
});
