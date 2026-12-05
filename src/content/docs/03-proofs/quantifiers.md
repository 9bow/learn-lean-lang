---
title: 한정자와 등식
description: 전칭·존재를 쓰고, 등식으로 목표와 가정을 변환합니다.
sidebar:
  order: 2
---

## 전칭과 존재

`∀ x : α, p x`의 증명은 모든 `x`에 대해 `p x`의 증명을 주는 함수입니다. 반대로 `∃ x : α, p x`를 증명할 때는 구체적인 **증인(witness)**과 그 증인이 조건을 만족한다는 증거가 필요합니다.

```lean title="quantifiers.lean"
theorem existsSuccessor (n : Nat) : ∃ m : Nat, n < m :=
  ⟨n + 1, Nat.lt_succ_self n⟩

theorem specializeMultiple (p : Nat → Prop)
    (h : ∀ n, p (2 * n)) : p 6 :=
  h 3

theorem existsTransfer {α : Type} (p q : α → Prop)
    (h : ∃ x, p x) (step : ∀ x, p x → q x) : ∃ x, q x := by
  cases h with
  | intro x hx =>
    exact ⟨x, step x hx⟩
```

`specializeMultiple`의 우변은 `p (2 * 3)`을 갖습니다. Lean이 `2 * 3`을 `6`으로 환원할 수 있으므로 `p 6` 자리에 쓸 수 있습니다. 반면 어떤 입력에서 증인이 존재한다는 증명만으로 실행 가능한 추출 함수를 얻는 과정에는 추가 조건이 필요할 수 있습니다. 데이터로 증인을 보관할 목적이라면 `{x : α // p x}`를 고려하세요.

## 정의적 등식과 명제적 등식

정의적 등식은 커널이 계산과 정의의 환원 등으로 두 표현을 같게 취급하는 관계입니다. 아래의 구체적인 덧셈은 `rfl`로 닫힙니다. 별도의 증거 `h : x = y`를 얻었다면 `rw [h]` 또는 등식 제거를 사용해 식을 바꿀 수 있습니다.

```lean title="equality-and-calc.lean"
example : (2 : Nat) + 3 = 5 := rfl

example (x y : Nat) (h : x = y) : x + 2 = y + 2 := by
  rw [h]

example (a b : Nat) : (a + b) + 0 = b + a := by
  calc
    (a + b) + 0 = a + b := Nat.add_zero _
    _ = b + a := Nat.add_comm _ _

example (x y : Nat) (h : x = y) (hp : 3 ≤ x) : 3 ≤ y := by
  rw [h] at hp
  exact hp
```

`rw [← h]`는 반대 방향으로 바꾸고 `rw [h] at hp`는 목표 대신 가정을 바꿉니다. `calc`는 사람이 읽기 좋은 중간 식을 명시하고 각 단계의 근거를 적습니다. `congrArg f h`는 `h : x = y`를 `f x = f y`로 옮깁니다.

## 직접 해보기

`h : x = y`에서 `y * 2 = x * 2`를 증명하세요.

<details>
<summary>해설</summary>

`rw [← h]`로 `y`를 `x`로 바꿉니다. `exact congrArg (fun n => n * 2) h.symm`으로 등식의 대칭과 함수 적용을 조합할 수도 있습니다.

</details>

[Quantifiers and Equality](https://lean-lang.org/theorem_proving_in_lean4/Quantifiers-and-Equality/)
