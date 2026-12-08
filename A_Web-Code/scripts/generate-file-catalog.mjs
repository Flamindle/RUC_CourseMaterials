import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, '../..');
const outputPath = resolve(scriptDir, '../public/catalog.json');
const categories = ['01 学校安排', '02 专业科目', '03 计算机国考'];
const paths = execFileSync('git', ['ls-files', '-z', '--', ...categories], {
  cwd: projectRoot,
  encoding: 'utf8',
})
  .split('\0')
  .filter((path) => path && !path.split('/').some((part) => part.startsWith('.')) && !path.endsWith('.DS_Store'));

const root = { name: 'root', path: '', type: 'directory', children: [] };
const byPath = new Map([['', root]]);

for (const path of paths) {
  const parts = path.split('/');
  let parentPath = '';
  for (let index = 0; index < parts.length; index += 1) {
    const name = parts[index];
    const nodePath = parentPath ? `${parentPath}/${name}` : name;
    let node = byPath.get(nodePath);
    if (!node) {
      const isFile = index === parts.length - 1;
      node = isFile
        ? { name, path: nodePath, type: 'file', size: statSync(resolve(projectRoot, nodePath)).size }
        : { name, path: nodePath, type: 'directory', children: [] };
      byPath.set(nodePath, node);
      byPath.get(parentPath).children.push(node);
    }
    parentPath = nodePath;
  }
}

function sortTree(node) {
  if (node.type !== 'directory') return;
  node.children.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
    return a.name.localeCompare(b.name, 'zh-CN', { numeric: true, sensitivity: 'base' });
  });
  node.children.forEach(sortTree);
}

sortTree(root);
const result = {
  repository: 'Flamindle/RUC_CourseMaterials',
  branch: 'main',
  generatedAt: new Date().toISOString(),
  categories: root.children,
};
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(result)}\n`);
console.log(`Generated catalog for ${paths.length} tracked files.`);
