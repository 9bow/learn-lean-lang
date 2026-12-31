---
title: 자동화 전술과 grind
description: simp, omega, grind, bv_decide의 적용 범위와 신뢰하는 대상을 비교합니다.
sidebar:
  order: 7
---

## 어떤 자동화를 먼저 시도할까

| 전술 | 잘 푸는 목표 | 풀지 못할 때 의심할 점 |
| --- | --- | --- |
| `simp` | 정의와 단순화 규칙으로 계산되는 식 | 필요한 정의를 `simp [f]`로 넘겼는가 |
| `omega` | 자연수와 정수의 선형 산술, 상수로 나눈 몫과 나머지 | 변수끼리 곱하는 항이 있는가 |
| `lia` | `omega`와 같은 영역. `grind`의 정수 산술 부분만 사용 | 실수나 비선형 식이 섞였는가 |
| `decide` | 변수 없이 끝까지 계산할 수 있는 명제 | 결정 절차가 커널에서 계산되는가 |
| `grind` | 등식, 분기, 산술, 라이브러리 정리가 섞인 목표 | 귀납이나 증인 선택이 필요한가 |
| `bv_decide` | 고정 폭 비트 벡터와 불리언 | 폭이 구체적인 숫자인가 |
| `exact?`, `apply?` | 이미 라이브러리에 있는 정리 | 필요한 모듈을 가져왔는가 |

`exact?`는 찾은 정리의 이름을 제안합니다. 완성된 파일에는 제안을 붙여 넣어 탐색을 남기지 않습니다.

## simp에 규칙 가르치기

`@[simp]`를 붙인 등식은 이후의 모든 `simp`가 왼쪽에서 오른쪽으로 사용합니다. 새 구조체를 만들었다면 관찰 함수가 각 연산 뒤에 어떤 값을 갖는지 등록해 두는 방식이 효과적입니다.

```lean title="simp-lemmas.lean"
structure Counter where
  value : Nat

namespace Counter

def reset (_ : Counter) : Counter := ⟨0⟩
def tick (c : Counter) : Counter := ⟨c.value + 1⟩

@[simp] theorem value_reset (c : Counter) : c.reset.value = 0 := rfl
@[simp] theorem value_tick (c : Counter) : c.tick.value = c.value + 1 := rfl

example (c : Counter) : c.tick.reset.tick.tick.value = 2 := by simp

end Counter
```

오른쪽이 왼쪽보다 단순한 등식만 등록하세요. `a + b = b + a`처럼 양쪽의 복잡도가 같은 규칙은 정규화 방향을 정하지 못하고, 서로 반대 방향인 두 규칙은 끝없이 반복될 수 있습니다.

## grind가 하는 일

`grind`는 SMT 풀이기에서 아이디어를 얻은 전술입니다. 목표를 부정해 가정에 더한 뒤, 알아낸 사실을 한곳에 모으면서 모순을 찾습니다. 같은 값으로 밝혀진 항을 묶는 합동 폐쇄, 가정의 분기 나누기, 등록된 정리의 적용, 정수 산술과 가환환 계산이 서로 결과를 주고받습니다.

```lean title="grind-tour.lean"
example (f : Nat → Nat) (a b c : Nat) (h₁ : a = b) (h₂ : f b = c) :
    f a = c := by
  grind

example (x y : Int) (h₁ : 2 * x + y = 7) (h₂ : x - y = 2) : x = 3 ∧ y = 1 := by
  grind

def dedupHead : List Nat → List Nat
  | [] => []
  | [x] => [x]
  | x :: y :: rest => if x = y then dedupHead (y :: rest) else x :: dedupHead (y :: rest)

theorem dedupHead_length (xs : List Nat) : (dedupHead xs).length ≤ xs.length := by
  fun_induction dedupHead xs with grind

theorem mem_dedupHead (n : Nat) (xs : List Nat) : n ∈ dedupHead xs ↔ n ∈ xs := by
  fun_induction dedupHead xs with grind
```

첫 예제는 등식 묶기, 둘째는 연립방정식입니다. `dedupHead`의 두 정리는 역할을 나눕니다. **귀납의 구조는 사람이** `fun_induction`으로 정하고, 각 분기에 남은 리스트와 산술 추론은 `grind`가 맡습니다. 이처럼 증명의 핵심 결정과 세부 계산을 구분하면 자동화가 실패했을 때도 어느 분기가 문제인지 찾기 쉽습니다.

`grind`는 귀납을 스스로 시작하지 않습니다. 경우의 수가 폭발하는 조합 문제에도 맞지 않습니다. 실패하면 메시지에 모은 사실과 시도한 분기가 나옵니다. 빠진 사실을 `have`로 추가하거나 `grind [정리이름]`으로 넘겨 보세요.

## 비트 벡터와 신뢰 범위

`bv_decide`는 비트 벡터 명제를 불리언 식으로 바꿔 SAT 풀이기에 넘기고, 풀이기가 돌려준 인증서를 검사합니다.

```lean title="bitvector-automation.lean"
import Std.Tactic.BVDecide

example (x : BitVec 8) : x &&& x = x := by simp

theorem maskThenCombine (x y : BitVec 32) :
    (x &&& y) + (x ||| y) = x + y := by
  bv_decide

#print axioms maskThenCombine
```

마지막 명령의 출력에는 표준 공리와 함께 `maskThenCombine._native.bv_decide…`라는 공리가 나옵니다. 인증서 검사를 컴파일된 코드로 실행했기 때문에 컴파일러도 신뢰 범위에 들어간 것입니다. `simp`, `omega`, `grind`는 커널이 검사할 수 있는 증명 항을 만드는 반면, 이 전술은 신뢰하는 대상이 더 넓습니다. 프로젝트의 허용 공리 정책과 맞는지 확인하세요. 자세한 기준은 [Lean은 무엇을 검증하나](../../01-start/verification/)에 있습니다.

## 직접 해보기

`xs ++ ys = ys → xs = []`를 자연수 리스트에 대해 증명하세요. 먼저 `grind`나 `simp`를 시도하고, 실패하면 길이에 관한 사실을 추가해 보세요.

<details>
<summary>해설</summary>

`simp`에는 이 형태를 직접 다루는 규칙이 있어 `intro h; simpa using h`로 닫힙니다. 규칙이 없었다면 `have := congrArg List.length h`로 길이의 등식을 얻고, `xs`의 길이가 0이라는 사실에서 결론을 끌어냅니다.

</details>

[언어 참조 · The Simplifier](https://lean-lang.org/doc/reference/4.37.1/The-Simplifier/) · [The grind tactic](https://lean-lang.org/doc/reference/4.37.1/The--grind--tactic/)
