#!/usr/bin/env node

/**
 * MDC 文件格式验证脚本
 * 验证翻译文件的格式正确性和完整性
 */

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function splitMdcSections(content) {
    const match = content.match(/^((?:<!--([\s\S]*?)-->\s*)*)---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!match) {
        return null;
    }

    return {
        yamlContent: match[3],
        markdownContent: match[4]
    };
}

class MDCValidator {
    constructor() {
        this.errors = [];
        this.warnings = [];
        this.stats = {
            totalFiles: 0,
            validFiles: 0,
            invalidFiles: 0
        };
    }

    validateFile(filePath) {
        console.log(`验证文件: ${filePath}`);
        this.stats.totalFiles++;

        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const fileName = path.basename(filePath);
            const sections = splitMdcSections(content);

            if (!sections) {
                this.addError(fileName, '文件必须包含 YAML 前置元数据');
                return false;
            }

            const metadata = this.validateYAML(fileName, sections.yamlContent, sections.markdownContent);
            if (!metadata) {
                return false;
            }

            if (!this.validateMarkdown(fileName, sections.markdownContent, metadata)) {
                return false;
            }

            this.stats.validFiles++;
            console.log(`✅ ${fileName} 验证通过`);
            return true;
        } catch (error) {
            this.addError(path.basename(filePath), `文件读取错误: ${error.message}`);
            return false;
        }
    }

    validateYAML(fileName, yamlContent, markdownContent) {
        try {
            const metadata = yaml.load(yamlContent) || {};

            if (typeof metadata !== 'object' || Array.isArray(metadata)) {
                this.addError(fileName, 'YAML 前置元数据必须是对象格式');
                return null;
            }

            if (!metadata.description) {
                this.addError(fileName, 'YAML 前置元数据缺少 description 字段');
                return null;
            }

            if (!Object.prototype.hasOwnProperty.call(metadata, 'globs')) {
                this.addError(fileName, 'YAML 前置元数据缺少 globs 字段');
                return null;
            }

            if (!/[\u4e00-\u9fa5]/.test(metadata.description)) {
                this.addWarning(fileName, 'description 字段应该包含中文内容');
            }

            if (typeof metadata.globs !== 'string') {
                this.addError(fileName, 'globs 字段应该是字符串格式');
                return null;
            }

            if (metadata.globs.trim() === '' && !this.isMissingSourcePlaceholder(metadata, markdownContent)) {
                this.addError(fileName, 'globs 字段不能为空');
                return null;
            }

            return metadata;
        } catch (error) {
            this.addError(fileName, `YAML 解析错误: ${error.message}`);
            return null;
        }
    }

    validateMarkdown(fileName, markdownContent, metadata) {
        if (!markdownContent.trim()) {
            this.addError(fileName, 'Markdown 内容不能为空');
            return false;
        }

        if (!/[\u4e00-\u9fa5]/.test(markdownContent)) {
            this.addWarning(fileName, 'Markdown 内容应该包含中文翻译');
        }

        if (!this.isMissingSourcePlaceholder(metadata, markdownContent) && !markdownContent.includes('#')) {
            this.addWarning(fileName, 'Markdown 内容应该包含标题');
        }

        return true;
    }

    isMissingSourcePlaceholder(metadata, markdownContent) {
        const description = typeof metadata.description === 'string' ? metadata.description : '';
        return description.includes('源文件缺失') || markdownContent.includes('源文件缺失');
    }

    validateDirectory(dirPath) {
        console.log(`开始验证目录: ${dirPath}\n`);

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
            if (!this.validateFile(file)) {
                this.stats.invalidFiles++;
            }
            console.log('');
        });

        return this.stats.invalidFiles === 0;
    }

    addError(fileName, message) {
        this.errors.push({ file: fileName, message });
        console.log(`❌ ${fileName}: ${message}`);
    }

    addWarning(fileName, message) {
        this.warnings.push({ file: fileName, message });
        console.log(`⚠️  ${fileName}: ${message}`);
    }

    printResults() {
        console.log('\n' + '='.repeat(60));
        console.log('📊 验证结果统计');
        console.log('='.repeat(60));
        console.log(`总文件数: ${this.stats.totalFiles}`);
        console.log(`有效文件: ${this.stats.validFiles}`);
        console.log(`无效文件: ${this.stats.invalidFiles}`);
        console.log(`错误数量: ${this.errors.length}`);
        console.log(`警告数量: ${this.warnings.length}`);

        if (this.errors.length > 0) {
            console.log('\n❌ 错误详情:');
            this.errors.forEach(error => {
                console.log(`  - ${error.file}: ${error.message}`);
            });
        }

        if (this.warnings.length > 0) {
            console.log('\n⚠️  警告详情:');
            this.warnings.forEach(warning => {
                console.log(`  - ${warning.file}: ${warning.message}`);
            });
        }

        const success = this.stats.invalidFiles === 0;
        console.log(`\n${success ? '✅ 所有文件验证通过!' : '❌ 存在验证失败的文件!'}`);

        return success;
    }
}

function main() {
    const validator = new MDCValidator();
    const rulesDir = path.join(__dirname, '..', 'rules-mdc');

    console.log('🔍 MDC 文件格式验证器');
    console.log('='.repeat(60));

    validator.validateDirectory(rulesDir);
    const finalResult = validator.printResults();

    process.exit(finalResult ? 0 : 1);
}

if (require.main === module) {
    main();
}

module.exports = { MDCValidator, splitMdcSections };
