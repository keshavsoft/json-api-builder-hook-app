export function buildFilteredTree(matches) {
    const tree = {};
    for (const item of matches) {
        if (!item.dir) {
            tree[item.file] = true;
        } else {
            if (!tree[item.dir]) tree[item.dir] = {};
            tree[item.dir][item.file] = true;
        }
    }
    return tree;
}
