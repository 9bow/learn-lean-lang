---
title: 귀납법과 불변식
description: 재귀 함수의 정의식에 맞춰 자연수와 리스트를 귀납합니다.
sidebar:
  order: 5
---

## 정의의 구조를 따라 증명하기

리스트는 빈 리스트 또는 머리와 꼬리로 구성됩니다. 재귀 정의의 두 분기를 따라 귀납을 하면, 빈 리스트의 결과를 확인하는 기저 단계와 꼬리에서 성질이 성립한다고 가정해 한 원소를 앞에 붙이는 귀납 단계가 생깁니다.

```lean title="list-induction.lean"
def countItems {α : Type} : List α → Nat
  | [] => 0
  | _ :: tail => countItems tail + 1

theorem countItems_append {α : Type} (xs ys : List α) :
    countItems (xs ++ ys) = countItems xs + countItems ys := by
  induction xs with
  | nil => simp [countItems]
  | cons x tail ih =>
    simp [countItems, ih]
    omega
```

귀납 가정 `ih`는 `countItems (tail ++ ys) = countItems tail + countItems ys`입니다. `simp [countItems, ih]`를 실행하면 리스트 연결과 `countItems`가 펼쳐지고 산술 등식이 남습니다. 여기서는 증가량 `1`의 위치를 바꾸면 양쪽이 일치하므로 `omega`로 마무리합니다.

## 가정이 너무 약할 때

누적 인자를 받는 재귀 함수가 다음 호출에서 누적 인자를 바꾼다면 재귀 호출에 적용할 귀납 가정도 그 바뀐 값을 받아야 합니다. 증명하고 싶은 최종 식에서 누적 인자가 `0`이라도, 보조 정리에서는 임의의 값으로 일반화합니다.

```lean title="accumulator-invariant.lean"
def countWith {α : Type} : List α → Nat → Nat
  | [], acc => acc
  | _ :: tail, acc => countWith tail (acc + 1)

theorem countWith_eq {α : Type} (xs : List α) (acc : Nat) :
    countWith xs acc = acc + xs.length := by
  induction xs generalizing acc with
  | nil => simp [countWith]
  | cons x xs ih =>
    simp [countWith, ih]
    omega

example (xs : List Nat) : countWith xs 0 = xs.length := by
  simpa using countWith_eq xs 0
```

`induction xs generalizing acc`의 귀납 가정은 꼬리에 대해 **모든** 누적 값에 적용됩니다. 이 보조 정리가 표현하는 불변식은 “현재 누적값과 남은 길이의 합이 최종 결과”라는 관계입니다. 마지막 `simpa using`은 제출한 정리의 타입과 현재 목표를 단순화한 뒤 맞춥니다.

함수가 두 칸씩 줄거나 조건에 따라 재귀 호출이 달라진다면 `fun_induction`이 편합니다. [읽기 좋은 증명 구성하기](../structured-proofs/)에서 사용합니다.

## 직접 해보기

`generalizing acc`를 지우고 오류 지점의 귀납 가정을 확인하세요. 재귀 호출이 요구하는 값과 어떤 차이가 생기나요?

<details>
<summary>해설</summary>

고정된 `acc`에 관한 귀납 가정으로는 `countWith xs (acc + 1)`을 다시 쓸 수 없습니다. 보조 정리를 `∀ acc, …`의 형태로 유지하거나 `generalizing acc`를 사용하면 다음 호출의 누적값에 적용할 수 있습니다.

</details>

[Induction and Recursion](https://lean-lang.org/theorem_proving_in_lean4/Induction-and-Recursion/)
