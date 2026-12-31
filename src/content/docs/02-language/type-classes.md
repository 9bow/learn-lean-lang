---
title: 타입 클래스와 인스턴스 만들기
description: 연산자와 출력을 새 타입에 연결하고, 법칙을 담은 클래스와 형 변환을 정의합니다.
sidebar:
  order: 5
---

## 이름은 같고 구현은 타입마다 다른 함수

`2 + 3`과 `"a" ++ "b"`처럼 같은 기호가 타입마다 다른 일을 하려면, 어떤 구현을 쓸지 정하는 규칙이 필요합니다. Lean에서는 **타입 클래스**가 그 역할을 합니다. 클래스는 필드를 가진 구조체이고, **인스턴스**는 특정 타입에 대해 그 필드를 채운 값입니다. `[Add α]`처럼 대괄호로 적은 인자는 호출하는 쪽이 쓰지 않아도 Lean이 등록된 인스턴스에서 찾아 넣습니다.

```lean title="type-class-instances.lean"
namespace Vec

structure Vec2 where
  x : Int
  y : Int
  deriving Repr, BEq, DecidableEq

instance : Add Vec2 where
  add a b := ⟨a.x + b.x, a.y + b.y⟩

instance : HMul Int Vec2 Vec2 where
  hMul k v := ⟨k * v.x, k * v.y⟩

instance : ToString Vec2 where
  toString v := s!"({v.x}, {v.y})"

/-- info: "(7, 8)" -/
#guard_msgs in
#eval toString ((2 : Int) * (⟨3, 4⟩ : Vec2) + ⟨1, 0⟩)

theorem add_comm (a b : Vec2) : a + b = b + a := by
  cases a
  cases b
  simp only [HAdd.hAdd, Add.add, Vec2.mk.injEq]
  exact ⟨Int.add_comm _ _, Int.add_comm _ _⟩

example : (⟨1, 2⟩ : Vec2) ≠ ⟨2, 1⟩ := by decide

end Vec
```

| 선언 | 연결되는 기능 |
| --- | --- |
| `Add Vec2` | 두 인자의 타입이 같은 `a + b` |
| `HMul Int Vec2 Vec2` | 왼쪽은 정수, 오른쪽은 벡터인 `k * v`. `H`는 서로 다른(heterogeneous) 타입을 뜻합니다. |
| `ToString Vec2` | `toString v`와 문자열 보간 `s!"{v}"` |
| `deriving Repr` | `#eval`이 보여 줄 표현 |
| `deriving BEq` | `Bool`을 돌려주는 비교 `a == b` |
| `deriving DecidableEq` | 명제 `a = b`의 결정 절차. `if a = b then …`와 `by decide`에 쓰입니다. |

`==`와 `=`는 다릅니다. `a == b`는 계산 결과인 `Bool`이고, `a = b`는 증명할 수 있는 `Prop`입니다. 직접 만든 `BEq`는 진짜 등식과 다르게 구현할 수도 있습니다. 등식에 관한 정리를 쓰려면 `DecidableEq`를 유도하거나 `LawfulBEq`로 두 관계가 일치함을 보입니다.

## 법칙을 필드로 요구하기

다른 언어의 인터페이스는 보통 함수의 이름과 타입까지만 강제합니다. Lean의 클래스에는 명제도 필드로 넣을 수 있으므로 **법칙의 증명**까지 요구할 수 있습니다. 아래 `LawfulCombine`은 `extends`로 연산을 물려받고, 중립 원소와 결합법칙의 증명을 추가로 받습니다.

