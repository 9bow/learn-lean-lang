---
title: do 표기법, 모나드와 가변 변수
description: Option·상태·오류를 do로 조합하고, 반복문과 let mut의 의미를 확인합니다.
sidebar:
  order: 6
---

## do는 IO 전용이 아니다

`do` 블록은 “앞 계산의 결과를 받아 다음 계산으로 넘긴다”는 패턴을 순서대로 적는 표기입니다. 이 패턴을 제공하는 타입 클래스가 **모나드**(`Monad`)입니다. 필요한 연산은 값을 그대로 감싸는 `pure`와 결과를 다음 함수에 넘기는 `bind`(`>>=`)입니다. `let x ← action`은 `bind`로 바뀝니다. 앞 계산이 실패했을 때 다음을 실행할지, 상태를 어떻게 전달할지는 모나드마다 다릅니다.

| 모나드 | `let x ← action`이 하는 일 | 쓰임 |
| --- | --- | --- |
| `Option` | `none`이면 전체가 `none` | 값이 없을 수 있는 조회 |
| `Except ε` | 오류면 그 오류로 즉시 종료 | 실패 이유를 남기는 검사 |
| `StateM σ` | 바뀐 상태를 다음 계산에 전달 | 카운터, 시뮬레이션 |
| `IO` | 외부 효과를 실행하고 결과를 받음 | 파일, 입출력, 시간 |

```lean title="option-do.lean"
def lookupPort (table : List (String × Nat)) (name : String) : Option Nat := do
  let port ← table.lookup name
  guard (1024 ≤ port)
  return port

def table : List (String × Nat) := [("web", 8080), ("ssh", 22)]

/-- info: [some 8080, none, none] -/
#guard_msgs in
#eval ["web", "ssh", "dns"].map (lookupPort table)

example (name : String) (h : table.lookup name = none) :
    lookupPort table name = none := by
  simp [lookupPort, h]
```

`guard`는 조건이 거짓이면 `none`을 돌려줍니다. `"ssh"`는 표에 있지만 1024 미만이라 실패하고, `"dns"`는 표에 없어서 실패합니다. 둘 다 같은 `none`이 되므로 호출자가 이유를 구분해야 한다면 `Except`를 선택합니다. 마지막 예제처럼 `do`로 쓴 순수 함수에도 정리를 증명할 수 있습니다.

## 반복문과 let mut

`do` 안에서는 `let mut`, `for`, 이른 `return`을 쓸 수 있습니다. 가변 변수는 함수 밖으로 새지 않습니다. Lean은 이 문법을 상태를 넘기는 순수한 계산으로 번역하므로 `longestRun`의 타입은 평범한 `List Nat → Nat`입니다. `Id`는 아무 효과도 추가하지 않는 모나드이며, `Id.run do`는 순수 함수 안에서 이 표기를 쓰기 위한 관용구입니다.

```lean title="mutable-loop.lean"
def longestRun (xs : List Nat) : Nat := Id.run do
  let mut best := 0
  let mut current := 0
  let mut previous : Option Nat := none
  for x in xs do
    if previous == some x then
      current := current + 1
    else
      current := 1
    previous := some x
    best := max best current
  return best

/-- info: [0, 3] -/
#guard_msgs in
#eval [longestRun [], longestRun [4, 4, 7, 7, 7, 4]]

def firstOver (limit : Nat) (xs : Array Nat) : Option Nat := Id.run do
  for x in xs do
    if x > limit then
      return some x
  return none

/-- info: (some 12, none) -/
#guard_msgs in
#eval (firstOver 10 #[3, 12, 40], firstOver 50 #[3, 12, 40])
```

`for`는 유한한 리스트, 배열, 범위 `[0:n]`을 순회하므로 종료 증명이 따로 필요하지 않습니다. 배열의 갱신은 다른 곳에서 같은 배열을 참조하지 않을 때 제자리에서 이루어집니다. 갱신 전 배열을 다른 변수에 보관하면 복사가 생길 수 있으므로, 성능이 중요한 반복문에서는 하나의 `let mut` 변수로 이어서 사용하세요. 반복문의 정확성을 증명하는 방법은 [명령형 프로그램 검증](../../05-verification/imperative/)에서 다룹니다.

## 상태와 오류를 함께 쓰기

모나드 변환기는 기존 모나드에 효과를 하나 더합니다. `StateT Nat (Except Failure)`는 실패할 수 있는 계산에 자연수 상태를 얹은 타입입니다. 실행하려면 `.run`으로 초기 상태를 줍니다.

```lean title="state-and-errors.lean"
namespace Account

inductive Failure where
  | insufficient (balance requested : Nat)
  deriving Repr

abbrev Bank := StateT Nat (Except Failure)

def withdraw (amount : Nat) : Bank Unit := do
  let balance ← get
  if balance < amount then
    throw (.insufficient balance amount)
  set (balance - amount)

def twoPayments : Bank Nat := do
  withdraw 30
  withdraw 50
  get

/-- info: Except.ok (20, 20) -/
#guard_msgs in
#eval twoPayments.run 100

/-- info: Except.error (Account.Failure.insufficient 40 50) -/
#guard_msgs in
#eval twoPayments.run 70

theorem withdraw_ok (balance amount : Nat) (h : amount ≤ balance) :
    (withdraw amount).run balance = .ok ((), balance - amount) := by
  have enough : ¬ balance < amount := Nat.not_lt.mpr h
  simp [withdraw, enough]
  rfl

end Account
```

변환기를 쌓는 순서가 의미를 정합니다. 이 순서에서는 오류가 나면 상태도 함께 사라지고 `Except.error`만 남습니다. 결과의 타입 `Nat → Except Failure (α × Nat)`을 펼쳐 보면 확인할 수 있습니다. 순서를 바꾼 `ExceptT Failure (StateM Nat)`은 오류가 나도 그 시점의 상태를 돌려줍니다. 실패한 거래의 잔액이 필요한지 먼저 정한 뒤 순서를 고르세요.

`withdraw_ok`는 잔액이 충분한 모든 경우를 다룹니다. 두 `#guard_msgs`가 확인한 100과 70은 그중 일부 입력입니다.

## 직접 해보기

`twoPayments`를 잔액 100에서 실행하면 `(20, 20)`이 나옵니다. 두 값이 각각 무엇인지 설명하고, 마지막 줄의 `get`을 `return ()`으로 바꾸면 결과가 어떻게 달라질지 예상해 보세요. 타입도 함께 바꿔야 합니다.

<details>
<summary>해설</summary>

첫 값은 계산의 반환값이고 둘째 값은 최종 상태입니다. 마지막의 `get`이 상태를 반환값으로 읽었기 때문에 같은 값이 됩니다. `Bank Unit`으로 바꾸고 `return ()`을 쓰면 `Except.ok ((), 20)`에 해당하는 결과를 얻습니다.

</details>

[Functional Programming in Lean · Monads](https://lean-lang.org/functional_programming_in_lean/Monads/) · [Monad Transformers](https://lean-lang.org/functional_programming_in_lean/Monad-Transformers/) · [언어 참조 · do 표기법](https://lean-lang.org/doc/reference/4.37.1/Functors___-Monads-and--do--Notation/)
