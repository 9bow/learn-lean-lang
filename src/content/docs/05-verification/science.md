---
title: 과학 모델 검증 실습
description: 1차원 등가속도 모델의 관계식을 증명하고 증명의 범위를 분석합니다.
sidebar:
  order: 2
---

## 먼저 모델의 가정을 고정하기

1차원에서 초기 속도를 `v₀`, 일정한 가속도를 `a`, 경과 시간을 `t`라고 둡니다. 아래 모델은 속도를 `v₀ + a*t`, 변위를 `v₀*t + a*t^2/2`로 정의합니다. 단위를 맞춰 얻은 실수 값을 입력으로 사용한다고 가정합니다. 핵심 실습은 시간을 포함하는 두 정의에서 시간을 제거해 `v^2 - v₀^2 = 2*a*Δx`를 얻는 것입니다.

```lean title="constant-acceleration.lean"
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Ring

namespace Motion

noncomputable def velocity (v₀ a t : ℝ) : ℝ := v₀ + a * t
noncomputable def displacement (v₀ a t : ℝ) : ℝ := v₀ * t + a * t ^ 2 / 2

theorem velocity_displacement (v₀ a t : ℝ) :
    velocity v₀ a t ^ 2 - v₀ ^ 2 =
      2 * a * displacement v₀ a t := by
  unfold velocity displacement
  ring

theorem displacement_zero (v₀ a : ℝ) : displacement v₀ a 0 = 0 := by
  unfold displacement
  ring

end Motion
```

`noncomputable def`로 수학 모델의 정의를 두고 정리에서 사용합니다. 이 예제의 실수 나눗셈 인스턴스에는 실행 코드가 없으므로 정의를 정리에서 사용해 대수적 성질을 검사합니다. `unfold`는 모델의 정의를 펼쳐 목표를 다항식 등식으로 바꿉니다. `ring`은 두 식에 같은 정규형이 있는지 확인하고 증명 항을 구성합니다. 시간의 부호와 가속도가 0인지 여부에 관한 가정을 넣지 않았으므로, 정리는 이 두 정의에서 유도되는 모든 실수 입력을 포함합니다. 실험에서 경과 시간으로 해석할 때는 `0 ≤ t`라는 범위를 명세할 수 있습니다.

## 검증 결과를 보고할 때

| 질문 | 이 실습에서의 답 |
| --- | --- |
| 무엇이 형식화되었나 | 실수 연산으로 정의한 1차원 등가속도 속도·변위 모형입니다. |
| 무엇이 증명되었나 | 두 정의를 만족하는 값 사이의 항등식입니다. |
| 모델이 맞는지 어떻게 판단하나 | 공기저항과 가속도 변화 등의 영향, 측정 방법과 오차를 실험 및 도메인 검토로 판단합니다. |
| 단위나 수치 오차를 다루려면 | 단위를 표현하는 타입 또는 변환 규칙을 추가하고, 유한 정밀도 구현은 별도 명세와 오차 한계로 연결합니다. |

실수 `ℝ`에서 성립하는 등식도 부동소수점 연산에 그대로 옮기면 반올림과 계산 순서 때문에 값이 달라질 수 있습니다. [단위와 측정 오차 실습](../measurement/)에서는 오차 가정을 명시한 정리를 직접 작성합니다. 실측 데이터가 관계식과 일치한다는 주장에는 측정 오차와 허용 범위에 대한 명세가 필요합니다. 변수와 가정을 Lean 타입으로 정확히 옮겼는지 도메인 전문가와 함께 검토하세요.

## 직접 해보기

양쪽에 `v₀ ^ 2`를 더한 `v ^ 2 = v₀ ^ 2 + 2*a*Δx`를 별도 정리로 증명하세요. 보조 정리와 `linarith`를 사용할지, 모델을 펼쳐 `ring`을 쓸지 골라보세요.

<details>
<summary>해설</summary>

`unfold velocity displacement` 뒤 `ring`을 실행합니다. 기존 관계식을 재사용하려면 `Mathlib.Tactic.Linarith`를 가져오고 `linarith [velocity_displacement v₀ a t]`처럼 관계식을 인자로 줄 수 있습니다.

</details>

[실습 파일 다운로드](../../examples/constant-acceleration.lean) · [Physlib](https://github.com/leanprover-community/physlib)
