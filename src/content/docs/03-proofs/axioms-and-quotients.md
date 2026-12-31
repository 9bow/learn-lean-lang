---
title: 공리, 몫 타입, 계산 가능성
description: propext·Quot.sound·Classical.choice가 하는 일과 noncomputable의 의미를 익힙니다.
sidebar:
  order: 9
---

## 표준 공리 세 개

Lean의 핵심 논리는 공리 없이도 많은 정리를 증명합니다. 일반적인 수학을 위해 표준 라이브러리는 세 공리를 추가합니다.

| 공리 | 내용 | 자주 나타나는 경우 |
| --- | --- | --- |
| `propext` | 서로 동치인 두 명제는 같다 | `simp`로 동치를 등식처럼 다시 쓸 때 |
| `Quot.sound` | 관계로 연결된 두 값은 몫 타입에서 같다 | 몫 타입, 함수 외연성 `funext` |
| `Classical.choice` | 비어 있지 않은 타입에서 원소를 하나 고른다 | 배중률, `by_cases`, 실수와 해석학 |

`funext`는 별도의 공리가 아니라 `Quot.sound`에서 유도되는 정리입니다. 배중률 `P ∨ ¬P`는 `Classical.choice`와 다른 공리들로 증명됩니다. `#print axioms`에 이 이름들이 나왔다고 해서 오류가 있는 것은 아닙니다.

## 다른 표현을 같은 값으로 묶기

분수 `1/2`와 `2/4`는 표현이 다르지만 같은 수입니다. **몫 타입**은 동치 관계를 정하고 관계로 연결된 값을 실제로 같은 값으로 만듭니다. 아래에서는 2로 나눈 나머지가 같은 자연수를 묶습니다.

```lean title="quotient-parity.lean"
def sameParity : Setoid Nat where
  r a b := a % 2 = b % 2
  iseqv := {
    refl := fun _ => rfl
    symm := fun h => h.symm
    trans := fun h₁ h₂ => h₁.trans h₂
  }

def Parity : Type := Quotient sameParity

def Parity.of (n : Nat) : Parity := Quotient.mk sameParity n

theorem three_eq_five : Parity.of 3 = Parity.of 5 :=
  Quotient.sound (s := sameParity) rfl

def Parity.isEven : Parity → Bool :=
  Quotient.lift (fun n => n % 2 == 0) (by
    intro a b h
    have same : a % 2 = b % 2 := h
    simp [same])

/-- info: (false, true) -/
#guard_msgs in
#eval ((Parity.of 3).isEven, (Parity.of 8).isEven)

/-- info: 'three_eq_five' depends on axioms: [Quot.sound] -/
#guard_msgs in
#print axioms three_eq_five
```

`Setoid`는 관계 `r`과, 그 관계가 반사·대칭·추이 관계라는 증명을 묶습니다. 몫 타입에서 함수를 만들 때는 `Quotient.lift`에 **대표를 바꾸어도 결과가 같다**는 증명을 넘겨야 합니다. 수학에서 말하는 “잘 정의됨(well-defined)”입니다. 예를 들어 `n ↦ n / 2`는 3과 5에서 값이 다르므로 이 증명을 만들 수 없고, 따라서 `Parity`의 함수가 될 수 없습니다.

mathlib의 정수 모듈러 연산, 몫군, 실수의 구성도 이 원리를 사용합니다. 중복은 허용하고 순서만 무시하는 `Multiset`은 리스트를 재배열 관계로 묶은 몫 타입입니다.

## 존재한다는 증명과 계산하는 방법

`∃ n, p n`의 증명에서 증인을 꺼내 `Nat`으로 돌려주는 일반적인 함수는 작성할 수 없습니다. `Prop`의 증명은 실행할 때 지워지기 때문입니다. `Classical.choose`는 선택 공리로 증인의 존재만 빌려 오며, 실행 코드가 없으므로 정의에 `noncomputable`을 붙입니다.

```lean title="choice-and-computation.lean"
theorem propositionsEqual (P Q : Prop) (h : P ↔ Q) : P = Q := propext h

noncomputable def witness (p : Nat → Prop) (h : ∃ n, p n) : Nat :=
  Classical.choose h

theorem witness_spec (p : Nat → Prop) (h : ∃ n, p n) : p (witness p h) :=
  Classical.choose_spec h

def firstBelow (p : Nat → Bool) : Nat → Option Nat
  | 0 => none
  | n + 1 => (firstBelow p n).or (if p n then some n else none)

/-- info: some 12 -/
#guard_msgs in
#eval firstBelow (fun n => n > 10 && n % 4 == 0) 100

/-- info: 'witness_spec' depends on axioms: [Classical.choice] -/
#guard_msgs in
#print axioms witness_spec
```

`witness`는 정리에서 쓸 수 있고 `witness_spec`으로 성질도 얻지만 `#eval`로 값을 볼 수는 없습니다. 실제로 값이 필요하면 `firstBelow`처럼 찾는 절차를 작성합니다. 이 함수는 검색 범위를 인자로 받으므로 반드시 끝나고, 없으면 `none`을 돌려줍니다.

`noncomputable`은 증명이 약하다는 표시가 아닙니다. 커널은 두 정의를 똑같이 검사합니다. 실행할 수 있는 코드가 없다는 뜻일 뿐입니다. 실수를 다루는 [등가속도 모델](../../05-verification/science/)이 `noncomputable def`를 사용하는 이유도 같습니다.

## 직접 해보기

`Parity`에서 `n ↦ (n + 1) % 2`를 `Nat` 값으로 돌려주는 함수를 정의할 수 있을까요? 필요한 증명을 말로 먼저 적어 보세요.

<details>
<summary>해설</summary>

가능합니다. `a % 2 = b % 2`이면 `(a + 1) % 2 = (b + 1) % 2`라는 증명이 필요하고, 이 명제는 `omega`로 닫을 수 있습니다. `Quotient.lift (fun n => (n + 1) % 2)`에 그 증명을 넘깁니다.

</details>

[Theorem Proving in Lean 4 · Axioms and Computation](https://lean-lang.org/theorem_proving_in_lean4/Axioms-and-Computation/) · [언어 참조 · Axioms](https://lean-lang.org/doc/reference/4.37.1/Axioms/)
