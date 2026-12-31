---
title: 단위, 측정 오차, 모델의 경계
description: 단위를 타입으로 분리하고 반복 측정의 오차 가정에서 결과 범위를 유도합니다.
sidebar:
  order: 5
---

## 타입으로 단위 혼용을 줄이기

같은 양의 표현 단위가 다른 데이터에서는 변환을 명시해야 합니다. 아래 예제는 길이 데이터의 미터와 센티미터 표현에 서로 다른 타입을 부여합니다. 정수 미터에서 정수 센티미터로 바꾸며, 길이 좌표의 부호는 유지합니다.

```lean title="typed-units.lean"
namespace Units

inductive LengthUnit where
  | metre | centimetre

structure Length (unit : LengthUnit) where
  value : Int

def add {unit : LengthUnit} (a b : Length unit) : Length unit :=
  ⟨a.value + b.value⟩

def toCentimetres (x : Length .metre) : Length .centimetre :=
  ⟨100 * x.value⟩

/-- info: 235 -/
#guard_msgs in
#eval (add (toCentimetres ⟨2⟩) (⟨35⟩ : Length .centimetre)).value

theorem convert_add (a b : Length .metre) :
    (toCentimetres (add a b)).value =
    (add (toCentimetres a) (toCentimetres b)).value := by
  change 100 * (a.value + b.value) = 100 * a.value + 100 * b.value
  exact Int.mul_add 100 a.value b.value

end Units
```

`add`의 두 인자는 같은 `unit`으로 맞춰야 합니다. `convert_add`는 정수 미터 좌표의 합을 바꾼 값과 각 좌표를 바꾼 뒤 합한 값이 같음을 보입니다. `Length .centimetre`의 `35`를 정수 미터에 역변환하면 정확한 정수 값이 없으므로 정확한 역변환에는 유리수와 같은 표현이 필요합니다.

## 측정 조건을 가정으로 드러내기

기준값을 `reference`, 관측값을 `measured₁`과 `measured₂`라 둡니다. 두 관측값 모두 기준값으로부터 최대 `ε`만큼 벗어났다면, 산술 평균도 동일한 범위 안에 있다는 정리를 작성합니다.

```lean title="measurement-error.lean"
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith

theorem meanWithinTolerance (reference measured₁ measured₂ ε : ℝ)
    (h₁ : |measured₁ - reference| ≤ ε)
    (h₂ : |measured₂ - reference| ≤ ε) :
    |(measured₁ + measured₂) / 2 - reference| ≤ ε := by
  rcases abs_le.mp h₁ with ⟨lower₁, upper₁⟩
  rcases abs_le.mp h₂ with ⟨lower₂, upper₂⟩
  apply abs_le.mpr
  constructor
  · linarith
  · linarith
```

`abs_le.mp`는 각 절댓값 비교를 하한과 상한으로 나눕니다. `linarith`는 그 네 부등식의 선형 결합으로 평균의 하한과 상한을 얻습니다. 정리를 적용하려면 두 관측의 오차 한계를 별도로 정당화해야 합니다. 이 결론의 허용 오차 `ε`는 각 측정의 상한과 같습니다. 두 오차가 같은 쪽으로 최대치에 닿을 수도 있으므로 평균이 반드시 더 정확하다고 보장할 수는 없습니다. 통계적 개선을 주장하려면 편향과 분포 등 별도의 가정이 필요합니다.

## 과학 모델의 결과 읽기

[등가속도 실습](../science/)은 모델 내부의 항등식을, 위 예제는 주어진 관측 오차를 전파한 결과를 증명합니다. 실제 데이터에 적용하려면 측정기 교정, 시간 및 단위 변환, 입력의 유효 범위를 명시하세요. 구현이 `Float`를 사용한다면 실수 모델과의 차이를 반올림 오차까지 포함해 별도 명세로 연결해야 합니다.

[단위 실습 파일](../../examples/typed-units.lean) · [오차 실습 파일](../../examples/measurement-error.lean)
