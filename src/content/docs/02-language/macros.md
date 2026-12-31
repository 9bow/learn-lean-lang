---
title: 표기법, 매크로, 작은 전술 만들기
description: 연산자 기호와 새 구문을 정의하고 목표를 읽는 전술을 직접 작성합니다.
sidebar:
  order: 9
---

## 필요한 만큼만 확장하기

Lean의 문법은 Lean 코드로 확장할 수 있습니다. `ring`이나 `linarith`도 언어에 내장된 기능이 아니라 라이브러리가 추가한 전술입니다. 확장 방법은 할 수 있는 일의 크기에 따라 나뉩니다.

| 방법 | 하는 일 | 알맞은 경우 |
| --- | --- | --- |
| `infixl`, `prefix`, `notation` | 함수에 기호를 붙임 | 수식 표기 |
| `syntax` + `macro_rules` | 새 구문을 기존 구문으로 바꿈 | 반복되는 코드나 전술 묶음 |
| `elab` | 목표와 타입을 읽으며 항을 구성 | 상황에 따라 다르게 동작하는 전술 |

앞의 두 방법은 구문을 구문으로 바꿀 뿐이므로 타입을 알지 못합니다. 간단한 방법으로 충분한지 먼저 확인하세요.

```lean title="notation-and-macros.lean"
def absDiff (a b : Nat) : Nat := (a - b) + (b - a)

infixl:65 " ⊖ " => absDiff

/-- info: 4 -/
#guard_msgs in
#eval 3 ⊖ 7

theorem absDiff_comm (a b : Nat) : a ⊖ b = b ⊖ a := Nat.add_comm _ _

syntax "split_and" : tactic
macro_rules
  | `(tactic| split_and) => `(tactic| repeat' apply And.intro)

example (P Q R : Prop) (p : P) (q : Q) (r : R) : P ∧ Q ∧ R := by
  split_and
  · exact p
  · exact q
  · exact r

syntax "sumOf " ident " in " term ", " term : term
macro_rules
  | `(sumOf $x in $xs, $body) => `((($xs).map (fun $x => $body)).sum)

/-- info: 14 -/
#guard_msgs in
#eval sumOf n in [1, 2, 3], n * n
```

`infixl:65`의 `l`은 왼쪽부터 묶는다는 뜻이고, 65는 결합 강도입니다. 덧셈과 같은 값이므로 `a ⊖ b * c`에서는 곱셈이 먼저 묶입니다. `` `(…) ``는 구문을 인용하고 `$x`는 받은 조각을 끼워 넣습니다. 매크로가 내부에서 만든 이름은 사용자의 변수와 충돌하지 않도록 자동으로 구분됩니다. 이 성질을 **위생성(hygiene)**이라고 합니다. 여기서 `n`은 사용자가 직접 넘긴 이름이므로 본문의 `n`과 올바르게 연결됩니다.

## 목표를 읽는 전술

다음 전술은 가정을 하나씩 살펴 목표와 타입이 같은 것을 찾으면 증명을 끝냅니다. 내장 전술 `assumption`을 단순하게 다시 만든 것입니다.

```lean title="small-elaborator.lean"
import Lean

open Lean Elab Tactic Meta

elab "close_with_hypothesis" : tactic => withMainContext do
  let goal ← getMainGoal
  for decl in ← getLCtx do
    if decl.isImplementationDetail then
      continue
    if ← isDefEq decl.type (← goal.getType) then
      goal.assign decl.toExpr
      return
  throwError "no hypothesis has the goal type"

example (P Q : Prop) (_ : P) (hq : Q) : Q := by
  close_with_hypothesis
```

- `getMainGoal`은 현재 목표를 나타내는 **메타변수**를 가져옵니다. 메타변수는 아직 채우지 않은 항의 자리입니다.
- `getLCtx`는 지역 문맥, 즉 InfoView에서 `⊢` 위에 보이는 가정들입니다.
- `isDefEq`는 두 식이 정의적으로 같은지 검사합니다. 검사 중 메타변수를 채울 수도 있습니다.
- `goal.assign`은 찾은 항으로 자리를 채웁니다.

전술에 버그가 있어도 잘못된 정리가 조용히 통과하지는 않습니다. 전술은 증명 항을 만들 뿐이고, 완성된 항은 커널이 다시 검사하기 때문입니다. 다만 일부러 검사를 우회하는 메타프로그램은 다른 문제입니다. [신뢰하지 않는 증명의 검사](../../01-start/verification/)를 참고하세요.

## 직접 해보기

`trivial_or_omega`라는 전술 매크로를 만들어 `trivial`을 먼저 시도하고, 실패하면 `omega`를 실행하게 하세요. 전술 결합자 `first`를 사용합니다.

<details>
<summary>해설</summary>

``macro "trivial_or_omega" : tactic => `(tactic| first | trivial | omega)``로 정의합니다. `macro`는 `syntax`와 `macro_rules`를 한 줄로 합친 선언입니다.

</details>

[언어 참조 · Notations and Macros](https://lean-lang.org/doc/reference/4.37.1/Notations-and-Macros/) · [Metaprogramming in Lean 4](https://leanprover-community.github.io/lean4-metaprogramming-book/)