```lean title="lawful-class.lean"
namespace Score

class Combine (α : Type) where
  neutral : α
  combine : α → α → α

class LawfulCombine (α : Type) extends Combine α where
  combine_neutral : ∀ a, combine a neutral = a
  combine_assoc : ∀ a b c, combine (combine a b) c = combine a (combine b c)

export Combine (neutral combine)

def combineAll {α : Type} [Combine α] : List α → α
  | [] => neutral
  | x :: xs => combine x (combineAll xs)

instance : LawfulCombine Nat where
  neutral := 0
  combine := Nat.max
  combine_neutral := Nat.max_zero
  combine_assoc := Nat.max_assoc

instance {α β : Type} [Combine α] [Combine β] : Combine (α × β) where
  neutral := (neutral, neutral)
  combine p q := (combine p.1 q.1, combine p.2 q.2)

/-- info: (7, 9) -/
#guard_msgs in
#eval combineAll [((3 : Nat), (9 : Nat)), (7, 2), (5, 5)]

theorem combine_neutral_twice {α : Type} [LawfulCombine α] (a : α) :
    combine (combine a neutral) neutral = a := by
  rw [LawfulCombine.combine_neutral, LawfulCombine.combine_neutral]

end Score
```

곱 타입의 인스턴스는 `α`와 `β`의 인스턴스를 조건으로 받습니다. `combineAll`을 `Nat × Nat` 리스트에 적용하면 Lean이 `Nat` 인스턴스를 두 번 찾아 쌍의 인스턴스를 조립합니다. 이 탐색 과정을 **인스턴스 합성**이라고 합니다. `combine_neutral_twice`는 구체적인 타입을 모르는 상태에서 법칙만으로 증명한 정리이므로, 법칙을 갖춘 모든 타입에 적용됩니다. mathlib의 `Group`이나 `CommSemiring`도 같은 방식으로 만들어졌습니다.

## 자동 형 변환

`Coe α β` 인스턴스를 등록하면 `β`가 필요한 자리에 `α`의 값을 쓸 수 있습니다. 부분 타입처럼 조건이 붙은 값을 원래 타입의 연산에 넘길 때 유용합니다.

```lean title="coercions.lean"
structure Percent where
  value : Nat
  bounded : value ≤ 100

instance : Coe Percent Nat where
  coe p := p.value

def half : Percent := ⟨50, by decide⟩

/-- info: 51 -/
#guard_msgs in
#eval (half : Nat) + 1

example (p : Percent) : (p : Nat) ≤ 100 := p.bounded
```

변환은 정보를 잃지 않는 방향으로만 등록하는 편이 안전합니다. 조건을 검사해야 하는 반대 방향은 [실패할 수 있는 계산](../decisions/)으로 다루세요.

## 인스턴스를 찾지 못할 때

- `failed to synthesize`가 나오면 메시지에 적힌 클래스와 타입을 먼저 읽습니다. 타입이 `?m.12`처럼 정해지지 않았다면 인스턴스가 없는 것이 아니라 타입 표기가 부족한 경우가 많습니다.
- `#synth Add Nat`은 어떤 인스턴스가 선택되는지 보여 줍니다.
- `#eval`에서 표시할 방법이 없다고 하면 `deriving Repr`나 `ToString`을 추가합니다.
- 한 타입에 뜻이 다른 두 인스턴스를 두지 않습니다. 최댓값과 합처럼 결합 방법이 둘이라면 구조체로 감싼 별도 타입을 만듭니다.

## 직접 해보기

`Vec2`에 부호를 바꾸는 `-v`를 추가하세요. 필요한 클래스는 `Neg`입니다.

<details>
<summary>해설</summary>

`instance : Neg Vec2 where neg v := ⟨-v.x, -v.y⟩`로 정의합니다. 그다음 `a + -a = ⟨0, 0⟩`을 명제로 적어 보면, 정수 덧셈의 역원 정리를 필드마다 적용하면 된다는 것을 확인할 수 있습니다.

</details>

[Theorem Proving in Lean 4 · Type Classes](https://lean-lang.org/theorem_proving_in_lean4/Type-Classes/) · [Functional Programming in Lean · Overloading and Type Classes](https://lean-lang.org/functional_programming_in_lean/Overloading-and-Type-Classes/)
