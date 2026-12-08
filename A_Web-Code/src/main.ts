interface CatalogFile {
  name: string;
  path: string;
  type: 'file';
  size: number;
}

interface CatalogDirectory {
  name: string;
  path: string;
  type: 'directory';
  children: CatalogNode[];
}

type CatalogNode = CatalogFile | CatalogDirectory;
interface FileCatalog {
  repository: string;
  branch: string;
  categories: CatalogDirectory[];
}

type CategoryFilter = '全部' | string;

function requireElement<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Required page element not found: ${selector}`);
  return element;
}

const filterRoot = requireElement<HTMLElement>('#category-filters');
const treeRoot = requireElement<HTMLElement>('#file-tree');
const emptyState = requireElement<HTMLElement>('#empty-state');
const countRoot = requireElement<HTMLElement>('#resource-count');
const searchInput = requireElement<HTMLInputElement>('#resource-search');
const breadcrumbRoot = requireElement<HTMLElement>('#breadcrumbs');

let catalog: FileCatalog | null = null;
let selectedCategory: CategoryFilter = '全部';

function makeElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderFilters(): void {
  filterRoot.replaceChildren();
  const filters = ['全部', ...(catalog?.categories.map((category) => category.name) ?? [])];
  filters.forEach((category) => {
    const button = makeElement('button', 'filter-chip', category.replace(/^\d+\s*/, ''));
    button.type = 'button';
    button.setAttribute('aria-pressed', String(category === selectedCategory));
    button.addEventListener('click', () => {
      selectedCategory = category;
      renderFilters();
      renderTree();
    });
    filterRoot.append(button);
  });
}

function filterTree(node: CatalogNode, query: string): CatalogNode | null {
  if (node.type === 'file') return node.path.toLocaleLowerCase().includes(query) ? node : null;
  const children = node.children.map((child) => filterTree(child, query)).filter((child): child is CatalogNode => child !== null);
  if (!children.length && !node.path.toLocaleLowerCase().includes(query)) return null;
  return { ...node, children };
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function githubFileUrl(path: string): string {
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  return `https://github.com/${catalog?.repository}/raw/refs/heads/${catalog?.branch}/${encodedPath}?download=1`;
}

function fileCount(node: CatalogNode): number {
  return node.type === 'file' ? 1 : node.children.reduce((total, child) => total + fileCount(child), 0);
}

function renderNode(node: CatalogNode, depth: number): HTMLElement {
  if (node.type === 'file') {
    const row = makeElement('div', 'tree-row file-row');
    row.style.setProperty('--depth', String(depth));
    const icon = makeElement('span', 'file-icon', '↧');
    icon.setAttribute('aria-hidden', 'true');
    const link = makeElement('a', 'file-link', node.name);
    link.href = githubFileUrl(node.path);
    link.setAttribute('download', node.name);
    link.setAttribute('aria-label', `下载 ${node.path}`);
    const size = makeElement('span', 'file-size', formatSize(node.size));
    row.append(icon, link, size);
    return row;
  }

  const details = document.createElement('details');
  details.className = 'tree-folder';
  if (depth === 0) details.open = true;
  const summary = document.createElement('summary');
  summary.className = 'tree-row folder-row';
  summary.style.setProperty('--depth', String(depth));
  summary.append(
    makeElement('span', 'folder-icon', '▸'),
    makeElement('span', 'folder-name', node.name),
    makeElement('span', 'folder-count', `${fileCount(node)} 个文件`),
  );
  details.append(summary);
  const children = makeElement('div', 'tree-children');
  node.children.forEach((child) => children.append(renderNode(child, depth + 1)));
  details.append(children);
  return details;
}

function renderTree(): void {
  if (!catalog) return;
  const query = searchInput.value.trim().toLocaleLowerCase();
  const selected = selectedCategory === '全部'
    ? catalog.categories
    : catalog.categories.filter((category) => category.name === selectedCategory);
  const filtered = selected.map((category) => filterTree(category, query)).filter((node): node is CatalogDirectory => node !== null && node.type === 'directory');
  const files = filtered.reduce((total, category) => total + fileCount(category), 0);

  treeRoot.replaceChildren();
  breadcrumbRoot.replaceChildren();
  breadcrumbRoot.append(makeElement('span', 'breadcrumb-current', selectedCategory === '全部' ? '全部资料' : selectedCategory.replace(/^\d+\s*/, '')));
  filtered.forEach((category) => treeRoot.append(renderNode(category, 0)));
  countRoot.textContent = `${files} 个文件`;
  treeRoot.hidden = files === 0;
  emptyState.hidden = files !== 0;
  if (query && files === 0) {
    const title = emptyState.querySelector('h3');
    if (title) title.textContent = '没有找到匹配文件';
  } else {
    const title = emptyState.querySelector('h3');
    if (title) title.textContent = '当前分类暂无已跟踪文件';
  }
}

async function loadCatalog(): Promise<void> {
  try {
    const response = await fetch('./catalog.json');
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
    catalog = await response.json() as FileCatalog;
    renderFilters();
    renderTree();
  } catch (error) {
    console.error(error);
    countRoot.textContent = '目录加载失败';
    treeRoot.hidden = true;
    emptyState.hidden = false;
    const title = emptyState.querySelector('h3');
    const description = emptyState.querySelector('p');
    if (title) title.textContent = '暂时无法加载目录';
    if (description) description.textContent = '请刷新页面重试，或稍后再访问。';
  }
}

searchInput.addEventListener('input', renderTree);
renderFilters();
void loadCatalog();
