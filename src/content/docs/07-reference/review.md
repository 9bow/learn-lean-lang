---
title: 종합 연습과 확인 문제
description: 타입, 검증 범위, 전술, 모델링을 짧은 문제로 복습합니다.
sidebar:
  order: 2
---

## 1. 어떤 것을 증명하고 있나

`def ok (n : Nat) : Bool := n ≤ 10`과 `theorem bounded (n : Nat) (h : ok n = true) : n ≤ 10`의 역할을 구분하세요. 앞 정의의 우변에는 어떤 암묵적 연결이 있나요?

<details>
<summary>정답 보기</summary>

첫 줄은 진릿값을 돌려주는 함수입니다. Lean은 기대 타입 `Bool`과 명제 `n ≤ 10` 사이에서 결정 절차를 사용합니다. 더 명시적으로는 `decide (n ≤ 10)`이라고 적을 수 있습니다. 둘째 줄은 함수가 `true`로 판단한 모든 입력이 부등식을 만족한다는 정리의 서명입니다.

</details>

## 2. 계산인가, 증명인가

`#eval selectAtMost 5 [1, 5, 9]`가 원하는 값을 반환했습니다. 모든 리스트에 대한 증명이 되려면 무엇을 추가해야 하나요?

<details>
<summary>정답 보기</summary>

임의의 `limit`와 `xs`에 대해 출력의 의미를 표현하는 명제와 그 증명 항이 필요합니다. [프로그램 검증 실습](../../05-verification/programs/)에서는 멤버십의 필요충분조건을 명세하고 리스트 귀납법을 적용합니다.

</details>

## 3. 인덱스 설계

배열의 범위를 모르는 런타임 입력에 안전한 조회 API를 제공하려고 합니다. `Fin xs.size`를 받는 함수와 `Option α`를 반환하는 함수는 호출자에게 각각 무엇을 요구하나요?

<details>
<summary>정답 보기</summary>

`Fin xs.size` 버전은 인덱스와 범위 증명을 입력으로 받습니다. `Option α` 버전은 범위 검사 결과를 반환 타입에 나타내어 호출자가 `some`과 `none`을 분기하도록 합니다. 입력을 읽는 경계에서 `Option`을 사용하고, 유효성이 확인된 뒤 `Fin`을 사용해 내부를 구성할 수도 있습니다.

</details>

## 4. 모순된 가정 찾기

전제에 `h₁ : 0 < t`와 `h₂ : t < 0`가 모두 있는 정리로 일정한 가속도의 성질을 증명했습니다. 코드가 검사를 통과했을 때 무엇을 검토해야 할까요?

<details>
<summary>정답 보기</summary>

두 전제를 동시에 만족하는 시간이 없으므로 모순에서 결론을 얻을 수 있습니다. 모델의 입력이 존재해야 하는 경우 가능성을 보여 주는 별도의 예, 존재 정리 또는 일관성 검토를 추가합니다.

</details>

## 5. 귀납의 대상 고르기

명제 `Reach n`은 두 규칙으로 정의됩니다. `Reach 0`이 성립하고, `Reach n`이면 `Reach (n + 3)`도 성립합니다. `Reach n`이면 `n`이 3의 배수임을 증명하려고 할 때 숫자 `n`과 증거 `h : Reach n` 중 무엇에 대해 귀납해야 할까요?

<details>
<summary>정답 보기</summary>

증거 `h`입니다. 숫자에 대해 귀납하면 `n`에서 `n + 1`로 넘어가야 하지만 규칙은 3씩 건너뜁니다. 증거에 대해 귀납하면 실제로 적용된 규칙마다 한 경우가 생기고, `jump`에서 `ih : n % 3 = 0`을 얻습니다. [귀납적으로 정의한 명제](../../03-proofs/inductive-predicates/)에서 더 연습할 수 있습니다.

```lean title="review-rule-induction.lean"
inductive Reach : Nat → Prop where
  | start : Reach 0
  | jump (n : Nat) (h : Reach n) : Reach (n + 3)

theorem reach_multiple (n : Nat) (h : Reach n) : n % 3 = 0 := by
  induction h with
  | start => rfl
  | jump n _ ih => omega
```

</details>

## 6. 불변식 찾기

`for x in xs do total := total + 2 * x`가 끝난 뒤 `total = 2 * xs.sum`임을 보이려고 합니다. 불변식으로 “`total`은 짝수다”를 쓰면 충분할까요?

<details>
<summary>정답 보기</summary>

충분하지 않습니다. 이 문장은 반복마다 유지되지만 마지막에 원하는 등식을 주지 못합니다. 처리한 부분 `pref`에 대해 `total = 2 * pref.sum`이라고 적어야 합니다. 불변식은 유지될 만큼 정확하면서 결론을 끌어낼 만큼 강해야 합니다. [명령형 프로그램 검증](../../05-verification/imperative/)의 세 조건으로 확인하세요.

</details>

## 7. 공리 목록 읽기

두 정리의 `#print axioms` 결과가 각각 `[propext, Classical.choice, Quot.sound]`와 `[propext, sorryAx]`입니다. 공리 수가 적은 둘째 정리를 더 신뢰할 수 있을까요?

<details>
<summary>정답 보기</summary>

아닙니다. 첫째는 표준 공리만 사용했습니다. 둘째의 `sorryAx`는 자신이나 의존하는 정리에 빠진 증명이 있다는 뜻입니다. 개수가 아니라 어떤 공리인지 확인합니다. `_native`가 들어간 이름이 있다면 컴파일러의 계산 결과까지 신뢰한 증명입니다.

</details>

## 8. 미니 프로젝트 · 좌표의 범위 표시

1. `lo`와 `hi` 사이의 출력을 만드는 `clampNat`을 작성합니다.
2. `lo ≤ hi` 아래에서 결과의 상한과 하한을 증명합니다.
3. 원래 값이 구간 안에 있으면 보존된다는 정리를 추가합니다.
4. 끝값과 구간 바깥 값을 실행해 보고, 마지막에 `#print axioms`로 이 구현의 정리를 확인합니다.

<details>
<summary>풀이와 실행 가능한 코드</summary>

`max lo x`로 하한을 적용하고 결과에 `min hi`를 적용합니다. 상한은 명세의 전제와 상관없이 성립합니다. 하한에는 `lo ≤ hi`가 필요하므로 최종 정리에 명시합니다. `min`과 `max`의 보조 정리로 증명하거나 아래처럼 `omega`의 자연수 산술을 이용할 수 있습니다.

```lean title="clamp-project.lean"
def clampNat (lo hi x : Nat) : Nat := min hi (max lo x)

/-- info: [3, 3, 5, 8, 8] -/
#guard_msgs in
#eval [1, 3, 5, 8, 10].map (clampNat 3 8)

theorem clampNat_bounds (lo hi x : Nat) (h : lo ≤ hi) :
    lo ≤ clampNat lo hi x ∧ clampNat lo hi x ≤ hi := by
  unfold clampNat
  omega

theorem clampNat_keeps (lo hi x : Nat) (hl : lo ≤ x) (hh : x ≤ hi) :
    clampNat lo hi x = x := by
  unfold clampNat
  omega

#print axioms clampNat_bounds
```

</details>

구간의 하한과 상한이 뒤집힌 경우에도 `clampNat`은 값을 반환합니다. 호출 자체에 유효한 구간을 요구하려면 `lo ≤ hi`의 증명을 인자로 받거나 유효한 구간을 나타내는 부분 타입을 만들 수 있습니다.

[실습 파일 다운로드](../../examples/clamp-project.lean)
