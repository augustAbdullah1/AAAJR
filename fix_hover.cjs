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

            // Fix hover:text-gray-900 dark:text-white -> hover:text-gray-900 dark:hover:text-white
            newContent = newContent.replace(/hover:text-gray-900 dark:text-white/g, 'hover:text-gray-900 dark:hover:text-white');
            
            // Fix focus:text-gray-900 dark:text-white -> focus:text-gray-900 dark:focus:text-white
            newContent = newContent.replace(/focus:text-gray-900 dark:text-white/g, 'focus:text-gray-900 dark:focus:text-white');
            
            // Fix placeholder-gray-900 dark:text-white -> placeholder-gray-900 dark:placeholder-white
            newContent = newContent.replace(/placeholder-gray-900 dark:text-white/g, 'placeholder-gray-500 dark:placeholder-zinc-400');

            // Fix placeholder-white/20
            newContent = newContent.replace(/placeholder-white\/20/g, 'placeholder-gray-400 dark:placeholder-zinc-600');
            
            // Fix background duplications
            newContent = newContent.replace(/bg-gray-50 dark:bg-gray-50/g, 'bg-gray-50');

            if (newContent !== content) {
                fs.writeFileSync(fullPath, newContent);
            }
        }
    }
}

processDir(path.join(__dirname, 'components/tabs'));
processDir(path.join(__dirname, 'components/modals'));
console.log("Fixed hover darks.");
