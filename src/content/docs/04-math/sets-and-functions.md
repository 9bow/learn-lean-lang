---
title: 집합, 함수, 동치의 증명
description: 집합의 외연성과 함수의 원상을 다루고 수학적 정의에서 정리를 구성합니다.
sidebar:
  order: 4
---

## Set과 Finset 사이에서 고르기

`Set α`의 멤버십은 `α → Prop`인 조건으로 표현됩니다. 예를 들어 `{n : Nat | 0 < n}`은 양의 자연수의 집합으로, 원소를 모두 나열하지 않고 정의할 수 있습니다. [Finset](../examples/)은 유한하고 중복이 없으며, 유한 집합의 원소 개수나 순회가 필요한 경우에 적합합니다. `Set`도 유한하다는 명제를 별도로 증명할 수 있습니다.

## 집합의 등식을 멤버십의 동치로 바꾸기

`f ⁻¹' s`는 `f`로 보냈을 때 `s`에 들어가는 값들의 집합인 **원상(preimage)**입니다. 이 기호에는 역함수의 존재가 필요하지 않습니다. 아래 정리는 함수의 원상이 교집합과 교환함을 보입니다.

```lean title="sets-and-preimage.lean"
import Mathlib.Data.Set.Basic

open Set

theorem preimageInter {α β : Type} (f : α → β) (s t : Set β) :
    f ⁻¹' (s ∩ t) = (f ⁻¹' s) ∩ (f ⁻¹' t) := by
  ext x
  change (f x ∈ s ∧ f x ∈ t) ↔ (f x ∈ s ∧ f x ∈ t)
  exact Iff.rfl

theorem preimageInclusion {α β : Type} (f : α → β) (s t : Set β)
    (h : s ⊆ t) : f ⁻¹' s ⊆ f ⁻¹' t := by
  intro x hx
  exact h hx

def large : Set Nat := {n | 10 ≤ n}

example : 7 ∈ (fun n : Nat => n + 3) ⁻¹' large := by
  change 10 ≤ (7 : Nat) + 3
  decide
```

`ext x` 뒤의 목표는 모든 값을 한꺼번에 비교하는 집합 등식에서 특정 `x`의 멤버십 동치로 바뀝니다. 양변의 정의를 읽으면 남는 명제가 동일합니다. 포함 관계에서는 `intro x hx`로 한 원소와 멤버십 증거를 받고, 원래 포함 관계 `h`를 `f x`에 적용합니다.

이 방식은 수학에서 익숙한 “임의의 원소를 택한다”를 그대로 코드에 옮기는 예입니다. 함수의 점별 등식은 [막힌 증명 진단하기](../../03-proofs/debugging/)의 `funext`로 살펴보세요.

## 직접 해보기

교집합 대신 합집합 `s ∪ t`를 넣어 원상을 계산해 보세요. 멤버십 목표가 논리곱과 논리합 중 어느 것으로 바뀌는지 확인합니다.

[Mathematics in Lean · Sets and Functions](https://leanprover-community.github.io/mathematics_in_lean/C04_Sets_and_Functions.html)
