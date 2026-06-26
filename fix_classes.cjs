const fs = require('fs');
const path = require('path');

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let newContent = content;

            // Fix text-black/60 dark:text-black/60 dark:text-white/60
            newContent = newContent.replace(/text-black\/60 dark:text-black\/60 dark:text-white\/60/g, 'text-gray-500 dark:text-zinc-400');
            // Fix text-black/60 dark:text-white/60
            newContent = newContent.replace(/text-black\/60 dark:text-white\/60/g, 'text-gray-500 dark:text-zinc-400');

            // Fix border-black/5 dark:border-black/5 dark:border-white/5
            newContent = newContent.replace(/border-black\/5 dark:border-black\/5 dark:border-white\/5/g, 'border-gray-100 dark:border-zinc-800');
            newContent = newContent.replace(/border-black\/5 dark:border-white\/5/g, 'border-gray-100 dark:border-zinc-800');

            // Fix bg-white dark:bg-[#121212] -> bg-white dark:bg-zinc-900
            newContent = newContent.replace(/bg-white dark:bg-\[#121212\]/g, 'bg-white dark:bg-zinc-900');
            
            // Fix bg-gray-100 dark:bg-[#121212] -> bg-gray-50 dark:bg-zinc-900
            newContent = newContent.replace(/bg-gray-100 dark:bg-\[#121212\]/g, 'bg-gray-50 dark:bg-zinc-900');
            
            // Let's aggressively remove backdrop-blur from those specific files that missed it
            newContent = newContent.replace(/backdrop-blur-?((sm|md|lg|xl|2xl|3xl)|\[[a-zA-Z0-9.]+\])?/g, 'shadow-sm');
            // Duplicate shadow fixes
            newContent = newContent.replace(/shadow-sm shadow-sm/g, 'shadow-sm');

            if (newContent !== content) {
                fs.writeFileSync(fullPath, newContent);
            }
        }
    }
}

processDir(path.join(__dirname, 'components'));
console.log("Cleanup completed!");
