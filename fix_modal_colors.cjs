const fs = require('fs');

let content = fs.readFileSync('components/modals/ThemeSelectorModal.tsx', 'utf-8');
content = content.replace(/bg-white text-black/g, 'bg-[var(--theme-accent)] text-white');
content = content.replace(/bg-gray-100 dark:bg-zinc-900/g, 'bg-[var(--card-border)]');
content = content.replace(/bg-gray-50 dark:bg-zinc-800/g, 'bg-[var(--card-bg)]\/80 hover:bg-[var(--card-bg)]');
content = content.replace(/text-black/g, 'text-[var(--card-text)]');
content = content.replace(/text-gray-900 dark:text-white/g, 'text-[var(--card-text)]');
content = content.replace(/text-gray-500 dark:text-zinc-400/g, 'text-[var(--card-text-muted)]');
content = content.replace(/text-gray-500/g, 'text-[var(--card-text-muted)]');
content = content.replace(/bg-white dark:bg-zinc-900/g, 'bg-[var(--card-bg)]');
content = content.replace(/bg-white/g, 'bg-[var(--card-bg)]');
fs.writeFileSync('components/modals/ThemeSelectorModal.tsx', content, 'utf-8');
console.log('Fixed modal colors');
