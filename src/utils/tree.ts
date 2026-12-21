export type TreeItem<T> = T & { children?: TreeItem<T>[] }

interface FlatNode {
  id: number
  parentId: number
}

/** 扁平列表转树（保留原有字段；叶子节点不保留空的 children 字段） */
export function listToTree<T extends FlatNode>(list: T[]): TreeItem<T>[] {
  const map = new Map<number, TreeItem<T>>()
  const roots: TreeItem<T>[] = []

  list.forEach((item) => {
    map.set(item.id, { ...item, children: [] })
  })

  map.forEach((node) => {
    const parent = node.parentId ? map.get(node.parentId) : undefined
    if (parent) {
      parent.children!.push(node)
    } else {
      roots.push(node)
    }
  })

  const clean = (nodes: TreeItem<T>[]) => {
    nodes.forEach((node) => {
      if (node.children && node.children.length > 0) {
        clean(node.children)
      } else {
        delete node.children
      }
    })
  }
  clean(roots)

  return roots
}

/** 树转扁平列表（深度优先，保留 children 字段原样） */
export function treeToList<T extends { children?: T[] }>(tree: T[], result: T[] = []): T[] {
  tree.forEach((node) => {
    result.push(node)
    if (node.children?.length) treeToList(node.children, result)
  })
  return result
}

/** 过滤树：保留命中节点及其祖先链 */
export function filterTree<T extends { children?: T[] }>(
  tree: T[],
  predicate: (node: T) => boolean,
): T[] {
  const result: T[] = []
  tree.forEach((node) => {
    const children = node.children?.length ? filterTree(node.children, predicate) : []
    if (predicate(node) || children.length > 0) {
      result.push({ ...node, ...(children.length > 0 ? { children } : { children: undefined }) })
    }
  })
  return result
}

/** 在树中查找节点（返回节点本身） */
export function findTreeNode<T extends { children?: T[] }>(
  tree: T[],
  predicate: (node: T) => boolean,
): T | undefined {
  for (const node of tree) {
    if (predicate(node)) return node
    if (node.children?.length) {
      const found = findTreeNode(node.children, predicate)
      if (found) return found
    }
  }
  return undefined
}

/** 统计树节点总数 */
export function countTreeNodes<T extends { children?: T[] }>(tree: T[]): number {
  return tree.reduce((total, node) => total + 1 + (node.children ? countTreeNodes(node.children) : 0), 0)
}
