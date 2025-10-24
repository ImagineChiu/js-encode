import simpleImportSort from 'eslint-plugin-simple-import-sort';
import tsparser from '@typescript-eslint/parser';
import stylistic from '@stylistic/eslint-plugin';
import angularTemplatePlugin from '@angular-eslint/eslint-plugin-template';
import angularTemplateParser from '@angular-eslint/template-parser';

export default [
    {
        ignores: [
            'node_modules',
            'src/library/openapi/webapi',
            'src/library/openapi/sse',
        ],
    },
    {
        files: ['**/*.html'],
        languageOptions: { parser: angularTemplateParser},
        plugins: { '@angular-eslint/template': angularTemplatePlugin},
        rules: {
            '@angular-eslint/template/prefer-self-closing-tags': 'warn'
        },
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
        languageOptions: {
            parser: tsparser,
        },
        plugins: {
            'simple-import-sort': simpleImportSort,
            '@stylistic': stylistic,
        },
        rules: {
            quotes: ['warn', 'single'],
            'simple-import-sort/imports': 'warn',
            semi: ['warn', 'always'],
            indent: ['warn', 4],
            'object-curly-spacing': ['warn', 'never'],
            'jsx-a11y/alt-text': 'off',
            'jsx-a11y/anchor-is-valid': 'off',
            'import/first': 'off',
            'import/no-anonymous-default-export': 'off',
            'no-useless-escape': 'off',
            '@typescript-eslint/no-unused-vars': 'off',
            '@stylistic/member-delimiter-style': ['warn', {
                multiline: {
                    delimiter: 'comma',
                    requireLast: true,
                },
                singleline: {
                    delimiter: 'comma',
                    requireLast: false,
                },
                overrides: {
                    interface: {
                        multiline: {
                            delimiter: 'none',
                            requireLast: false,
                        },
                    },
                },
            }],
        },
    },
];
