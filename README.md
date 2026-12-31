# learn-lean-lang

기본 프로그래밍 지식을 갖춘 독자를 위한 한국어 Lean 4 학습 사이트입니다. 첫 정리부터 실수 부등식, 유한 집합, 등가속도 모델, 리스트 알고리즘 검증까지 직접 실행할 수 있는 예제로 익힙니다.

- [GitHub Pages](https://9bow.github.io/learn-lean-lang/)
- [Lean Web Editor](https://live.lean-lang.org/)

## 커리큘럼

1. 시작하기 · 설치, InfoView, 커널과 공리
2. 타입과 프로그램 · 함수, 의존 타입, 재귀와 종료성, 타입 클래스, 모나드, 모듈과 실행 파일, 매크로
3. 증명 작성하기 · 명제, 한정자, 등식, 전술, 귀납법과 귀납적 명제, 자동화(`grind`), 공리와 몫 타입
4. mathlib과 수학 · 정리 검색, 실수 부등식, 유한 집합, 소수의 무한성, 군, 극한
5. 과학·소프트웨어 검증 · 리스트 필터, 등가속도 모델, 상태 불변식, `vcgen` 반복문 검증, 실제 프로젝트
6. 분야별 활용 사례 · 법률, 접근 제어, 명령어 검증, Rust, 경제학과 가치 판단·절차를 모델링하는 세 가지 실습
7. 참고 자료 · 치트시트, 종합 연습, 공식 문서

기존 9bow 학습 시리즈의 한국어 Starlight 구성, 단계별 목차, 연습과 해설을 따릅니다. [learn-ontology](https://github.com/9bow/learn-ontology) · [learn-agent-harness](https://github.com/9bow/learn-agent-harness) · [learn-pytorch-tensor](https://github.com/9bow/learn-pytorch-tensor) · [learn-technical-analysis](https://github.com/9bow/learn-technical-analysis)

## 사이트 개발

Node.js 24 이상, pnpm 10.11.0 및 Python 3가 필요합니다.

```bash
pnpm install --frozen-lockfile
python3 scripts/examples.py
pnpm dev
pnpm build
pnpm preview
```

기본 로컬 경로는 `http://localhost:4321/learn-lean-lang/`입니다. 문서는 `src/content/docs/`에 있습니다. 파일 이름을 붙인 Lean 코드 블록을 실습 파일로 내보내고, 한 파일씩 검증합니다. Pages 설정의 **Build and deployment → Source**는 **GitHub Actions**를 사용합니다.

## 예제 검사

[Lean 설치 안내](https://lean-lang.org/install/)에 따라 Elan을 설치합니다. 예제는 `lean-toolchain`과 `lake-manifest.json`에 기록된 버전으로 검사합니다.

```bash
elan toolchain install leanprover/lean4:v4.37.1
python3 scripts/examples.py
lake exe cache get $(grep -h '^import Mathlib' public/examples/*.lean | cut -d' ' -f2 | sort -u)
pnpm check:lean
```

캐시를 사용할 수 없으면 필요한 모듈을 소스에서 빌드할 수 있습니다.

```bash
lake build $(grep -h '^import Mathlib' public/examples/*.lean | cut -d' ' -f2 | sort -u | sed 's/^/+/')
```

## 라이선스

이 저장소의 문서와 코드는 [MIT 라이선스](LICENSE)를 따릅니다. 인용하거나 링크한 외부 자료의 권리는 각 저작권자에게 있습니다.
