export function compareMatches(projectFiles, targetFiles) {
    const targetSet = new Set(targetFiles);
    return projectFiles.filter((item) => targetSet.has(item.file));
}
