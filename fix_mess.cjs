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

            // Fix double borders
            newContent = newContent.replace(/border-black\/5 dark:border-gray-100 dark:border-zinc-800/g, 'border-gray-100 dark:border-zinc-800');
            newContent = newContent.replace(/dark:border-black\/5 dark:border-white\/5/g, 'dark:border-zinc-800');
            
            // Re-map explicit old shadows
            newContent = newContent.replace(/shadow-\[0_8px_32px_0_rgba\(0,0,0,0\.36\)\]/g, 'shadow-lg');
            newContent = newContent.replace(/shadow-\[0_20px_40px_-5px_rgba\(0,0,0,0\.6\)\]/g, 'shadow-xl');
            
            // Clean hover
            newContent = newContent.replace(/hover:bg-white dark:bg-zinc-900/g, 'hover:bg-gray-50 dark:hover:bg-zinc-800');
            newContent = newContent.replace(/group-hover:bg-white dark:bg-zinc-900/g, 'group-hover:bg-gray-50 dark:group-hover:bg-zinc-800');
            newContent = newContent.replace(/hover:border-gray-100 dark:border-zinc-800/g, 'hover:border-gray-200 dark:hover:border-zinc-700');

            if (newContent !== content) {
                fs.writeFileSync(fullPath, newContent);
            }
        }
    }
}

processDir(path.join(__dirname, 'components/tabs'));
processDir(path.join(__dirname, 'components/modals'));
console.log("Cleanup complete.");
