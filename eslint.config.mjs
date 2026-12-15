// @ts-check
import eslint from '@eslint/js';
import checkFile from 'eslint-plugin-check-file';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const ALLOWED_COMMENT_DIRECTIVES = [
  /^eslint-disable/,
  /^eslint-enable/,
  /^@ts-expect-error/,
  /^\/\s*<reference\b/,
];

const httpExceptionNames = [
  'BadGatewayException',
  'BadRequestException',
  'ConflictException',
  'ForbiddenException',
  'GatewayTimeoutException',
  'GoneException',
  'HttpVersionNotSupportedException',
  'ImATeapotException',
  'InternalServerErrorException',
  'MethodNotAllowedException',
  'MisdirectedException',
  'NotAcceptableException',
  'NotFoundException',
  'NotImplementedException',
  'PayloadTooLargeException',
  'PreconditionFailedException',
  'RequestTimeoutException',
  'ServiceUnavailableException',
  'UnauthorizedException',
  'UnprocessableEntityException',
  'UnsupportedMediaTypeException',
];

const noCommentsRule = {
  meta: {
    type: 'suggestion',
    messages: {
      noComments:
        'Comments are not allowed: express intent through names and structure.',
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const text = comment.value.trimStart();
          if (
            ALLOWED_COMMENT_DIRECTIVES.some((pattern) => pattern.test(text))
          ) {
            continue;
          }
          context.report({ loc: comment.loc, messageId: 'noComments' });
        }
      },
    };
  },
};

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      ecmaVersion: 5,
      sourceType: 'module',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    plugins: {
      local: { rules: { 'no-comments': noCommentsRule } },
    },
    rules: {
      'local/no-comments': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@nestjs/common',
              importNames: httpExceptionNames,
              message: 'Throw AppException with an error definition instead.',
            },
          ],
          patterns: [
            {
              regex: '^(src|test|generated)/',
              message: 'Use a relative path instead of a path alias.',
            },
          ],
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-console': 'error',
    },
  },
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.ts': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { 'src/**/': 'KEBAB_CASE', 'test/**/': 'KEBAB_CASE' },
      ],
      'check-file/folder-match-with-fex': [
        'error',
        { '*.dto.ts': '**/dtos/', '*.mapper.ts': '**/mappers/' },
      ],
    },
  },
);
