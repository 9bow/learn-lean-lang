---
title: 수식 계산 전술 고르기
description: norm_num, ring, field_simp, linarith, positivity, gcongr의 역할을 구분합니다.
sidebar:
  order: 5
---

## 목표의 모양이 전술을 정한다

종이에서 “정리하면”이라고 한 줄로 쓰는 계산에도 여러 종류가 있습니다. mathlib은 종류마다 다른 전술을 제공합니다.

| 목표 | 전술 | 하지 않는 일 |
| --- | --- | --- |
| 구체적인 수의 등식과 부등식 | `norm_num` | 변수에 관한 추론 |
| 덧셈·곱셈으로 된 항등식 | `ring` | 가정 사용, 부등식 |
| 분모가 있는 등식 | `field_simp`, 필요하면 이어서 `ring` | 분모가 0이 아님을 추측하기 |
| 가정의 일차 결합으로 얻는 부등식 | `linarith` | 변수끼리의 곱 |
| 곱이 필요한 부등식 | `nlinarith [힌트]` | 힌트 없이 항상 성공하기 |
| `0 < 식`, `0 ≤ 식`, `식 ≠ 0` | `positivity` | 뺄셈이 섞인 식의 부호 판단 |
| 양변의 모양이 같은 부등식 | `gcongr` | 모양이 다른 양변 비교 |
| 부정을 안으로 옮기기 | `push Not` | 결론 증명 |

```lean title="arithmetic-tactics.lean"
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.GCongr
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Push
import Mathlib.Tactic.Ring

example : (3 : ℝ) / 4 < 5 / 6 := by norm_num

example (x y : ℝ) (hx : 0 < x) : 0 < x ^ 2 + y ^ 2 + 1 / x := by positivity

example (a b c : ℝ) (hc : 0 ≤ c) (h : a ≤ b) : a * c + 1 ≤ b * c + 1 := by gcongr

example (x : ℝ) (hx : x ≠ 0) : (x ^ 2 + x) / x = x + 1 := by
  field_simp

example (x y : ℝ) (h : x < y) : ∃ z, x < z ∧ z < y :=
  ⟨(x + y) / 2, by linarith, by linarith⟩

example (f : ℕ → ℕ) (h : ¬ ∀ n, f n ≤ 3) : ∃ n, 3 < f n := by
  push Not at h
  exact h
```

- `positivity`는 제곱이 음이 아니고 `x`가 양수라는 사실을 식의 구조를 따라 조합합니다. 필요한 `0 < x`는 문맥에서 찾습니다.
- `gcongr`은 `a * c + 1`과 `b * c + 1`에서 달라진 부분 `a`, `b`만 남깁니다. `c`를 곱해도 방향이 유지된다는 조건 `0 ≤ c`를 가정에서 찾아 씁니다.
- `field_simp`에는 `x ≠ 0`이 필요합니다. mathlib에서 `x / 0`은 `0`으로 정의되므로 이 가정을 빼면 `x = 0`에서 등식이 거짓이 됩니다. 좌변은 0, 우변은 1입니다.
- `push Not at h`는 `¬ ∀ n, f n ≤ 3`을 `∃ n, 3 < f n`으로 바꿉니다. 이전 자료에는 같은 일을 하는 `push_neg`가 나오는데, 이 사이트의 mathlib 버전에서는 사용 중단 경고가 표시됩니다.

## 0으로 나누기를 읽는 법

Lean의 나눗셈은 모든 입력에 값을 돌려주는 함수입니다. `x / 0 = 0`은 수학적 주장이라기보다 정의역 밖의 값을 정해 둔 약속입니다. 그 대신 나눗셈의 성질을 말하는 정리에 `x ≠ 0` 같은 가정이 붙습니다. 정리를 검토할 때는 분모에 관한 가정이 있는지, 없다면 0일 때도 원하는 뜻인지 확인하세요. 자연수 뺄셈 `2 - 5 = 0`과 같은 종류의 약속입니다.

## 직접 해보기

`0 < x`일 때 `x / x + 1 = 2`를 증명하세요. 필요한 `x ≠ 0`을 먼저 만듭니다.

<details>
<summary>해설</summary>

`have hne : x ≠ 0 := hx.ne'`으로 사실을 만들고 `rw [div_self hne]`로 `1 + 1 = 2`를 남긴 뒤 `norm_num`으로 닫습니다.

</details>

[Mathematics in Lean · Basics](https://leanprover-community.github.io/mathematics_in_lean/C02_Basics.html) · [mathlib 전술 목록](https://leanprover-community.github.io/mathlib4_docs/tactics.html)
