const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, 'new-lms');
const OUTPUT_FILE = path.join(__dirname, 'main-logic-extract.txt');
const LOGIC_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cs', '.rb', '.go', '.php'];

const EXCLUDE_DIRS = ['node_modules', '.git', 'dist', 'build', 'out', '__pycache__'];

function isLogicFile(file) {
    return LOGIC_EXTENSIONS.includes(path.extname(file));
}

function shouldExcludeDir(dir) {
    return EXCLUDE_DIRS.includes(path.basename(dir));
}

function extractFiles(dir, result = []) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            if (!shouldExcludeDir(fullPath)) {
                extractFiles(fullPath, result);
            }
        } else if (isLogicFile(file)) {
            result.push(fullPath);
        }
    }
    return result;
}

function main() {
    const logicFiles = extractFiles(ROOT_DIR);
    let output = '';
    for (const filePath of logicFiles) {
        const content = fs.readFileSync(filePath, 'utf-8');
        output += `---\nFile: ${path.basename(filePath)}\nPath: ${filePath}\n---\n${content}\n\n`;
    }
    fs.writeFileSync(OUTPUT_FILE, output, 'utf-8');
    console.log(`Extracted ${logicFiles.length} files to ${OUTPUT_FILE}`);
}

main();