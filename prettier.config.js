/** @type {import("prettier").Config} */
const functions = ['cn', 'clsx'];
const config = {
  tailwindFunctions: functions,
  customFunctions: functions,
  endingPosition: 'absolute-with-indent',
  plugins: [
    // https://www.nikolailehbr.ink/blog/tailwind-css-tips#Automatic-wrapping-of-long-class-names
    'prettier-plugin-tailwindcss',
    'prettier-plugin-classnames',
    'prettier-plugin-merge',
    'prettier-plugin-organize-imports'
  ],
  trailingComma: 'none',
  tabWidth: 2,
  semi: true,
  singleQuote: true,
  importOrder: ['^~/(.*)$', '^[./]'],
  proseWrap: 'never'
};

export default config;
