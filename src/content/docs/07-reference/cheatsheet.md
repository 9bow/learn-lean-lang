---
title: 문법과 전술 빠른 참조
description: 기호, 선언, 명령, 목표별 전술과 흔한 오류를 정리합니다.
sidebar:
  order: 1
---

## 선언과 확인 명령

| 문법 | 쓰는 시점 |
| --- | --- |
| `def f (x : α) : β := …` | 함수, 값, 타입 등의 이름 있는 정의 |
| `theorem t : P := …` | 증명 항을 제공하는 이름 있는 명제 |
| `example : P := by …` | 전역 이름 없이 연습 |
| `inductive T where …` | 생성자로 표현할 데이터 타입 |
| `structure S where …` | 이름 있는 필드를 가진 레코드 |
| `class C (α : Type) where …` | 타입마다 구현을 제공할 인터페이스 |
| `instance : C α where …` | 클래스의 구현 등록 |
| `noncomputable def` | 실행 코드 없이 정리에서 사용할 정의 |
| `macro`, `syntax`, `elab` | 새 구문과 전술 정의 |
| `#check t` | 항의 타입과 정리의 인자 조회 |
| `#print t` | 선언과 본문 표시 |
| `#eval e` | 실행 가능한 식의 계산 |
| `#reduce e` | 핵심 언어의 환원으로 식을 정규화 |
| `#synth C α` | 선택되는 타입 클래스 인스턴스 조회 |
| `#print axioms t` | 정리의 전이적 공리 의존성 조회 |

## 입력 기호

VS Code Lean 확장에서는 역슬래시로 시작하는 입력 단축어 뒤에 공백을 눌러 기호를 입력할 수 있습니다. 아래 표의 단축어를 사용하거나 기호를 복사하세요.

| 기호 | VS Code 입력 | 의미 |
| --- | --- | --- |
| `→` | `\to` | 함수 타입, 함의 |
| `∀`, `∃` | `\forall`, `\exists` | 모든, 존재 |
| `∧`, `∨`, `¬` | `\and`, `\or`, `\not` | 그리고, 또는, 부정 |
| `↔` | `\iff` | 필요충분조건 |
| `≤`, `≥`, `≠` | `\le`, `\ge`, `\ne` | 이하, 이상, 같지 않음 |
| `∈`, `⊆` | `\in`, `\subseteq` | 멤버십, 부분집합 |
| `ℕ`, `ℤ`, `ℝ` | `\N`, `\Z`, `\R` | 자연수, 정수, 실수의 수학 표기 |
| `∑`, `𝓝` | `\sum`, `\nhds` | 유한합, 근방 필터 |
| `⟨⟩` | `\langle`, `\rangle` | 기대 타입에 따라 생성자에 인자 전달 |
| `·` | `\cdot` | `by` 블록에서 하위 목표의 전술 묶음 |

## 목표를 보고 전술 고르기

| 목표 또는 가정 | 시작점 |
| --- | --- |
| `⊢ ∀ x, P x` 또는 `⊢ P → Q` | `intro x` 또는 `intro h` |
| `⊢ P ∧ Q`, `⊢ P ↔ Q` | `constructor` |
| `⊢ ∃ x, P x` | `refine ⟨witness, ?_⟩` |
| `⊢ P ∨ Q` | `left` 또는 `right` |
| `h : P ∨ Q` 또는 `h : ∃ x, P x` | `cases h`, `obtain hp \| hq := h`, `obtain ⟨x, hx⟩ := h` |
| 목표에 `if`나 `match`가 있음 | `split` |
| 가정에 정확히 목표와 같은 타입이 있음 | `exact h`, `assumption` |
| 끝이 목표와 일치하는 정리 보유 | `apply lemmaName` 후 하위 목표 해결 |
| 가정 `h : x = y`로 바꿀 식이 있음 | `rw [h]`, 역방향 `rw [← h]` |
| 정의 전개와 단순화 | `simp [f]`, `unfold f` |
| 자연수·리스트 길이 등 반복 구조 | `induction n`, `induction xs` |
| 재귀 함수의 분기를 따른 귀납 | `fun_induction f x` |
| 자연수·정수 선형 산술 | `omega`, `lia` |
| 등식·분기·산술이 섞인 마무리 | `grind` |
| 고정 폭 비트 벡터 | `bv_decide`. 네이티브 계산 공리가 추가됨 |
| `do` 블록의 정확성 | `vcgen invariants …`. 실험 기능 |
| 구체적인 수의 계산 | mathlib `norm_num` |
| 분모가 있는 등식 | mathlib `field_simp` |
| 식이 양수이거나 음이 아님 | mathlib `positivity` |
| 환에서 다항식 등식 | mathlib `ring` |
| 선형 비교식으로 얻을 부등식 | mathlib `linarith` |

## 오류에서 볼 정보

- **type mismatch**. 기대 타입과 실제 타입, 반대 방향 등식인지, 수의 타입이 같은지 확인합니다.
- **unsolved goals**. 닫히지 않은 목표의 수와 각 문맥을 먼저 확인합니다.
- **failed to synthesize**. 필요한 타입 클래스의 인스턴스나 구체적인 타입이 주어졌는지 살핍니다.
- **unknown identifier**. 가져온 모듈, 이름 공간, 고정한 mathlib 버전을 확인합니다.
- **종료성 검사 실패**. 재귀 호출이 인자의 직접 하위 구조인지 확인하거나 감소하는 측도를 명시합니다.

[Lean Language Reference](https://lean-lang.org/doc/reference/4.37.1/)
