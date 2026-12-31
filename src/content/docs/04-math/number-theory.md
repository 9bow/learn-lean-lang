---
title: 유한합과 소수의 무한성
description: 합 공식을 귀납으로 증명하고 유클리드의 논증을 Lean으로 옮깁니다.
sidebar:
  order: 6
---

## 합 공식을 귀납으로 증명하기

처음 `n`개의 홀수를 더하면 `n²`입니다. `range n`은 `0`부터 `n - 1`까지의 유한 집합이고, `∑ i ∈ range n, f i`는 그 위의 합입니다. 기호 `∑`는 `\sum`으로 입력합니다.

```lean title="finite-sum.lean"
import Mathlib.Algebra.BigOperators.Intervals
import Mathlib.Tactic.Ring

open Finset

theorem sumOdd (n : ℕ) : ∑ i ∈ range n, (2 * i + 1) = n ^ 2 := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [sum_range_succ, ih]
    ring

/-- info: 100 -/
#guard_msgs in
#eval ∑ i ∈ range 10, (2 * i + 1)
```

귀납 단계의 핵심은 `sum_range_succ`입니다. `n + 1`개의 합에서 마지막 항을 떼어 내면 앞부분에 귀납 가정을 적용할 수 있습니다. 남은 `n ^ 2 + (2 * n + 1) = (n + 1) ^ 2`는 다항식 등식이므로 `ring`이 처리합니다. 종이에서의 증명과 단계가 정확히 같습니다.

`range n`이 `n`을 포함하지 않는다는 점은 실수하기 쉬운 부분입니다. `#eval`로 작은 값을 확인한 뒤 정리를 시작하세요. `#eval`이 100을 돌려주는 것은 `n = 10`에서 공식이 맞다는 뜻이고, `sumOdd`는 모든 `n`을 다룹니다.

## 소수는 끝이 없다

유클리드의 논증은 다음과 같습니다. `n`이 주어지면 `n! + 1`의 가장 작은 소인수 `p`를 생각합니다. 만약 `p ≤ n`이면 `p`는 `n!`을 나눕니다. `n! + 1`도 나누므로 두 수의 차이인 1을 나누게 되어 모순입니다. 따라서 `p > n`입니다.

```lean title="infinite-primes.lean"
import Mathlib.Data.Nat.Prime.Defs
import Mathlib.Data.Nat.Factorial.Basic

theorem primeAbove (n : ℕ) : ∃ p, n < p ∧ p.Prime := by
  let p := Nat.minFac (n.factorial + 1)
  have hp : p.Prime := by
    apply Nat.minFac_prime
    have positive := Nat.factorial_pos n
    omega
  refine ⟨p, ?_, hp⟩
  by_contra small
  have divides : p ∣ n.factorial := Nat.dvd_factorial hp.pos (Nat.le_of_not_lt small)
  have dividesNext : p ∣ n.factorial + 1 := Nat.minFac_dvd _
  have dividesOne : p ∣ 1 := (Nat.dvd_add_right divides).mp dividesNext
  exact hp.one_lt.ne' (Nat.dvd_one.mp dividesOne)
```

| 자연어 단계 | Lean의 단계 |
| --- | --- |
| `n! + 1`의 가장 작은 소인수를 `p`라 하자 | `let p := Nat.minFac (…)` |
| 1보다 큰 수에는 소인수가 있다 | `Nat.minFac_prime`. `≠ 1`이라는 조건은 `n!`이 양수라는 사실에서 `omega`로 얻습니다. |
| `p ≤ n`이라고 가정하자 | `by_contra small`. 가정은 `¬ n < p`의 형태로 들어옵니다. |
| `p`는 `n!`을 나눈다 | `Nat.dvd_factorial` |
| 따라서 1을 나눈다 | `Nat.dvd_add_right`의 순방향 |
| 소수는 1이 아니므로 모순 | `hp.one_lt.ne'` |

정리의 문장 `∃ p, n < p ∧ p.Prime`은 “소수가 무한히 많다”를 “어떤 수를 골라도 더 큰 소수가 있다”로 바꾼 것입니다. 자연수의 부분집합에서는 두 표현이 동치이지만, 형식화할 때는 어느 쪽을 썼는지 밝혀야 합니다. mathlib에는 `Nat.exists_infinite_primes`가 이미 있습니다. 여기서는 논증을 연습하기 위해 직접 증명했습니다.

## 라이브러리 정리의 이름을 추측하는 법

mathlib의 이름은 결론을 읽는 순서로 짓습니다. `Nat.dvd_add_right`는 “나눈다(`dvd`), 합을(`add`), 오른쪽 항에 대해(`right`)”입니다. 조건은 `of` 뒤에 붙습니다. 예를 들어 `lt_of_le_of_lt`는 `≤`와 `<`에서 `<`를 얻는 정리입니다. 이름을 추측한 뒤 `#check`로 확인하고, 틀렸다면 [mathlib 검색 순서](../mathlib/)를 따르세요.

## 직접 해보기

`∑ i ∈ range (n + 1), i = n * (n + 1) / 2`를 바로 증명하는 대신, 양변에 2를 곱한 형태를 먼저 증명하세요. 왜 이 편이 쉬울까요?

<details>
<summary>해설</summary>

자연수의 `/`는 내림 나눗셈이어서 `ring`이 다룰 수 없습니다. `2 * ∑ i ∈ range (n + 1), i = n * (n + 1)`로 바꾸면 덧셈과 곱셈만 남습니다. 귀납 단계에서 `rw [sum_range_succ, mul_add, ih]` 뒤에 `ring`을 쓰면 됩니다.

</details>

[Mathematics in Lean · Elementary Number Theory](https://leanprover-community.github.io/mathematics_in_lean/C05_Elementary_Number_Theory.html) · [Discrete Mathematics](https://leanprover-community.github.io/mathematics_in_lean/C06_Discrete_Mathematics.html)
