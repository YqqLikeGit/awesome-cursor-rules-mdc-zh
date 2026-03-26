#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const rulesDir = path.join(__dirname, '..', 'rules-mdc');
const outputPath = path.join(__dirname, '..', 'docs', 'rules-catalog.md');
const checkMode = process.argv.includes('--check');

const categoryDefinitions = [
    {
        label: '前端技术',
        keywords: [
            'react', 'vue', 'angular', 'next-js', 'svelte', 'nuxt', 'remix', 'astro',
            'typescript', 'javascript', 'css', 'sass', 'scss', 'less',
            'tailwind', 'bootstrap', 'material-ui', 'ant-design', 'chakra-ui', 'shadcn',
            'vite', 'webpack', 'parcel', 'rollup', 'esbuild',
            'redux', 'mobx', 'zustand', 'recoil',
            'axios', 'd3', 'three-js', 'chart-js'
        ]
    },
    {
        label: '后端技术',
        keywords: [
            'python', 'go', 'rust', 'java', 'c-sharp', 'php', 'ruby', 'kotlin', 'scala',
            'fastapi', 'django', 'flask', 'express', 'nestjs', 'spring', 'laravel',
            'graphql', 'apollo-graphql', 'trpc', 'grpc', 'socket-io', 'websocket'
        ]
    },
    {
        label: '移动开发',
        keywords: [
            'react-native', 'flutter', 'expo', 'ionic',
            'android-sdk', 'ios-sdk', 'jetpack-compose', 'swiftui'
        ]
    },
    {
        label: '数据库',
        keywords: [
            'postgresql', 'mysql', 'sqlite', 'mongodb', 'redis', 'elasticsearch',
            'neo4j', 'cassandra', 'dynamodb', 'firestore',
            'prisma', 'drizzle', 'sqlalchemy', 'django-orm', 'typeorm'
        ]
    },
    {
        label: 'DevOps',
        keywords: [
            'docker', 'kubernetes', 'terraform', 'ansible', 'vagrant',
            'aws', 'azure', 'gcp', 'cloudflare',
            'jenkins', 'github-actions', 'gitlab-ci', 'circleci',
            'nginx', 'apache', 'traefik'
        ]
    },
    {
        label: '测试工具',
        keywords: [
            'jest', 'mocha', 'jasmine', 'vitest',
            'cypress', 'playwright', 'selenium', 'puppeteer',
            'pytest', 'unittest', 'rspec', 'junit'
        ]
    },
    {
        label: 'AI / ML',
        keywords: [
            'tensorflow', 'pytorch', 'keras', 'scikit-learn',
            'huggingface', 'transformers', 'langchain', 'llama-index',
            'autogen', 'crewai', 'openai', 'anthropic',
            'pandas', 'numpy', 'matplotlib', 'seaborn', 'plotly'
        ]
    },
    {
        label: '开发工具',
        keywords: [
            'git', 'svn', 'mercurial',
            'eslint', 'prettier', 'black', 'pylint', 'mypy',
            'babel', 'postcss', 'autoprefixer',
            'storybook', 'chromatic'
        ]
    }
];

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

function escapeTableCell(value) {
    return String(value || '—')
        .replace(/\|/g, '\\|')
        .replace(/\r?\n/g, ' ')
        .trim() || '—';
}

function isMissingSourceRule(description, content) {
    return description.includes('源文件缺失') || content.includes('源文件缺失');
}

function categorizeRule(ruleName) {
    const normalizedName = ruleName.toLowerCase();

    for (const category of categoryDefinitions) {
        if (category.keywords.some(keyword => normalizedName.includes(keyword))) {
            return category.label;
        }
    }

    return '其他';
}

function parseRule(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const fileName = path.basename(filePath);
    const sections = splitMdcSections(content);

    if (!sections) {
        throw new Error(`${fileName} 缺少 YAML 前置元数据`);
    }

    const metadata = yaml.load(sections.yamlContent) || {};
    const description = typeof metadata.description === 'string' ? metadata.description.trim() : '';
    const globs = typeof metadata.globs === 'string' ? metadata.globs.trim() : '';
    const ruleName = fileName.replace(/\.mdc$/, '');

    return {
        fileName,
        description,
        globs,
        category: categorizeRule(ruleName),
        status: isMissingSourceRule(description, sections.markdownContent) ? '缺失源文件' : '完整'
    };
}

function loadRules() {
    return fs.readdirSync(rulesDir)
        .filter(file => file.endsWith('.mdc'))
        .sort()
        .map(file => parseRule(path.join(rulesDir, file)));
}

function buildCatalog(rules) {
    const completeCount = rules.filter(rule => rule.status === '完整').length;
    const placeholderCount = rules.length - completeCount;

    const categoryCounts = rules.reduce((counts, rule) => {
        counts.set(rule.category, (counts.get(rule.category) || 0) + 1);
        return counts;
    }, new Map());

    const lines = [
        '# 规则目录',
        '',
        '> 此文件由 `npm run catalog` 自动生成，请勿手动编辑。',
        '',
        '## 概览',
        '',
        `- 规则总数：${rules.length}`,
        `- 完整规则：${completeCount}`,
        `- 缺失源文件占位：${placeholderCount}`,
        '',
        '## 分类统计',
        '',
        '| 分类 | 数量 |',
        '| --- | ---: |',
        ...Array.from(categoryCounts.entries())
            .sort((a, b) => a[0].localeCompare(b[0], 'zh-Hans-CN'))
            .map(([category, count]) => `| ${category} | ${count} |`),
        '',
        '## 全部规则',
        '',
        '| 文件 | 描述 | 匹配规则 | 分类 | 状态 |',
        '| --- | --- | --- | --- | --- |',
        ...rules.map(rule => `| \`${escapeTableCell(rule.fileName)}\` | ${escapeTableCell(rule.description)} | ${escapeTableCell(rule.globs)} | ${escapeTableCell(rule.category)} | ${escapeTableCell(rule.status)} |`),
        ''
    ];

    return lines.join('\n');
}

function main() {
    const rules = loadRules();
    const catalogContent = buildCatalog(rules);

    if (checkMode) {
        if (!fs.existsSync(outputPath)) {
            console.error(`❌ 未找到 ${path.relative(process.cwd(), outputPath)}，请先运行 npm run catalog`);
            process.exit(1);
        }

        const currentContent = fs.readFileSync(outputPath, 'utf8');
        if (currentContent !== catalogContent) {
            console.error('❌ 规则目录已过期，请运行 npm run catalog 更新。');
            process.exit(1);
        }

        console.log(`✅ 规则目录已是最新状态 (${rules.length} 个规则)`);
        return;
    }

    fs.writeFileSync(outputPath, catalogContent, 'utf8');
    console.log(`✅ 已生成 ${path.relative(process.cwd(), outputPath)}`);
    console.log(`📚 共索引 ${rules.length} 个规则`);
}

main();
