---
title: 명령형 프로그램과 반복문 검증
description: 루프 불변식을 적고 vcgen으로 do 블록의 정확성을 증명합니다.
sidebar:
  order: 6
---

## 반복문에서 증명해야 하는 세 가지

[재귀 함수](../programs/)는 정의의 구조를 따라 귀납했습니다. `let mut`와 `for`로 쓴 함수에서는 **루프 불변식**이 귀납 가정의 역할을 합니다. 불변식은 반복이 시작될 때마다 참인 문장입니다. 이 문장을 정하면 확인할 일이 세 가지로 줄어듭니다.

1. 반복을 시작하기 전에 참이다.
2. 한 번 반복한 뒤에도 유지된다.
3. 반복이 끝났을 때 원하는 결론을 준다.

`vcgen`은 `do` 블록을 읽어 이런 조건을 목표로 만들어 주는 전술입니다. 이렇게 생긴 목표를 **검증 조건(verification condition)**이라고 합니다. 사람은 불변식을 적고, 남은 조건은 `grind` 같은 자동화로 닫습니다.

```lean title="imperative-verification.lean"
import Std.WP
import Std.Tactic.Do

open Std.WP Lean.Order

set_option experimental.vcgen true

def countBelow (limit : Nat) (xs : List Nat) : Nat := Id.run do
  let mut count := 0
  for x in xs do
    if x < limit then
      count := count + 1
  return count

/-- info: 2 -/
#guard_msgs in
#eval countBelow 5 [9, 1, 4, 5]

theorem countBelow_correct (limit : Nat) (xs : List Nat) :
    countBelow limit xs = xs.countP (fun x => decide (x < limit)) := by
  generalize h : countBelow limit xs = result
  apply Id.of_run_eq_wp h
  vcgen invariants
  · fun pref _ count => count = pref.countP (fun x => decide (x < limit))
  with finish

#print axioms countBelow_correct
```

`vcgen`은 Lean 4.35부터 이전의 `mvcgen`을 대체했으며 4.37.1에서 아직 실험 기능입니다. `set_option experimental.vcgen true`는 이 상태를 알고 쓴다는 표시로, 없으면 경고가 나옵니다. 이후 버전에서는 문법이 바뀔 수 있습니다. `Std.Do`를 여는 `mvcgen` 예제를 만났다면 이전 방식입니다.

## 증명 읽기

- `generalize h : countBelow limit xs = result`는 실행 결과에 이름을 붙입니다.
- `Id.of_run_eq_wp h`는 “이 `do` 블록을 실행한 결과가 성질을 만족한다”를 `vcgen`이 다루는 형태로 바꿉니다.
- 불변식은 세 인자를 받습니다. `pref`는 이미 처리한 원소, 둘째는 아직 남은 원소, `count`는 가변 변수의 현재 값입니다. 여기서는 “지금까지의 `count`는 처리한 부분에서 조건을 만족하는 원소의 수와 같다”고 적었습니다.
- `with finish`는 생성된 조건을 `grind`의 자동화로 닫습니다.

명세의 `List.countP`는 구현의 반복문과 독립적으로 정의된 함수입니다. 명세가 구현을 그대로 베끼면 같은 실수를 두 번 적고 일치한다고 증명할 위험이 있습니다.

불변식을 찾을 때는 결론에서 전체 리스트 `xs`를 처리한 부분 `pref`로 바꿔 보세요. 이 예제의 결론 `count = xs.countP …`에서 바로 불변식을 얻을 수 있습니다. 여러 변수가 함께 움직이면 변수 사이의 관계도 추가합니다.

## 상태가 있는 함수의 명세

상태를 바꾸는 함수는 전제와 결과를 함께 적습니다. `⦃P⦄ prog ⦃Q⦄`는 “실행 전에 `P`가 참이면 실행 뒤에 `Q`가 참”이라는 뜻이며 **호어 트리플(Hoare triple)**이라고 부릅니다. `StateM`에서 `P`는 처음 상태를, `Q`는 반환값과 마지막 상태를 받습니다.

```lean title="hoare-triple.lean"
import Std.WP
import Std.Tactic.Do

open Std.WP Lean.Order

set_option experimental.vcgen true

def takeTicket : StateM Nat Nat := do
  let next ← get
  set (next + 1)
  return next

@[spec]
theorem takeTicket_spec (start : Nat) :
    ⦃fun s => s = start⦄ takeTicket ⦃fun ticket s => ticket = start ∧ s = start + 1⦄ := by
  vcgen [takeTicket] with finish

def takeTwo : StateM Nat (Nat × Nat) := do
  let first ← takeTicket
  let second ← takeTicket
  return (first, second)

theorem takeTwo_distinct (start : Nat) :
    ⦃fun s => s = start⦄ takeTwo ⦃fun pair _ => pair.1 < pair.2⦄ := by
  vcgen [takeTwo] with finish
```

`@[spec]`으로 등록한 명세는 `takeTwo`의 증명에서 자동으로 쓰입니다. `takeTwo`의 증명은 `takeTicket`의 본문을 보지 않습니다. 번호를 매기는 방식을 바꾸더라도 명세가 유지되면 호출하는 쪽의 증명은 그대로입니다. 큰 프로그램을 나누어 검증할 수 있는 이유가 여기에 있습니다.

## 무엇이 검증되었나

증명의 대상은 Lean 함수 `countBelow`입니다. 표준 `Nat`은 크기 제한이 없으므로 오버플로는 이 모델에 없습니다. 고정 폭 정수를 사용하는 코드라면 [바이트 덧셈 실습](../../06-applications/rust/)처럼 범위를 명세에 포함하세요. `for`는 유한한 리스트를 순회하므로 종료는 이미 보장됩니다.

## 직접 해보기

`countBelow`의 반복문에 실수로 `count := count + 2`라고 적었다면 세 조건 중 무엇이 깨질까요?

<details>
<summary>해설</summary>

둘째 조건입니다. 시작할 때 `count = 0`은 여전히 맞고, 마지막 조건도 불변식에서 바로 나옵니다. 하지만 조건을 만족하는 원소를 처리하면 명세의 수는 1 늘고 `count`는 2 늘어 불변식이 유지되지 않습니다. 편집기에서 `with finish` 줄을 빼면 남는 목표를 볼 수 있습니다. 시작 조건 하나와 `if`의 두 분기에 대한 유지 조건이 나오고, 결론 조건은 `vcgen`이 이미 정리해 보이지 않습니다.

</details>

[Verifying Imperative Programs Using vcgen](https://lean-lang.org/doc/tutorials/4.37.1/vcgen/) · [언어 참조 · The vcgen tactic](https://lean-lang.org/doc/reference/4.37.1/The--vcgen--tactic/)
