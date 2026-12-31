---
title: 귀납적으로 정의한 명제
description: 규칙으로 술어를 정의하고, 증거의 구조를 따라 귀납합니다.
sidebar:
  order: 6
---

## 데이터가 아니라 근거를 나열하기

`inductive`는 데이터뿐 아니라 명제도 정의합니다. 결과가 `Type`이면 값을 만드는 방법을, `Prop`이면 **그 명제를 증명하는 방법**을 나열합니다. 아래 `Even`은 두 규칙으로 정해집니다. 0은 짝수이고, `n`이 짝수이면 `n + 2`도 짝수입니다. 그 밖의 방법으로는 `Even n`을 증명할 수 없습니다.

```lean title="inductive-predicate.lean"
inductive Even : Nat → Prop where
  | zero : Even 0
  | addTwo (n : Nat) (h : Even n) : Even (n + 2)

theorem even_double (n : Nat) : Even (2 * n) := by
  induction n with
  | zero => exact .zero
  | succ n ih => exact .addTwo (2 * n) ih

theorem even_exists (n : Nat) (h : Even n) : ∃ k, n = 2 * k := by
  induction h with
  | zero => exact ⟨0, rfl⟩
  | addTwo n _ ih =>
    obtain ⟨k, hk⟩ := ih
    exact ⟨k + 1, by omega⟩

theorem not_even_one : ¬ Even 1 := by
  intro h
  cases h
```

두 귀납의 대상이 다릅니다.

- `even_double`은 **숫자** `n`에 대한 귀납입니다. 모든 자연수에 대해 증거를 만들어야 하기 때문입니다.
- `even_exists`는 **증거** `h`에 대한 귀납입니다. `Even n`이 어떤 규칙으로 만들어졌는지 살피므로 홀수인 경우는 나타나지 않습니다. 이를 규칙 귀납(rule induction)이라고 부릅니다.

`not_even_one`의 `cases h`는 `Even 1`을 만들 수 있는 규칙을 찾습니다. `zero`는 0에만, `addTwo`는 `n + 2` 꼴에만 맞습니다. 해당하는 규칙이 없으므로 남는 목표 없이 증명이 끝납니다.

## 상태 전이를 규칙으로 표현하기

프로그램이나 프로토콜의 동작도 같은 방식으로 정의합니다. 함수로 전이를 쓰면 각 상태에서 다음 상태가 하나로 정해집니다. 관계로 쓰면 여러 다음 상태를 허용하거나, 다음 상태가 없는 경우도 표현할 수 있습니다.

```lean title="small-step.lean"
namespace Door

inductive State where
  | locked | closed | opened

inductive Step : State → State → Prop where
  | unlock : Step .locked .closed
  | lock : Step .closed .locked
  | pull : Step .closed .opened
  | push : Step .opened .closed

inductive Reaches : State → State → Prop where
  | refl (s : State) : Reaches s s
  | tail {a b c : State} (path : Reaches a b) (last : Step b c) : Reaches a c

theorem lockedReachesOpened : Reaches .locked .opened :=
  .tail (.tail (.refl .locked) .unlock) .pull

theorem no_direct_open : ¬ Step .locked .opened := by
  intro h
  cases h

theorem Reaches.trans {a b c : State} (h₁ : Reaches a b) (h₂ : Reaches b c) :
    Reaches a c := by
  induction h₂ with
  | refl => exact h₁
  | tail _ last ih => exact .tail ih last

end Door
```

`Step`은 한 번의 전이, `Reaches`는 0번 이상의 전이를 거친 도달 가능성입니다. `lockedReachesOpened`는 실제 경로를 제시한 증명이고, `no_direct_open`은 허용된 규칙 중에 바로 여는 규칙이 없다는 증명입니다. 닫힌 문은 잠그거나 열 수 있으므로 다음 상태가 하나로 정해지지 않습니다.

`Reaches.trans`는 두 번째 경로 `h₂`에 대해 귀납합니다. `tail` 규칙이 경로의 **끝**에 한 걸음을 더하기 때문입니다. 규칙을 앞에 붙이는 형태로 정의했다면 `h₁`에 대한 귀납이 자연스럽습니다. 정의의 모양이 증명의 모양을 결정합니다.

## 함수로 정의할까, 명제로 정의할까

| 정의 방법 | 장점 | 비용 |
| --- | --- | --- |
| `Bool`을 돌려주는 함수 | `#eval`과 `decide`로 계산합니다. | 결정할 수 있는 성질이어야 하고, 종료성이 필요합니다. |
| 귀납적 명제 | 비결정적 전이와 끝나지 않을 수 있는 과정도 표현합니다. 규칙 귀납을 쓸 수 있습니다. | 바로 실행할 수 없습니다. |
| `∃`, `∀`로 쓴 정의 | 수학 문장에 가깝고 라이브러리의 정리를 쓰기 좋습니다. | 계산하려면 결정 절차를 따로 연결합니다. |

둘을 함께 쓰는 경우도 많습니다. 실행용 함수를 작성하고 명제로 쓴 명세와 일치함을 증명합니다. [Bool과 명세 연결하기](../../02-language/decisions/)의 `fits_iff`가 그 형태입니다.

## 직접 해보기

`Even m`과 `Even n`에서 `Even (m + n)`을 증명하세요. 어느 증거에 대해 귀납할지 먼저 정합니다.

<details>
<summary>해설</summary>

`m + (n + 2)`는 정의에 따라 `(m + n) + 2`로 계산되므로 `n`의 증거에 대해 귀납하면 편합니다. `zero`에서는 `m`의 증거를 그대로 쓰고, `addTwo`에서는 `.addTwo _ ih`를 제시합니다.

</details>

[Theorem Proving in Lean 4 · Inductive Types](https://lean-lang.org/theorem_proving_in_lean4/Inductive-Types/) · [Induction and Recursion](https://lean-lang.org/theorem_proving_in_lean4/Induction-and-Recursion/)
