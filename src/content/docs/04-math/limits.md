---
title: 극한과 연속
description: 엡실론–N 정의로 수렴을 증명하고 mathlib의 필터 표현과 연결합니다.
sidebar:
  order: 8
---

## 엡실론–N 정의를 그대로 옮기기

수열 `s`가 `a`로 수렴한다는 말은, 허용 오차 `ε`이 아무리 작아도 어느 지점 `N` 이후의 모든 항이 그 오차 안에 들어온다는 뜻입니다. 한정자의 순서 `∀ ε, ∃ N, ∀ n`이 의미를 정합니다. `N`은 `ε`에 따라 달라질 수 있지만 `n`에 따라 달라질 수는 없습니다.

```lean title="sequence-limit.lean"
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith

def ConvergesTo (s : ℕ → ℝ) (a : ℝ) : Prop :=
  ∀ ε > 0, ∃ N, ∀ n ≥ N, |s n - a| < ε

theorem converges_const (a : ℝ) : ConvergesTo (fun _ => a) a := by
  intro ε hε
  refine ⟨0, ?_⟩
  intro n _
  simpa using hε

theorem converges_add {s t : ℕ → ℝ} {a b : ℝ}
    (hs : ConvergesTo s a) (ht : ConvergesTo t b) :
    ConvergesTo (fun n => s n + t n) (a + b) := by
  intro ε hε
  obtain ⟨Ns, hNs⟩ := hs (ε / 2) (by linarith)
  obtain ⟨Nt, hNt⟩ := ht (ε / 2) (by linarith)
  refine ⟨max Ns Nt, ?_⟩
  intro n hn
  have h₁ := abs_lt.mp (hNs n (le_trans (le_max_left _ _) hn))
  have h₂ := abs_lt.mp (hNt n (le_trans (le_max_right _ _) hn))
  apply abs_lt.mpr
  constructor <;> linarith [h₁.1, h₁.2, h₂.1, h₂.2]
```

두 수열의 합에 관한 증명은 교과서의 순서를 따릅니다.

1. `intro ε hε`로 임의의 오차를 받습니다.
2. 두 가정을 `ε / 2`에 적용해 `Ns`와 `Nt`를 얻습니다. `hs`는 `ε`을 받아 증거를 돌려주는 함수이므로 원하는 값을 넣을 수 있습니다.
3. `max Ns Nt`를 증인으로 제시합니다. 이후의 `n`은 두 조건을 모두 만족합니다.
4. 절댓값 부등식을 양쪽 부등식으로 풀고, 두 오차를 더하면 `ε`보다 작다는 사실을 `linarith`로 마무리합니다.

`(ε / 2)` 대신 `ε`을 넣으면 마지막 단계에서 오차의 합이 `2ε`이 되어 `linarith`가 실패합니다. 어느 단계의 선택이 결론에 필요한지 편집기에서 바로 확인할 수 있습니다.

## 필터로 여러 극한을 한 번에 다루기

수열의 극한, 한 점에서의 함수의 극한, 무한대로 발산하는 경우마다 정의를 따로 만들면 비슷한 정리를 여러 번 증명해야 합니다. mathlib은 **필터**라는 개념으로 이들을 하나의 정의로 묶습니다.

- `atTop`은 “충분히 큰 `n`에 대해”를 나타냅니다.
- `𝓝 a`는 “`a`에 충분히 가까운 값에 대해”를 나타냅니다. `\nhds`로 입력합니다.
- `Tendsto f F G`는 `f`가 `F`를 따라 움직일 때 값이 `G`로 간다는 뜻입니다.

```lean title="filter-limit.lean"
import Mathlib.Analysis.SpecificLimits.Basic

open Filter Topology

example : Tendsto (fun n : ℕ => 1 / ((n : ℝ) + 1)) atTop (𝓝 0) :=
  tendsto_one_div_add_atTop_nhds_zero_nat

example {s t : ℕ → ℝ} {a b : ℝ}
    (hs : Tendsto s atTop (𝓝 a)) (ht : Tendsto t atTop (𝓝 b)) :
    Tendsto (fun n => s n + t n) atTop (𝓝 (a + b)) :=
  hs.add ht

example : Continuous (fun x : ℝ => x ^ 2 + 3 * x) := by fun_prop
```

첫 예제는 `1 / (n + 1) → 0`이고, 둘째는 앞에서 직접 증명한 합의 극한입니다. 라이브러리에서는 `hs.add ht` 한 줄로 끝납니다. `Tendsto s atTop (𝓝 a)`는 실수 수열에서 엡실론–N 정의와 동치이며, `Metric.tendsto_atTop`이 두 표현을 연결합니다. `fun_prop`은 다항식처럼 연속 함수를 조합한 식의 연속성을 증명하는 전술입니다.

처음에는 엡실론 정의로 무엇을 말하는지 이해하고, 실제 증명에서는 라이브러리의 `Tendsto`와 `Continuous`를 쓰는 순서를 권합니다. 직접 만든 정의로는 mathlib의 정리를 바로 사용할 수 없기 때문입니다.

## 다음 단계

미분은 `HasDerivAt f f' x`와 `deriv f x`로, 적분은 측도론 위에서 정의됩니다. `deriv`는 미분할 수 없는 점에서 `0`을 돌려주도록 정의되어 있으므로, 미분 가능성까지 말하려면 `HasDerivAt`을 사용합니다. [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/C12_Differential_Calculus.html)의 위상, 미분, 적분 장에서 이어서 학습할 수 있습니다.

## 직접 해보기

`ConvergesTo s a`이면 `ConvergesTo (fun n => s n + c) (a + c)`임을 증명하세요. 새로 `ε`을 다룰 필요가 있을까요?

<details>
<summary>해설</summary>

필요하지 않습니다. 상수열의 수렴과 합의 정리를 조합해 `converges_add hs (converges_const c)`로 끝납니다.

</details>

[Mathematics in Lean · Logic](https://leanprover-community.github.io/mathematics_in_lean/C03_Logic.html) · [Topology](https://leanprover-community.github.io/mathematics_in_lean/C11_Topology.html)
