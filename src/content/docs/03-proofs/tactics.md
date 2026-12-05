---
title: 전술로 목표 풀기
description: 목표와 문맥을 읽고 intro, constructor, apply, simp, omega를 선택합니다.
sidebar:
  order: 3
---

## 전술은 목표를 변환한다

`intro`는 함의나 전칭의 인자를 문맥에 넣습니다. `constructor`로 논리곱을 만들면 왼쪽과 오른쪽 증명이 별도의 목표가 됩니다. `·`는 각 목표에 적용할 전술 묶음을 구분합니다. `apply f`는 `f`의 결론을 목표와 맞추고 필요한 인자를 하위 목표로 남깁니다.

```lean title="tactic-states.lean"
theorem distributeEvidence (P Q R : Prop) :
    (P → Q) → (P → R) → P → Q ∧ R := by
  intro hpq hpr hp
  constructor
  · apply hpq
    exact hp
  · exact hpr hp
```

| 실행한 전술 | 목표 변화 |
| --- | --- |
| `intro hpq hpr hp` | 가정 세 개를 이름 붙이고 `Q ∧ R`을 남깁니다. |
| `constructor` | `Q`, `R`을 서로 다른 목표로 분리합니다. |
| `apply hpq` | 첫 목표 `Q`의 필요 조건 `P`를 요구합니다. |
| `exact hp` | `P`의 증거를 제공해 첫 분기를 닫습니다. |
| `exact hpr hp` | `R`의 증거를 제공해 두 번째 분기를 닫습니다. |

## 자동화 고르기

`simp`는 등록된 단순화 정리와 명시한 규칙으로 식을 정규화합니다. `simp [f]`는 `f`의 정의도 펼치도록 지시합니다. `simp only [lemmas]`는 일반적인 라이브러리 단순화 규칙의 사용 범위를 제한할 때 활용합니다. `omega`는 자연수와 정수의 선형 산술을 풉니다. 변수가 곱해지는 일반적인 비선형 문제에는 다른 도구가 필요합니다. `decide`는 Lean이 계산할 수 있는 결정 인스턴스를 사용합니다.

```lean title="tactic-automation.lean"
def zeroTail (xs : List Nat) : List Nat := xs ++ []

example (xs : List Nat) : zeroTail xs = xs := by
  simp [zeroTail]

example (n m : Nat) (h : n + 3 ≤ m) : n + 1 < m := by
  omega

example : (5 : Nat) < 9 := by decide
```

목표가 닫히지 않으면 InfoView의 예상 타입을 봅니다. `exact`에서 타입이 안 맞으면 `#check 이름`으로 보조 정리의 인자 순서와 결과를 확인합니다. `simp` 후 남은 목표를 읽고, `have h : 중간명제 := by …`로 필요한 사실을 따로 증명할 수 있습니다. 전술을 순서대로 무작정 추가하기보다, 목표를 확인하고 다음 한 줄에 기대하는 변화를 먼저 정합니다.

## 직접 해보기

`(P → R) → (Q → R) → P ∨ Q → R`을 전술로 증명하세요.

<details>
<summary>해설</summary>

`intro hp hq h` 다음에 `cases h with`를 사용합니다. `| inl p => exact hp p`와 `| inr q => exact hq q`로 두 경우를 닫습니다.

</details>

[Tactics](https://lean-lang.org/theorem_proving_in_lean4/Tactics/)
