---
title: 수의 타입, 형 변환, 대수 구조
description: 자연수·정수·유리수·실수의 차이를 살피고 필요한 대수 가정을 명시합니다.
sidebar:
  order: 3
---

## 같은 기호가 어떤 연산인지 확인하기

정리를 작성할 때는 가장 먼저 수의 범위를 정합니다. 리터럴과 `+`, `-`, `/` 같은 표기가 같아도 타입에 따라 연산의 정의와 사용할 수 있는 정리가 달라집니다.

| 타입 | 선택하는 이유 | 살펴볼 경계 |
| --- | --- | --- |
| `Nat` / `ℕ` | 개수와 배열 인덱스 | 뺄셈의 결과가 0보다 작아지지 않습니다. |
| `Int` / `ℤ` | 부호 있는 계수와 변화량 | 정수 나눗셈의 몫과 나머지는 유리수 나눗셈과 다릅니다. |
| `ℚ` | 정확한 분수와 유한 데이터 계산 | 분모의 조건을 포함한 등식의 전제를 읽습니다. |
| `ℝ` | 해석학, 순서, 극한과 연속 모델 | mathlib의 실수는 수치 계산용 부동소수점과 구분합니다. |
| `Float` | 유한 정밀도 계산을 모델링할 때 | 반올림과 특수값을 다룰 명세를 정합니다. |

```lean title="numeric-domains.lean"
/-- info: (0, -3, 2) -/
#guard_msgs in
#eval ((2 : Nat) - 5, (2 : Int) - 5, (7 : Nat) / 3)

example : (((2 : Nat) - 5 : Nat) : Int) ≠ (2 : Int) - 5 := by
  decide

example (a b : Nat) : ((a + b : Nat) : Int) = (a : Int) + (b : Int) := by
  simp
```

`(a : Int)`은 자연수 `a`를 정수로 올립니다. 값의 범위를 확장하는 변환이라도 연산 전후의 순서가 중요합니다. 자연수에서 먼저 `2 - 5`를 계산하고 정수로 올리면 `0`이고, 먼저 정수로 변환한 뒤 빼면 `-3`입니다. 코드를 바꿀 때는 `#check`와 보조 정리로 어떤 연산을 보존하는지 확인하세요.

## 실수 예제를 일반화하기

`[CommSemiring R]`은 가환 반환(commutative semiring)의 연산과 법칙을 사용할 수 있게 합니다. 아래 식에는 뺄셈이나 나눗셈이 없으므로 실수나 환 전체를 가정할 필요가 없습니다. 자연수에서도 같은 정리를 적용할 수 있습니다.

```lean title="general-algebra.lean"
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Ring

theorem squareExpansion {R : Type} [CommSemiring R] (x y : R) :
    (x + y) ^ 2 = x ^ 2 + 2 * x * y + y ^ 2 := by
  ring

example (x y : Nat) :
    (x + y) ^ 2 = x ^ 2 + 2 * x * y + y ^ 2 :=
  squareExpansion x y

example (x y : ℝ) :
    (x - y) ^ 2 = x ^ 2 - 2 * x * y + y ^ 2 := by
  ring
```

첫 정리의 `R`은 구현할 때 정합니다. `squareExpansion x y`에 자연수 인자를 주면 Lean이 `R := Nat`과 그 가환 반환 인스턴스를 추론합니다. 두 번째 항등식의 실수 뺄셈은 덧셈 역원을 이용하므로, 이를 자연수에 같은 식으로 옮기면 뜻이 달라질 수 있습니다.

## 직접 해보기

`x = 1`, `y = 2`를 써서 자연수에서 `(x-y)^2 = x^2-2*x*y+y^2`가 성립하는지 계산하세요. 어느 위치에서 자연수 뺄셈이 0이 되는지 추적해 보세요.

<details>
<summary>해설</summary>

좌변의 `1 - 2`는 `0`입니다. 우변은 `(1 - 4) + 4`로 계산되어 `4`입니다. 두 식은 자연수에서 같지 않습니다.

</details>

[Mathematics in Lean · Basics](https://leanprover-community.github.io/mathematics_in_lean/C02_Basics.html) · [Lean의 형 변환](https://lean-lang.org/doc/reference/4.37.1/Coercions/)
