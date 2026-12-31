---
title: Bool, Prop과 실패할 수 있는 계산
description: 결정 절차를 명제에 연결하고 Option·Except·부분 타입을 함께 사용합니다.
sidebar:
  order: 4
---

## 계산의 결과에서 증명으로

`Bool`의 값은 `true`와 `false`입니다. `Prop`에 속하는 `n ≤ limit`는 부등식의 증명 타입입니다. `Decidable (n ≤ limit)` 인스턴스는 명제가 성립한다는 증거 또는 부정의 증거를 계산하며, `decide` 함수는 그 분기를 `Bool`로 바꿉니다. 아래 비교는 모든 구체적인 자연수에 대해 결정할 수 있습니다.

```lean title="boolean-specification.lean"
def fits (limit n : Nat) : Bool := decide (n ≤ limit)

/-- info: [true, true, false] -/
#guard_msgs in
#eval [0, 5, 6].map (fits 5)

theorem fits_iff (limit n : Nat) : fits limit n = true ↔ n ≤ limit := by
  simp [fits]

example (limit n : Nat) (h : fits limit n = true) : n ≤ limit :=
  (fits_iff limit n).mp h

example (limit n : Nat) (h : n ≤ limit) : fits limit n = true :=
  (fits_iff limit n).mpr h
```

`.mp`는 구현의 승인에서 명세를 도출하는 **건전성** 방향, `.mpr`은 명세를 만족하는 값이 승인되는 **완전성** 방향입니다. `#eval`은 세 입력의 진릿값을, `fits_iff`는 임의의 입력에서 두 표현의 관계를 확인합니다. 값으로 계산하는 `decide P`와 목표를 닫는 전술 `by decide`는 쓰이는 위치가 다릅니다. 후자는 결정 절차를 커널이 환원할 수 있는 형태로 사용해 증명합니다.

## 오류 이유와 검사를 마친 값

`Option α`는 성공 값 또는 부재를 표현합니다. 실패 원인을 호출자에게 전달하려면 `Except ε α`로 오류 타입 `ε`을 정합니다. 아래 함수는 센서 입력을 가상의 범위 `0 … 100`으로 제한합니다. 성공하면 `Sample`의 값과 범위 증명을 얻습니다. `if h : 조건`은 성공 분기에서 `h`를 쓸 수 있게 합니다.

```lean title="checked-input.lean"
namespace InputExample

abbrev Sample := { n : Nat // n ≤ 100 }

inductive InputError where
  | outOfRange (submitted : Nat)
  deriving Repr

def validate (n : Nat) : Except InputError Sample :=
  if h : n ≤ 100 then .ok ⟨n, h⟩
  else .error (.outOfRange n)

def displayed (n : Nat) : Except InputError Nat := do
  let sample ← validate n
  pure sample.val

/-- info: [Except.ok 100, Except.error (InputExample.InputError.outOfRange 101)] -/
#guard_msgs in
#eval [100, 101].map displayed

theorem validate_value (n : Nat) (sample : Sample)
    (h : validate n = .ok sample) : sample.val = n := by
  by_cases bounded : n ≤ 100
  · have equal : (⟨n, bounded⟩ : Sample) = sample := by
      simpa [validate, bounded] using h
    exact (congrArg Subtype.val equal).symm
  · simp [validate, bounded] at h

end InputExample
```

`let sample ← validate n`에서 `Except.error`가 나오면 후속 계산 없이 오류가 반환됩니다. `sample.property`로 범위 증명을 얻고, `validate_value`로 검사가 성공했을 때 원래 입력 값이 보존된다는 점까지 확인합니다. `Repr`는 메시지 출력을 위한 인스턴스입니다.

## 직접 해보기

`fits limit n = false ↔ limit < n`을 증명하세요. 앞 예제의 조건을 양쪽 모두 뒤집은 뒤, 자연수에서 `¬ n ≤ limit`를 엄격 부등식으로 바꾸는 정리를 찾아보세요.

[함수형 프로그래밍 교재](https://lean-lang.org/functional_programming_in_lean/) · [Lean 전술 참조](https://lean-lang.org/doc/reference/4.37.1/Tactic-Proofs/Tactic-Reference/)
