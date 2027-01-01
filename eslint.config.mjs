import next from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

const config = [
  ...next,
  ...typescript,
  prettier,
  { ignores: ['.next/**', 'out/**', 'next-env.d.ts', 'public/sw.js'] },
];

export default config;
