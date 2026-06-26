const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Replacements
    content = content.replace(/bg-white dark:bg-zinc-900/g, 'bg-[var(--card-bg)]');
    content = content.replace(/bg-white dark:bg-\[\#111111\]/g, 'bg-[var(--card-bg)]');
    content = content.replace(/bg-gray-50 dark:bg-\[\#050505\]/g, 'bg-[var(--theme-primary)]');
    content = content.replace(/bg-gray-50 dark:bg-black/g, 'bg-[var(--theme-primary)]');
    content = content.replace(/text-gray-900 dark:text-white/g, 'text-[var(--card-text)]');
    content = content.replace(/text-gray-800 dark:text-gray-100/g, 'text-[var(--card-text)]');
    content = content.replace(/text-gray-500 dark:text-zinc-400/g, 'text-[var(--card-text-muted)]');
    content = content.replace(/text-gray-400 dark:text-zinc-500/g, 'text-[var(--card-text-muted)]');
    content = content.replace(/text-gray-600 dark:text-gray-400/g, 'text-[var(--card-text-muted)]');
    content = content.replace(/border-gray-100 dark:border-zinc-800/g, 'border-[var(--card-border)]');
    content = content.replace(/border-gray-200 dark:border-zinc-800/g, 'border-[var(--card-border)]');
    content = content.replace(/bg-gray-50 dark:bg-zinc-800/g, 'bg-[var(--card-bg)]\/80 hover:bg-[var(--card-bg)]');
    content = content.replace(/bg-gray-100 dark:bg-zinc-800/g, 'bg-[var(--card-border)]');
    content = content.replace(/bg-gray-200 dark:bg-zinc-700/g, 'bg-[var(--card-border)]');
    
    fs.writeFileSync(filePath, content, 'utf-8');
}

function processDirectory(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (fullPath.includes('node_modules') || fullPath.includes('.git') || fullPath.includes('dist')) continue;
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            replaceInFile(fullPath);
        }
    }
}

processDirectory(path.join(process.cwd(), 'components'));
processDirectory(path.join(process.cwd(), 'src'));
replaceInFile(path.join(process.cwd(), 'App.tsx'));
replaceInFile(path.join(process.cwd(), 'index.tsx'));
console.log('Colors replaced successfully!');
