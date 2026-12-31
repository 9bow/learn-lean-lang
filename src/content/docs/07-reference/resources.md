---
title: 공식 문서와 다음 학습
description: 목표에 맞는 문서, 실습 사이트, 라이브러리와 용어를 고릅니다.
sidebar:
  order: 3
---

## 학습 목적에 맞는 자료

| 목적 | 자료 |
| --- | --- |
| 설치와 첫 실행 | [Lean 공식 설치 안내](https://lean-lang.org/install/), [Lean Web Editor](https://live.lean-lang.org/) |
| 명제·정리·전술 학습 | [Theorem Proving in Lean 4](https://lean-lang.org/theorem_proving_in_lean4/) |
| Lean 언어로 프로그램 작성 | [Functional Programming in Lean](https://lean-lang.org/functional_programming_in_lean/) |
| mathlib으로 수학 실습 | [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/), [Mathlib](https://mathlib.org/) |
| 명령형 프로그램 검증, `grind` 실습 | [Lean Tutorials](https://lean-lang.org/doc/tutorials/4.37.1/) |
| 매크로와 전술 작성 | [Metaprogramming in Lean 4](https://leanprover-community.github.io/lean4-metaprogramming-book/) |
| 정의와 보조 정리 검색 | [mathlib API 문서](https://leanprover-community.github.io/mathlib4_docs/), [Loogle](https://loogle.lean-lang.org/) |
| 정확한 문법과 동작 확인 | [Lean Language Reference 4.37.1](https://lean-lang.org/doc/reference/4.37.1/), [Lean 4 소스](https://github.com/leanprover/lean4/tree/v4.37.1) |
| 문제를 풀며 증명 연습 | [Natural Number Game](https://adam.math.hhu.de/#/g/leanprover-community/nng4) |
| 질문하고 토론하기 | [Lean Zulip](https://leanprover.zulipchat.com/) |
| 버전별 변경 사항 확인 | [Lean 릴리스 노트](https://lean-lang.org/doc/reference/4.37.1/releases/) |
| 물리 모델이나 프로그램 검증 사례 | [Physlib](https://github.com/leanprover-community/physlib), [Cedar 명세](https://github.com/cedar-policy/cedar-spec) |

온라인 교재와 검색 서비스가 사용하는 Lean과 mathlib 버전은 이 사이트와 다를 수 있습니다. 문서의 코드를 로컬에서 실행하기 전에 해당 자료가 지정한 툴체인과 `import`를 확인하세요.

## 실습 파일 모음

전체 압축 파일에는 독립적인 Lean 예제와 버전을 고정하는 Lake 설정이 들어 있습니다. `import Mathlib` 계열의 선언이 있는 파일은 [로컬 실습 환경](../../01-start/setup/)에서 실행하세요. [전체 Lean 실습 파일 ZIP](../../examples/lean-examples.zip)

## 짧은 용어 사전

| 용어 | 이 사이트에서의 뜻 |
| --- | --- |
| 형식화(formalization) | 문제나 이론의 가정과 결론을 기계가 검사할 수 있는 언어로 옮기는 일 |
| 명제(proposition) | `Prop`에 속하는 표현. 증명 항의 타입 |
| 증명 항(proof term) | 그 타입이 증명하려는 명제와 일치하는 항 |
| 목표(goal) | 아직 증명 항으로 채워야 하는 타입과 그 지역 문맥 |
| 정교화(elaboration) | 생략된 타입과 인자, 표기를 해석해 핵심 언어의 항을 구성하는 과정 |
| 커널(kernel) | 핵심 언어의 선언과 증명 항을 검사하는 부분 |
| 전술(tactic) | 현재 목표에서 증명 항을 만들거나 하위 목표를 생성하는 절차 |
| 귀납 가정(induction hypothesis) | 더 작은 구조나 앞 단계에서 명제가 성립한다고 두는 가정 |
| 타입 클래스(type class) | 타입마다 다른 구현을 등록하고 자동으로 찾는 인터페이스 |
| 인덱스(index) | 귀납 타입에서 생성자마다 달라질 수 있는 타입 인자 |
| 몫 타입(quotient type) | 동치 관계로 연결된 값을 같은 값으로 만든 타입 |
| 불변식(invariant) | 단계나 반복을 거쳐도 유지되는 명제 |
| 검증 조건(verification condition) | 프로그램의 정확성을 보이기 위해 생성된 증명 목표 |
| 명세(specification) | 구현이나 모델이 만족해야 하는 성질의 기술 |

관심 분야의 읽는 순서와 실습 방법은 [학습 경로](../../01-start/roadmap/)에서 확인하세요.

## 이 사이트에 기여하기

예제마다 독립 실행이 가능한 코드 블록을 제공합니다. 문서에서 Lean 코드 블록을 수정하면 같은 내용이 실습 파일과 검사에 반영됩니다. 오류를 보고할 때는 장 주소, Lean 버전, 실행한 코드와 메시지를 남겨 주세요. [GitHub 저장소](https://github.com/9bow/learn-lean-lang)
