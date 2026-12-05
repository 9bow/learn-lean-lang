---
title: 명제와 증명 항
description: Curry–Howard 대응으로 함의, 논리곱과 논리합을 쓰고 해체합니다.
sidebar:
  order: 1
---

## 명제는 증명의 타입

`P : Prop`이라고 썼다면 `P`는 명제이고 `h : P`는 그 명제의 증거입니다. `P → Q`의 증거는 `P`의 증거를 받아 `Q`의 증거를 돌려주는 함수입니다. `fun h => …`로 함의를 증명할 수 있는 이유입니다. 이러한 대응을 **Curry–Howard 대응**이라고 합니다.

```lean title="logic-terms.lean"
theorem composeImplication (P Q R : Prop) :
    (P → Q) → (Q → R) → P → R :=
  fun hpq hqr hp => hqr (hpq hp)

theorem swapAnd (P Q : Prop) (h : P ∧ Q) : Q ∧ P :=
  ⟨h.right, h.left⟩

theorem orToResult (P Q R : Prop)
    (h : P ∨ Q) (hp : P → R) (hq : Q → R) : R :=
  match h with
  | Or.inl p => hp p
  | Or.inr q => hq q
```

## 도입과 제거

| 명제 | 증거 만들기 | 가정에서 증거 쓰기 |
| --- | --- | --- |
| `P → Q` | `fun hp => …` | `h hp` |
| `P ∧ Q` | `⟨hp, hq⟩` | `h.left`, `h.right` |
| `P ∨ Q` | `Or.inl hp` 또는 `Or.inr hq` | 두 생성자에 대해 분기 |
| `P ↔ Q` | 두 방향의 함수 `⟨f, g⟩` | `h.mp`는 순방향, `h.mpr`은 역방향 |
| `¬ P` | `P → False`를 구성 | `hn hp : False` |
| `False` | 가정에서 모순을 유도 | `False.elim h`로 필요한 명제를 얻음 |

```lean title="negation.lean"
theorem notAndNot (P : Prop) : ¬ (P ∧ ¬ P) :=
  fun h => h.right h.left

theorem notNotIntro (P : Prop) : P → ¬ ¬ P :=
  fun hp hnp => hnp hp

example (P : Prop) (h : ¬ ¬ P) : P := by
  classical
  by_cases hp : P
  · exact hp
  · exact False.elim (h hp)
```

`classical`은 지역적으로 고전적인 결정 인스턴스를 사용할 수 있게 합니다. `by_cases hp : P`는 `P`와 `¬ P`의 두 경우를 만듭니다. 구체적인 자연수 비교처럼 이미 결정 가능성이 주어진 명제는 고전적 인스턴스를 추가하지 않고도 경우를 나눌 수 있습니다. `Bool`은 프로그램에서 계산하는 두 값 `true`, `false`의 타입이며, `Decidable P`를 통해 명제의 결정 결과를 계산에 연결할 수 있습니다.

## 직접 해보기

`P ∧ Q → P ∨ R`을 증명하세요. 우변의 어느 쪽을 선택할 수 있는지 확인하세요.

<details>
<summary>해설</summary>

`fun h => Or.inl h.left`를 사용합니다. 가정에서 `P`의 증거를 얻고 논리합의 왼쪽 생성자를 선택합니다.

</details>

[Propositions and Proofs](https://lean-lang.org/theorem_proving_in_lean4/Propositions-and-Proofs/)
