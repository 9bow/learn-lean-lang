---
title: 인덱스가 있는 귀납 타입
description: 길이를 타입에 담은 벡터와 잘못된 식을 만들 수 없는 작은 언어를 구현합니다.
sidebar:
  order: 7
---

## 매개변수와 인덱스의 차이

`List α`의 `α`는 모든 생성자에서 같은 **매개변수**입니다. 반면 아래 `Vec α n`의 길이 `n`은 생성자마다 달라집니다. `nil`은 `0`을, `cons`는 꼬리보다 하나 큰 길이를 만듭니다. 이렇게 생성자가 정하는 타입 인자를 **인덱스**라고 하며, 선언에서는 콜론 오른쪽에 적습니다.

```lean title="indexed-vector.lean"
inductive Vec (α : Type) : Nat → Type where
  | nil : Vec α 0
  | cons {n : Nat} (head : α) (tail : Vec α n) : Vec α (n + 1)

namespace Vec

def head {α : Type} {n : Nat} : Vec α (n + 1) → α
  | .cons x _ => x

def toList {α : Type} {n : Nat} : Vec α n → List α
  | .nil => []
  | .cons x xs => x :: toList xs

def zipWith {α β γ : Type} {n : Nat} (f : α → β → γ) :
    Vec α n → Vec β n → Vec γ n
  | .nil, .nil => .nil
  | .cons x xs, .cons y ys => .cons (f x y) (zipWith f xs ys)

/-- info: [11, 22] -/
#guard_msgs in
#eval (zipWith (· + ·) (.cons 1 (.cons 2 .nil)) (.cons 10 (.cons 20 .nil))).toList

theorem length_toList {α : Type} {n : Nat} (xs : Vec α n) :
    xs.toList.length = n := by
  induction xs with
  | nil => rfl
  | cons x xs ih => simp [toList, ih]

end Vec
```

`head`에는 빈 벡터 분기가 없습니다. 입력 타입이 `Vec α (n + 1)`이라 `nil : Vec α 0`이 올 수 없음을 Lean이 패턴 검사에서 알아냅니다. `zipWith`도 두 길이가 같다는 사실이 타입에 있으므로 길이가 어긋난 경우를 처리하지 않습니다. 리스트로 같은 함수를 쓴다면 `Option`을 돌려주거나 남는 원소를 버리는 규칙을 정해야 합니다.

표준 라이브러리의 `Vector α n`은 배열과 크기 증명을 묶은 구조체입니다. 실제 프로그램에서 고정 길이 배열이 필요하면 이 타입을 우선 고려하세요. 위의 정의는 인덱스의 동작을 배우기 위한 것입니다.

## 타입이 맞는 식만 표현하기

인덱스는 작은 언어를 모델링할 때 특히 유용합니다. 아래 `Expr t`는 계산 결과의 종류 `t`를 인덱스로 가집니다. “참에 3을 더하기” 같은 식은 생성자를 조합할 방법이 없으므로 만들 수 없습니다. 따라서 평가기 `eval`에는 실행 중 타입 오류를 처리하는 분기가 없습니다.

```lean title="typed-expression.lean"
namespace TypedExpr

inductive Ty where
  | nat | bool

abbrev Ty.denote : Ty → Type
  | .nat => Nat
  | .bool => Bool

inductive Expr : Ty → Type where
  | num (n : Nat) : Expr .nat
  | add (a b : Expr .nat) : Expr .nat
  | le (a b : Expr .nat) : Expr .bool
  | cond {t : Ty} (c : Expr .bool) (yes no : Expr t) : Expr t

def eval {t : Ty} : Expr t → t.denote
  | .num n => n
  | .add a b => eval a + eval b
  | .le a b => decide (eval a ≤ eval b)
  | .cond c yes no => if eval c then eval yes else eval no

/-- info: 7 -/
#guard_msgs in
#eval eval (.cond (.le (.num 2) (.num 3)) (.add (.num 3) (.num 4)) (.num 0))

def swapAdd : {t : Ty} → Expr t → Expr t
  | _, .num n => .num n
  | _, .add a b => .add (swapAdd b) (swapAdd a)
  | _, .le a b => .le (swapAdd a) (swapAdd b)
  | _, .cond c yes no => .cond (swapAdd c) (swapAdd yes) (swapAdd no)

theorem swapAdd_correct {t : Ty} (e : Expr t) : eval (swapAdd e) = eval e := by
  induction e with
  | num n => rfl
  | add a b iha ihb =>
    simp only [swapAdd, eval, iha, ihb]
    exact Nat.add_comm _ _
  | le a b iha ihb => simp only [swapAdd, eval, iha, ihb]
  | cond c yes no ihc ihy ihn => simp only [swapAdd, eval, ihc, ihy, ihn]

end TypedExpr
```

`Ty.denote`는 언어의 타입을 Lean의 타입으로 옮기는 함수입니다. `eval`의 반환 타입 `t.denote`가 입력에 따라 달라지는 점이 의존 타입의 핵심입니다. `swapAdd_correct`는 식을 변형해도 평가 결과가 유지됨을 보입니다. 컴파일러의 최적화 단계를 검증할 때도 같은 구조를 씁니다. 식에 대한 귀납에서 각 하위 식의 결과가 보존된다고 가정하고, 바뀐 생성자에서만 추가 근거(여기서는 덧셈의 교환법칙)를 제시합니다.

## 인덱스가 번거로워지는 지점

`Vec α (n + m)`과 `Vec α (m + n)`은 수학적으로 길이가 같지만 Lean에서 서로 다른 타입입니다. 두 길이의 등식을 증명해 값을 옮길 수는 있지만, 이후 증명마다 그 변환이 따라다닙니다. 다음 기준으로 표현을 고르세요.

| 상황 | 권하는 표현 |
| --- | --- |
| 생성자의 조합 규칙 자체가 핵심인 경우. 식, 증명 규칙, 상태 전이 | 인덱스가 있는 귀납 타입 |
| 길이 계산이 자주 나오는 데이터 | 부분 타입 `{xs : List α // xs.length = n}` 또는 표준 `Vector` |
| 조건이 한두 함수에서만 필요한 경우 | 평범한 리스트와 별도 정리 |

## 직접 해보기

`Expr`에 부정 `not : Expr .bool → Expr .bool`을 추가한다면 어떤 정의와 증명을 고쳐야 하나요?

<details>
<summary>해설</summary>

`eval`에 `| .not a => !(eval a)`, `swapAdd`에 재귀 분기, 귀납 증명에 `| not a ih => simp only [swapAdd, eval, ih]`를 추가합니다. 하나라도 빠뜨리면 Lean이 누락된 분기를 오류로 알려 줍니다. 새 기능을 넣을 때 고칠 곳을 타입 검사기가 찾아 주는 셈입니다.

</details>

[Functional Programming in Lean · Programming with Dependent Types](https://lean-lang.org/functional_programming_in_lean/Programming-with-Dependent-Types/) · [Theorem Proving in Lean 4 · Inductive Types](https://lean-lang.org/theorem_proving_in_lean4/Inductive-Types/)
