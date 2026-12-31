---
title: 선언, 함수, 컬렉션
description: def, let, fun, 구조체, 패턴 매칭, IO를 실습합니다.
sidebar:
  order: 1
---

## 값과 함수

`def 이름 (인자 : 타입) : 결과타입 := 본문`의 형태로 공개 정의를 만듭니다. `let`은 본문 안에서 이름을 잠시 붙입니다. 함수 적용은 `f x y`로 적고 `fun x => …`는 익명 함수입니다. 함수 타입 `A → B → C`는 `A → (B → C)`로 결합합니다. 두 인자 함수의 첫 인자만 제공하면 나머지 인자를 받는 함수가 됩니다.

```lean title="functions.lean"
def shift (offset value : Int) : Int :=
  let result := value + offset
  result

def addThree : Int → Int := shift 3

#check addThree
#eval addThree (-7)
#eval ([2, 5, 8] : List Nat).map (fun n => n * 2)
```

자연수 `Nat`과 정수 `Int`는 구분합니다. 예를 들어 자연수에서 `2 - 5`는 `0`이며, 정수에서 같은 식은 `-3`입니다. 수 리터럴은 주변의 기대 타입을 따르므로, 모델의 수 범위를 바꿀 때는 타입 표기를 확인합니다.

## 합 타입, 구조체와 패턴 매칭

`Option α`에는 `none`과 `some (x : α)`가 있습니다. `match`는 생성자에 따라 분기하고 각각의 필드를 꺼냅니다. `structure`는 함께 쓰이는 필드에 이름을 붙여 투영 함수도 생성합니다.

```lean title="records-and-match.lean"
structure Reading where
  channel : String
  value : Int
  deriving Repr

def latestValue (readings : List Reading) : Option Int :=
  match readings with
  | [] => none
  | sample :: _ => some sample.value

#eval latestValue [{ channel := "temperature", value := 21 }]
#eval latestValue []
```

`::`는 리스트의 머리와 꼬리를 합치는 생성자이고, 패턴의 `_`는 해당 값을 쓰지 않음을 나타냅니다. `deriving Repr`는 디버깅에 쓸 표시 표현을 자동으로 만듭니다. 지역의 이름이나 선언을 모을 때 `namespace`를 사용하고, `section`과 `variable`로 반복되는 인자를 도입할 수 있습니다.

## 효과가 있는 계산

`IO Unit`은 실행할 수 있는 효과의 타입입니다. `do`에서 효과를 순서대로 조합하고, `let x ← action`으로 효과가 돌려준 값을 사용합니다. 순수한 계산과 효과의 경계가 분리되어 있으면 계산 부분에 대한 정리를 쓰기 쉽습니다. `do`로 오류와 상태, 반복문을 다루는 방법은 [모나드와 가변 변수](../monads/)에서 이어집니다.

```lean title="io-action.lean"
def calibrationLabel (n : Nat) : String :=
  s!"calibration #{n}"

def showCalibration : IO Unit := do
  let label := calibrationLabel 4
  IO.println label

#eval showCalibration
```

## 직접 해보기

빈 리스트면 `0`, 원소가 있으면 첫 정수를 반환하는 `firstOrZero (xs : List Int) : Int`를 작성하세요.

<details>
<summary>해설</summary>

`match xs with`의 첫 분기를 `| [] => 0`으로, 두 번째 분기를 `| x :: _ => x`로 작성합니다. 두 분기의 결과 타입은 모두 `Int`입니다.

</details>

[Functional Programming in Lean](https://lean-lang.org/functional_programming_in_lean/)
