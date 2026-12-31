---
title: 실수 부등식과 유한 집합
description: ring과 linarith를 조합하고 Finset 포함 관계를 증명합니다.
sidebar:
  order: 2
---

## 제곱의 비음수성에서 부등식 얻기

모든 실수 `x, y`에 대해 `2*x*y ≤ x^2+y^2`를 증명합니다. 먼저 `(x-y)^2`를 전개하고, 그 결과가 음이 아니라는 사실을 부등식으로 옮깁니다. `ring`은 다항식 등식을 정규화합니다. `linarith`는 비교식들의 선형 결합을 통해 모순을 찾고 증명을 구성합니다. 아래에서는 다항식에 대한 비음수성이 별도로 주어집니다.

```lean title="real-inequality.lean"
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith

theorem twiceProduct_le_sumSquares (x y : ℝ) :
    2 * x * y ≤ x ^ 2 + y ^ 2 := by
  have expand : (x - y) ^ 2 = x ^ 2 + y ^ 2 - 2 * x * y := by
    ring
  have nonneg : 0 ≤ (x - y) ^ 2 := sq_nonneg _
  rw [expand] at nonneg
  linarith
```

`ring`이 처리하는 부분은 대수적 등식입니다. 이 예제의 수학적 핵심은 `sq_nonneg`입니다. 공통 항이 정리된 뒤 남는 부등식을 자동화에 맡기면 증명의 근거가 코드에서 드러납니다.

## 유한 집합의 모든 원소에 대해

`Finset α`는 중복 없는 유한 집합입니다. `s ⊆ t`를 증명하려면 임의의 `x`에 대해 `x ∈ s`에서 `x ∈ t`를 도출합니다. 리스트와 달리 원소 중복을 세거나 순서에 의미를 두는 문제에는 별도의 모델을 골라야 합니다.

```lean title="finset-inclusion.lean"
import Mathlib.Data.Finset.Insert

theorem includedAfterInsertion {α : Type} [DecidableEq α]
    (s : Finset α) (a : α) : s ⊆ insert a s := by
  intro x hx
  exact Finset.mem_insert.mpr (Or.inr hx)

example : (3 : Nat) ∈ ({1, 3, 7} : Finset Nat) := by decide
```

`Finset.mem_insert`는 삽입 후의 멤버십을 `x = a ∨ x ∈ s`로 읽을 수 있게 해 줍니다. 이미 `hx : x ∈ s`가 있으므로 오른쪽을 선택합니다. `[DecidableEq α]`는 삽입 등에서 사용할 원소의 등식 결정 절차입니다. `by decide`는 아래의 구체적인 유한 집합 계산에 사용할 수 있습니다.

## 직접 해보기

`a ∈ insert a s`를 증명하세요. 앞의 정리와 달리 `a ∈ s`는 가정하지 않습니다.

<details>
<summary>해설</summary>

`Finset.mem_insert.mpr (Or.inl rfl)`을 사용합니다. 방금 삽입한 항목과 일치하므로 논리합의 왼쪽을 택합니다.

</details>

다른 모양의 부등식과 등식은 [수식 계산 전술 고르기](../arithmetic/)에서 비교합니다.

[Mathlib API 문서](https://leanprover-community.github.io/mathlib4_docs/) · [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/)
