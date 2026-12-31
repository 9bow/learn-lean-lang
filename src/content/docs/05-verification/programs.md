---
title: 프로그램 검증 실습
description: 자연수 리스트에서 임계값 이하의 값을 고르는 함수의 명세를 증명합니다.
sidebar:
  order: 1
---

## 구현과 명세를 독립적으로 쓰기

센서 값이 자연수로 주어질 때, 임계값 `limit` 이하의 값만 남기는 함수를 작성합니다. 원하는 성질은 출력 리스트의 멤버십으로 표현합니다. 임의의 `x`가 출력에 속할 필요충분조건은 입력에 속하면서 임계값 이하인 것입니다.

```lean title="program-verification.lean"
def selectAtMost (limit : Nat) : List Nat → List Nat
  | [] => []
  | x :: xs =>
    if x ≤ limit then x :: selectAtMost limit xs
    else selectAtMost limit xs

/-- info: [1, 5, 5] -/
#guard_msgs in
#eval selectAtMost 5 [8, 1, 5, 9, 5]

theorem mem_selectAtMost (limit x : Nat) (xs : List Nat) :
    x ∈ selectAtMost limit xs ↔ x ∈ xs ∧ x ≤ limit := by
  induction xs with
  | nil => simp [selectAtMost]
  | cons y ys ih =>
    by_cases hy : y ≤ limit
    · simp only [selectAtMost, ite_eq_left hy, List.mem_cons, ih]
      constructor
      · intro h
        cases h with
        | inl eq => exact ⟨Or.inl eq, eq ▸ hy⟩
        | inr rest => exact ⟨Or.inr rest.1, rest.2⟩
      · intro ⟨origin, bound⟩
        cases origin with
        | inl eq => exact Or.inl eq
        | inr rest => exact Or.inr ⟨rest, bound⟩
    · simp only [selectAtMost, ite_eq_right hy, List.mem_cons, ih]
      constructor
      · intro ⟨origin, bound⟩
        exact ⟨Or.inr origin, bound⟩
      · intro ⟨origin, bound⟩
        cases origin with
        | inl eq => exact False.elim (hy (eq.symm ▸ bound))
        | inr rest => exact ⟨rest, bound⟩

theorem selectedValue_isBounded (limit x : Nat) (xs : List Nat)
    (h : x ∈ selectAtMost limit xs) : x ≤ limit :=
  ((mem_selectAtMost limit x xs).mp h).2

theorem selectAtMost_eq_filter (limit : Nat) (xs : List Nat) :
    selectAtMost limit xs = xs.filter (fun n => decide (n ≤ limit)) := by
  induction xs with
  | nil => rfl
  | cons x rest ih =>
    by_cases h : x ≤ limit <;> simp [selectAtMost, h, ih]

#print axioms selectAtMost_eq_filter
```

## 증명 읽기

- **기저 단계**. 빈 입력과 빈 출력 어느 쪽에도 `x`가 없습니다.
- **머리를 보존**. `y ≤ limit`이면 `x = y`인 경우를 받아들이고, 꼬리의 원소는 귀납 가정으로 처리합니다. `eq ▸ hy`는 등식으로 `hy`를 필요한 타입에 옮깁니다.
- **머리를 삭제**. `¬ y ≤ limit`이면 명세 방향의 `x = y`와 `x ≤ limit`가 동시에 성립할 수 없습니다. `False.elim`으로 모순에서 결론을 얻습니다.

## 어떤 성질이 빠져 있을까

필요충분조건은 원소의 존재 여부를 양방향으로 규정합니다. 입력의 순서를 유지하거나 중복을 보존한다는 사실은 이 정리만으로 판단할 수 없습니다. 이어지는 `selectAtMost_eq_filter`는 표준 `List.filter`와 출력 리스트가 정확히 같음을 보입니다. 따라서 `List.filter`가 남기는 순서와 각 유효 값의 반복을 그대로 얻습니다. 귀납 단계에서는 판정이 참인 경우 머리를 두 리스트에 모두 붙이고, 거짓인 경우 머리를 양쪽에서 모두 버립니다. 또한 파싱, 오류 처리, 배포 실행 환경과는 별도로 연결해야 합니다.

## 직접 해보기

출력 값은 모두 원래 입력 리스트에 속한다는 보조 정리를 추가하세요. 직접 다시 귀납할 필요가 있는지 생각해 보세요.

<details>
<summary>해설</summary>

`((mem_selectAtMost limit x xs).mp h).1`을 사용합니다. `.mp`로 필요충분조건에서 순방향을 골라 논리곱을 얻고, `.1`로 첫 성분을 꺼냅니다.

</details>

`for`와 `let mut`로 작성한 함수는 [명령형 프로그램 검증](../imperative/)에서 다룹니다.

[실습 파일 다운로드](../../examples/program-verification.lean) · [Functional Programming in Lean](https://lean-lang.org/functional_programming_in_lean/)
