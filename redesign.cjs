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
            
            // Replaces instances of glass backgrounds and blur with very clean minimal equivalents
            let newContent = content;

            // Remove all backdrop blurs
            newContent = newContent.replace(/backdrop-blur-?((sm|md|lg|xl|2xl|3xl)|\[[a-zA-Z0-9.]+\])?/g, '');

            // Convert random bg-white fractions to explicit light/dark minimal combinations safely
            // We use simple regex for common exact matches to avoid messing up arbitrary text.
            newContent = newContent.replace(/bg-white\/\[[0-9.]+\]/g, 'bg-white dark:bg-[#121212]');
            newContent = newContent.replace(/bg-white\/[0-9]+/g, 'bg-white dark:bg-[#121212]');
            
            // Convert border-white to standard borders
            newContent = newContent.replace(/border-white\/\[[0-9.]+\]/g, 'border-black/5 dark:border-white/5');
            newContent = newContent.replace(/border-white\/[0-9]+/g, 'border-black/5 dark:border-white/5');

            // Convert common backgrounds
            newContent = newContent.replace(/bg-\[\#0d0f12\]\/[0-9]+/g, 'bg-gray-100 dark:bg-[#121212]');
            newContent = newContent.replace(/bg-\[\#0a0a0a\]\/[0-9]+/g, 'bg-gray-100 dark:bg-[#121212]');
            newContent = newContent.replace(/bg-black\/[0-9]+/g, 'bg-gray-100 dark:bg-[#121212]');

            // Text colors update based on context
            newContent = newContent.replace(/text-white\/[0-9]+/g, 'text-black/60 dark:text-white/60');

            // Improve border radiuses
            newContent = newContent.replace(/rounded-\[.*?\]/g, 'rounded-3xl');

            fs.writeFileSync(fullPath, newContent);
        }
    }
}

processDir(path.join(__dirname, 'components'));
console.log("Modernization completed.");
