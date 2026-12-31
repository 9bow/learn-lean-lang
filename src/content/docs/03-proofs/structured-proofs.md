---
title: 읽기 좋은 증명 구성하기
description: obtain, rintro, suffices, split, conv로 증명을 단계별로 나눕니다.
sidebar:
  order: 4
---

## 가정을 받는 즉시 분해하기

`cases`를 중첩하면 증명이 오른쪽으로 계속 밀려납니다. `obtain`과 `rintro`는 **패턴**으로 가정을 한 번에 풀어 줍니다. 패턴의 모양은 명제의 모양을 따릅니다.

| 가정의 모양 | 패턴 | 결과 |
| --- | --- | --- |
| `P ∧ Q` | `⟨hp, hq⟩` | 두 가정을 얻습니다. |
| `P ∨ Q` | `hp \| hq` | 목표가 두 경우로 나뉩니다. |
| `∃ x, P x` | `⟨x, hx⟩` | 증인과 그 성질을 얻습니다. |
| `x = 식` | `rfl` | 변수 `x`를 식으로 바꾸고 등식을 없앱니다. |
| 쓰지 않을 부분 | `_` | 이름을 붙이지 않습니다. |

```lean title="structured-proof.lean"
theorem evenProduct (a b : Nat) (ha : ∃ k, a = 2 * k) : ∃ k, a * b = 2 * k := by
  obtain ⟨k, rfl⟩ := ha
  exact ⟨k * b, Nat.mul_assoc 2 k b⟩

theorem distributeOr (P Q R : Prop) : P ∧ (Q ∨ R) → (P ∧ Q) ∨ (P ∧ R) := by
  rintro ⟨hp, hq | hr⟩
  · exact Or.inl ⟨hp, hq⟩
  · exact Or.inr ⟨hp, hr⟩

theorem squeeze (a b : Nat) (h₁ : a ≤ b) (h₂ : b ≤ a) (f : Nat → Nat) :
    f a = f b := by
  suffices same : a = b by rw [same]
  exact Nat.le_antisymm h₁ h₂

theorem noLargest : ¬ ∃ m : Nat, ∀ n, n ≤ m := by
  intro ⟨m, largest⟩
  have step : m + 1 ≤ m := largest (m + 1)
  exact Nat.not_succ_le_self m step
```

- `evenProduct`의 `⟨k, rfl⟩`은 증인을 꺼내면서 `a`를 `2 * k`로 바꿉니다. 그 뒤에는 `a`가 나오지 않습니다.
- `rintro`는 `intro`와 `obtain`을 합친 전술입니다. `hq | hr`에서 목표가 둘로 나뉘어 `·`도 두 개가 됩니다.
- `squeeze`의 `suffices`는 “이것만 보이면 충분하다”는 문장입니다. 먼저 그 사실로 원래 목표를 닫고, 이어서 그 사실을 증명합니다. `have`는 순서가 반대입니다. 필요한 사실을 먼저 증명한 뒤 사용합니다.
- `noLargest`에서 부정은 `False`로 가는 함수이므로 `intro`로 반대 가정을 받아 모순을 만듭니다.

## 정의의 분기를 따라가기

정의에 `if`나 `match`가 있으면 `split`이 목표에 보이는 분기를 경우별로 나누고 각 조건을 가정에 추가합니다. 재귀 함수라면 `fun_induction`이 함수의 **실행 분기와 재귀 호출에 맞춘 귀납**을 만들어 줍니다. `halve`처럼 두 칸씩 줄어드는 함수에 일반적인 자연수 귀납을 쓰면 귀납 가정이 한 칸 전의 값만 다루어 증명이 막힙니다.

```lean title="split-and-conv.lean"
def signLabel (n : Int) : String :=
  if n < 0 then "negative" else if n = 0 then "zero" else "positive"

theorem signLabel_nonempty (n : Int) : signLabel n ≠ "" := by
  unfold signLabel
  split
  · decide
  · split <;> decide

def halve : Nat → Nat
  | 0 => 0
  | 1 => 0
  | n + 2 => halve n + 1

theorem halve_le (n : Nat) : halve n ≤ n := by
  fun_induction halve n with
  | case1 => exact Nat.le_refl 0
  | case2 => exact Nat.zero_le 1
  | case3 n ih => omega

example (a b c : Nat) : (a + b) + (b + c) = (a + b) + (c + b) := by
  conv =>
    lhs
    arg 2
    rw [Nat.add_comm]
```

`case1`부터 `case3`는 정의의 세 분기에 순서대로 대응합니다. `case3`의 `ih`는 재귀 호출 `halve n`에 관한 가정입니다. `<;>`는 앞 전술이 만든 모든 목표에 뒤 전술을 적용합니다.

마지막 예제의 `conv`는 식의 특정 위치로 들어가 그곳만 바꿉니다. `rw [Nat.add_comm]`은 처음 맞는 위치를 고르므로 원하지 않는 덧셈이 바뀔 수 있습니다. `lhs`로 좌변을, `arg 2`로 바깥 덧셈의 둘째 인자를 선택해 `b + c`만 뒤집었습니다. 바꿀 항을 `rw [Nat.add_comm b c]`처럼 명시해도 충분하다면 이 방법이 더 짧습니다.

## 증명을 유지보수하기 쉽게 쓰는 습관

1. 하위 목표마다 `·`를 써서 어느 목표를 증명하는지 드러냅니다.
2. 중간 결론에는 `have 이름 : 명제`로 타입을 적습니다. 라이브러리가 바뀌었을 때 어느 단계가 깨졌는지 바로 보입니다.
3. 증명 중간의 `simp`는 결과 모양이 버전에 따라 달라질 수 있습니다. `simp?`가 제안하는 `simp only […]`로 바꾸거나 목표를 닫는 마지막 단계에만 씁니다.
4. 자동 생성된 가정 이름(`h✝`처럼 표시됨)에 의존하지 않습니다. `rename_i`나 패턴으로 직접 이름을 붙입니다.

## 직접 해보기

`(∃ x, p x ∧ q x) → ∃ x, q x`를 `rintro` 한 번과 `exact` 한 번으로 증명하세요.

<details>
<summary>해설</summary>

`rintro ⟨x, _, hx⟩`로 증인과 둘째 성질만 이름 붙이고 `exact ⟨x, hx⟩`로 끝냅니다. `⟨x, ⟨_, hx⟩⟩`에서 오른쪽에 중첩된 괄호는 생략할 수 있습니다.

</details>

[Theorem Proving in Lean 4 · Tactics](https://lean-lang.org/theorem_proving_in_lean4/Tactics/) · [The Conversion Tactic Mode](https://lean-lang.org/theorem_proving_in_lean4/The-Conversion-Tactic-Mode/)
