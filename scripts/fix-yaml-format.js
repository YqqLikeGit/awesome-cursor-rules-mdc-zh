#!/usr/bin/env node

/**
 * 修复 MDC 文件中的 YAML 格式问题
 * 主要修复 globs 字段中缺少引号的问题
 */

const fs = require('fs');
const path = require('path');

function splitMdcSections(content) {
    const match = content.match(/^((?:<!--([\s\S]*?)-->\s*)*)---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!match) {
        return null;
    }

    return {
        prefix: match[1] || '',
        yamlContent: match[3],
        markdownContent: match[4]
    };
}

class YAMLFixer {
    constructor() {
        this.fixedFiles = [];
        this.errors = [];
    }

    fixFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const fileName = path.basename(filePath);

            console.log(`修复文件: ${fileName}`);

            const sections = splitMdcSections(content);
            if (!sections) {
                this.addError(fileName, '文件不包含可修复的 YAML 前置元数据');
                return false;
            }

            let yamlContent = sections.yamlContent.replace(
                /^globs:\s*(.*)$/gm,
                (match, globsValue) => {
                    if (globsValue.trim().startsWith('"') && globsValue.trim().endsWith('"')) {
                        return match;
                    }

                    return `globs: "${globsValue.trim()}"`;
                }
            );

            const fixedContent = `${sections.prefix}---\n${yamlContent}\n---\n${sections.markdownContent}`;
            fs.writeFileSync(filePath, fixedContent, 'utf8');

            this.fixedFiles.push(fileName);
            console.log(`✅ ${fileName} 修复完成`);
            return true;
        } catch (error) {
            this.addError(path.basename(filePath), `文件处理错误: ${error.message}`);
            return false;
        }
    }

    fixDirectory(dirPath) {
        console.log(`开始修复目录: ${dirPath}\n`);

        if (!fs.existsSync(dirPath)) {
            console.error(`❌ 目录不存在: ${dirPath}`);
            return false;
        }

        const files = fs.readdirSync(dirPath)
            .filter(file => file.endsWith('.mdc'))
            .sort()
            .map(file => path.join(dirPath, file));

        if (files.length === 0) {
            console.log('📁 目录中没有找到 .mdc 文件');
            return true;
        }

        console.log(`找到 ${files.length} 个 .mdc 文件\n`);

        files.forEach(file => {
            this.fixFile(file);
            console.log('');
        });

        return this.errors.length === 0;
    }

    addError(fileName, message) {
        this.errors.push({ file: fileName, message });
        console.log(`❌ ${fileName}: ${message}`);
    }

    printResults() {
        console.log('\n' + '='.repeat(60));
        console.log('📊 YAML 格式修复结果');
        console.log('='.repeat(60));
        console.log(`修复的文件数: ${this.fixedFiles.length}`);
        console.log(`错误数量: ${this.errors.length}`);

        if (this.fixedFiles.length > 0) {
            console.log('\n✅ 已修复的文件:');
            this.fixedFiles.forEach(file => {
                console.log(`  - ${file}`);
            });
        }

        if (this.errors.length > 0) {
            console.log('\n❌ 错误详情:');
            this.errors.forEach(error => {
                console.log(`  - ${error.file}: ${error.message}`);
            });
        }

        const success = this.errors.length === 0;
        console.log(`\n${success ? '✅ 所有文件修复成功!' : '❌ 存在修复失败的文件!'}`);

        return success;
    }
}

function main() {
    const fixer = new YAMLFixer();
    const rulesDir = path.join(__dirname, '..', 'rules-mdc');

    console.log('🔧 MDC 文件 YAML 格式修复器');
    console.log('='.repeat(60));

    fixer.fixDirectory(rulesDir);
    const finalResult = fixer.printResults();

    process.exit(finalResult ? 0 : 1);
}

if (require.main === module) {
    main();
}

module.exports = { YAMLFixer, splitMdcSections };
