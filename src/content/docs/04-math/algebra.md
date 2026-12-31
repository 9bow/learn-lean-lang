---
title: 군과 준동형
description: 군의 공리에서 소거 법칙을 증명하고 새 타입에 군 구조를 부여합니다.
sidebar:
  order: 7
---

## 구조를 타입 클래스로 표현하기

수학에서 “군 `G`”라고 하면 집합, 연산, 공리를 함께 가리킵니다. mathlib에서는 `G : Type`과 인스턴스 인자 `[Group G]`로 나누어 적습니다. `Group G`에는 곱셈, 항등원 `1`, 역원 `a⁻¹`과 이들이 만족하는 법칙의 증명이 들어 있습니다. [타입 클래스](../../02-language/type-classes/)에서 직접 만든 `LawfulCombine`과 같은 원리입니다.

```lean title="algebraic-structures.lean"
import Mathlib.Algebra.Group.MinimalAxioms
import Mathlib.Algebra.Group.Hom.Defs

theorem cancelLeft {G : Type} [Group G] (a b c : G) (h : a * b = a * c) : b = c := by
  calc
    b = a⁻¹ * (a * b) := by rw [← mul_assoc, inv_mul_cancel, one_mul]
    _ = a⁻¹ * (a * c) := by rw [h]
    _ = c := by rw [← mul_assoc, inv_mul_cancel, one_mul]

inductive Flip where
  | keep | swap
  deriving DecidableEq, Repr

namespace Flip

instance : One Flip := ⟨.keep⟩
instance : Inv Flip := ⟨fun a => a⟩
instance : Mul Flip where
  mul
    | .keep, b => b
    | .swap, .keep => .swap
    | .swap, .swap => .keep

instance : Group Flip :=
  Group.ofLeftAxioms
    (by intro a b c; cases a <;> cases b <;> cases c <;> rfl)
    (by intro a; cases a <;> rfl)
    (by intro a; cases a <;> rfl)

example (a b : Flip) (h : swap * a = swap * b) : a = b := cancelLeft swap a b h

end Flip

example {G H : Type} [Group G] [Group H] (f : G →* H) (a : G) : f (a * a⁻¹) = 1 := by
  rw [mul_inv_cancel, map_one]
```

`cancelLeft`는 임의의 군에서 성립합니다. 교환법칙은 가정하지 않았습니다. `calc`의 각 줄은 왼쪽에서 `a⁻¹`을 곱하는 종이 증명과 같습니다. 곱셈의 순서를 바꾸면 Lean이 바로 거부하므로, 어떤 법칙을 언제 썼는지가 증명에 남습니다.

## 새 타입을 군으로 만들기

`Flip`은 “그대로 두기”와 “맞바꾸기” 두 동작으로 이루어진 타입입니다. 두 번 맞바꾸면 제자리로 돌아옵니다. `Group.ofLeftAxioms`는 결합법칙, 왼쪽 항등원, 왼쪽 역원의 세 증명만 받아 나머지 법칙을 유도합니다. 원소가 두 개뿐이므로 모든 경우를 나누어 `rfl`로 확인했습니다.

인스턴스를 등록하는 순간 군에 대해 증명된 모든 정리를 `Flip`에 쓸 수 있습니다. 마지막 `example`은 일반적인 `cancelLeft`를 그대로 적용한 것입니다. 이것이 정리를 구체적인 타입 대신 구조에 대해 증명하는 이유입니다.

| 구조 | 추가되는 것 | 예 |
| --- | --- | --- |
| `Monoid` | 결합법칙과 항등원 | 자연수의 곱셈 |
| `Group` | 역원 | 순열 |
| `CommGroup` | 교환법칙 | 0이 아닌 실수의 곱셈 |
| `Ring`, `CommRing` | 덧셈의 군과 곱셈의 모노이드, 분배법칙 | 정수, 다항식 |
| `Field` | 0이 아닌 원소의 곱셈 역원 | 유리수, 실수 |

덧셈으로 쓰는 군은 `AddGroup`, `AddCommGroup`으로 구분합니다. mathlib은 곱셈 버전의 정리에서 덧셈 버전을 자동으로 만들어, `mul_assoc`과 `add_assoc`처럼 짝을 이루는 이름을 제공합니다.

## 구조를 보존하는 함수

`f : G →* H`는 함수와 함께 `f (a * b) = f a * f b`, `f 1 = 1`의 증명을 묶은 **준동형**입니다. 함수처럼 `f a`로 적용할 수 있습니다. `map_mul`, `map_one`, `map_inv`는 군뿐 아니라 환 준동형에도 쓰이는 공통 정리입니다. 정의를 펼쳐 필드를 꺼내기보다 이 정리들을 사용하세요.

부분군 `Subgroup G`도 집합에 “항등원, 곱, 역원에 대해 닫혀 있다”는 증명을 묶은 구조입니다. `Set`이 멤버십만 말한다면 `Subgroup`은 연산까지 보존한다는 사실을 함께 전달합니다.

## 직접 해보기

군에서 `a * b = 1`이면 `b = a⁻¹`임을 `cancelLeft`로 증명하세요.

<details>
<summary>해설</summary>

`apply cancelLeft a`를 쓰면 목표가 `a * b = a * a⁻¹`이 됩니다. `rw [h, mul_inv_cancel]`로 양변을 `1`로 바꾸면 끝납니다.

</details>

[Mathematics in Lean · Groups and Rings](https://leanprover-community.github.io/mathematics_in_lean/C09_Groups_and_Rings.html) · [Hierarchies](https://leanprover-community.github.io/mathematics_in_lean/C08_Hierarchies.html)
