import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist-ui/**'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-const-assign': 'error',
      'no-undef': 'error',
      'no-empty': 'off',
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_|^e$|^err$',
        },
      ],
    },
  },
  {
    files: ['src/routes/ui/**/*.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      'no-undef': 'off',
      'no-unused-vars': 'off',
    },
  },
];
