import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import lean from './src/lib/lean-language.mjs';

export default defineConfig({
  site: 'https://9bow.github.io',
  base: '/learn-lean-lang/',
  integrations: [
    starlight({
      title: 'learn-lean-lang',
      description: '프로그래머를 위한 한국어 Lean 4 안내서. 첫 증명부터 수학·과학 모델과 프로그램의 검증까지.',
      disable404Route: true,
      defaultLocale: 'root',
      locales: { root: { label: '한국어', lang: 'ko' } },
      favicon: '/lean-icon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/9bow/learn-lean-lang' }],
      editLink: { baseUrl: 'https://github.com/9bow/learn-lean-lang/edit/main/' },
      components: { Hero: './src/components/Home.astro' },
      expressiveCode: { shiki: { langs: [lean] } },
      sidebar: [
        { label: '01. 시작하기', items: [{ autogenerate: { directory: '01-start' } }] },
        { label: '02. 타입과 프로그램', items: [{ autogenerate: { directory: '02-language' } }] },
        { label: '03. 증명 작성하기', items: [{ autogenerate: { directory: '03-proofs' } }] },
        { label: '04. mathlib과 수학', items: [{ autogenerate: { directory: '04-math' } }] },
        { label: '05. 과학·소프트웨어 검증', items: [{ autogenerate: { directory: '05-verification' } }] },
        { label: '06. 분야별 활용 사례', items: [{ autogenerate: { directory: '06-applications' } }] },
        { label: '07. 참고 자료', items: [{ autogenerate: { directory: '07-reference' } }] },
      ],
      customCss: ['./src/styles/site.css'],
    }),
  ],
});
