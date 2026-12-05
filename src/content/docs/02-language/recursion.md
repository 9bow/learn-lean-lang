---
title: 귀납 타입과 재귀 함수
description: inductive, 생성자, 구조적 재귀, 종료성의 관계를 설명합니다.
sidebar:
  order: 3
---

## 생성자로 데이터 정의하기

`inductive`는 값을 만드는 방법을 나열합니다. 아래 트리의 잎은 값 하나를 가지며, 분기는 두 개의 하위 트리를 가집니다. 트리를 축소해 재귀 호출하는 함수는 패턴 매칭으로 정의할 수 있습니다.

```lean title="tree-recursion.lean"
inductive SampleTree where
  | leaf (value : Nat)
  | branch (left right : SampleTree)
  deriving Repr

def leafCount : SampleTree → Nat
  | .leaf _ => 1
  | .branch left right => leafCount left + leafCount right

def exampleTree : SampleTree :=
  .branch (.leaf 4) (.branch (.leaf 1) (.leaf 9))

/-- info: 3 -/
#guard_msgs in
#eval leafCount exampleTree
```

`.leaf`와 `.branch`는 예상 타입으로부터 생성자의 전체 이름을 찾는 표기입니다. `leafCount`의 재귀 인자 `left`와 `right`는 원래 인자의 직접 하위 구조입니다. 구조적 재귀의 종료성이 인정되는 이유입니다.

## 구조로 줄지 않을 때

종료할 수 없는 재귀를 일반 정의로 허용하면, 임의의 명제를 돌려주는 무한 재귀를 증명 항처럼 사용할 수 있게 됩니다. Lean은 논리에서 계산하는 일반 재귀 정의가 종료함을 확인합니다. 구조적으로 작아지지 않으면 `termination_by`로 측도를 주고 `decreasing_by`로 감소를 증명할 수 있습니다.

```lean title="termination.lean"

def skipDown (n : Nat) : Nat :=
  if n < 2 then
    0
  else
    skipDown (n - 2) + 1
termination_by n
decreasing_by omega

#eval skipDown 11
```

이 함수의 재귀 호출은 `n ≥ 2`인 분기에서 이루어집니다. `omega`가 자연수 선형 산술로 `n - 2 < n`을 처리합니다. `partial def`는 실행용 재귀를 작성하는 별도 수단이며, 그 정의 방정식이 일반적인 종료 재귀처럼 논리적 환원에 사용되지는 않습니다.

## 직접 해보기

`SampleTree`의 모든 잎 값의 합을 구하는 함수를 작성하고 `exampleTree`의 결과를 계산하세요.

<details>
<summary>해설</summary>

잎 분기에서는 `value`를 돌려줍니다. 분기에서는 두 하위 트리에서 얻은 합을 더합니다. 예제 트리에서는 `4 + (1 + 9) = 14`를 얻습니다.

</details>

[Inductive Types](https://lean-lang.org/theorem_proving_in_lean4/Inductive-Types/) · [Induction and Recursion](https://lean-lang.org/theorem_proving_in_lean4/Induction-and-Recursion/)
