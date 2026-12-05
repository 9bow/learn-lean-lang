---
title: 상태와 불변식
description: 단일 전이의 성질을 모든 실행으로 확장하고 초기 상태의 가정을 확인합니다.
sidebar:
  order: 4
---

## 명세에서 가능한 실행을 표현하기

공용 장비의 대여 슬롯 수를 셉니다. 새 대여는 빈 슬롯이 있으면 카운터를 늘립니다. 반납은 카운터를 하나 줄이고, 이미 0이면 유지합니다. 이 모델에서 명령은 요청이며, 개별 장비의 식별자나 승인 기록은 포함하지 않습니다. 필요한 성질은 **유효한 초기 상태에서 출발하면 어떤 요청열에서도 한도를 넘지 않는다**입니다.

구현에 직접 조건을 쓰고, 별도의 `Valid`로 한도를 표현합니다. 한 단계의 보존 정리와 전체 실행의 정리를 구분하면 요구사항이나 전이를 수정할 때 먼저 어느 단계가 깨지는지 찾을 수 있습니다.

```lean title="state-invariant.lean"
namespace Slots

inductive Request where
  | borrow | returnOne

def Valid (capacity used : Nat) : Prop := used ≤ capacity

def step (capacity used : Nat) : Request → Nat
  | .borrow => if used < capacity then used + 1 else used
  | .returnOne => used - 1

def run (capacity used : Nat) : List Request → Nat
  | [] => used
  | req :: rest => run capacity (step capacity used req) rest

theorem step_preserves (capacity used : Nat) (req : Request)
    (h : Valid capacity used) : Valid capacity (step capacity used req) := by
  unfold Valid at *
  cases req with
  | borrow =>
    by_cases room : used < capacity
    · simp [step, room]
      omega
    · simpa [step, room] using h
  | returnOne =>
    simp only [step]
    omega

theorem run_preserves (capacity used : Nat) (requests : List Request)
    (h : Valid capacity used) : Valid capacity (run capacity used requests) := by
  induction requests generalizing used with
  | nil => exact h
  | cons req rest ih =>
    exact ih (step capacity used req) (step_preserves capacity used req h)

/-- info: 1 -/
#guard_msgs in
#eval run 2 0 [.returnOne, .borrow, .borrow, .borrow, .returnOne]

example : ¬ Valid 2 (run 2 3 []) := by
  change ¬ (3 : Nat) ≤ 2
  decide

end Slots
```

## 전체 실행의 두 단계

`step_preserves`의 명제는 현재 상태가 유효하면 다음 상태도 유효하다는 뜻입니다. `run_preserves`의 빈 요청열은 초기 상태 그대로이고, 나머지는 한 단계로 얻은 유효성을 귀납 가정에 넘겨 사용합니다. `generalizing used`가 없으면 첫 요청 앞의 값으로 귀납 가정이 고정될 수 있습니다.

마지막 반례는 초기 가정 `Valid capacity used`를 빼면 정리가 성립하지 않음을 보여 줍니다. 어떤 요청열의 어느 접두사에도 같은 정리를 적용할 수 있으므로 매 단계의 한도도 확인할 수 있습니다. 대여 요청이 언젠가 승인되는지, 반납을 누가 요청할 수 있는지 확인하려면 각각 별도의 명세를 추가합니다.

## 직접 해보기

차용 요청이 가득 찼을 때 불변식을 유지하는 모든 구현이 같은 정책이라고 볼 수 있을까요? 예를 들어 요청이 들어올 때마다 상태를 0으로 초기화해도 한도는 유지됩니다. 올바른 요청이 반영된다는 요구가 있다면 어떤 두 정리를 추가해야 할까요?

<details>
<summary>해설</summary>

여유가 있는 대여는 정확히 1 증가하고, 여유가 없는 대여는 사용량을 유지한다는 두 후조건을 적습니다. 작은 명세를 함께 써야 불변식만 만족하며 필요한 동작을 생략하는 구현을 발견할 수 있습니다.

</details>

[실습 파일 다운로드](../../examples/state-invariant.lean) · [귀납 가정 일반화](../../03-proofs/induction/)
