---
title: Lean은 무엇을 검증하나
description: 명제, 증명 항, elaborator, 커널과 공리의 역할을 구분합니다.
sidebar:
  order: 3
---

## 명제에서 커널까지

1. **정식화**. 자연어의 주장을 Lean 명제로 옮깁니다. 수의 범위, 전제, 결론을 정합니다.
2. **파싱과 정교화(elaboration)**. Lean이 구문을 읽고 표기, 생략된 인자, 타입 클래스, 형 변환 등을 해석해 핵심 언어의 항을 만듭니다.
3. **증명 항 구성**. 직접 항을 적거나 `by`에서 전술을 실행합니다. 전술은 목표를 풀거나 하위 목표를 만들고 그 과정에서 증명 항을 구성합니다.
4. **커널 검사**. 커널은 제출된 증명 항의 타입이 선언된 명제인지를 검사합니다. `exact`와 `simp`가 같은 목표를 닫더라도 생성하는 항은 다를 수 있습니다.

커널이 받아들인 증명은 Lean의 논리와 사용한 공리, 정의, 이전 정리에 상대적입니다. 검증 범위를 확인하려면 **정리의 문장**과 **공리 의존성**을 함께 읽습니다. Lean으로 정교화된 명제가 사람이 의도한 요구나 수학 정리와 일치하는지는 별도로 검토합니다. 예를 들어 입력 타입을 `Nat`으로 두면 음수는 정리의 범위에서 빠집니다. 모순된 가정은 정리를 공허하게 만들 수 있습니다. [명세를 검토하는 절차](../../05-verification/cases/)에서 이 문제를 더 다룹니다.

## 계산, 테스트, 증명

| 형태 | 예 | 유효 범위 |
| --- | --- | --- |
| 실행 | `#eval f 3` | 입력 3에서 계산한 결과 |
| 실행 결과 대조 | 입력 0, 1, 100을 테스트 | 실행한 입력과 관찰한 결과 |
| 전칭 정리 | `∀ n : Nat, f n = n + 1` | 정의와 전제 아래 명시된 모든 자연수 |

```lean title="checking-scope.lean"
def nextCount (n : Nat) : Nat := n + 1

/-- info: 4 -/
#guard_msgs in
#eval nextCount 3

theorem nextCount_positive (n : Nat) : 0 < nextCount n :=
  Nat.zero_lt_succ n

#print axioms nextCount_positive
```

`#guard_msgs in`은 다음 명령의 메시지가 주석에 적힌 기대 결과와 일치하는지 검사합니다. 여기서는 특정 입력의 출력이 `4`임을 확인합니다. `nextCount_positive`는 모든 입력을 다룹니다.

## 공리와 신뢰 범위

`#print axioms 이름`으로 정리가 전이적으로 의존하는 공리를 확인합니다. `propext`(명제 외연성), `Quot.sound`(몫 타입 관련), `Classical.choice`(선택 공리)는 Lean에서 정리를 전개할 때 나올 수 있습니다. 공리 목록을 읽을 때는 연구나 프로젝트가 허용하는 전제를 기준으로 판단합니다.

`sorry`는 작성 중인 증명 자리를 채우며 일반적으로 경고와 함께 `sorryAx` 의존성을 남깁니다. 명세 실험에는 편리하지만 완료된 검증을 보고할 때는 제거합니다. 새 `axiom` 선언으로 증명해야 할 결론을 가정하면 검증의 범위가 달라집니다. 이 사이트는 예제를 검사할 때 경고를 오류로 취급합니다.

자동화의 신뢰 경계도 확인해야 합니다. 예를 들어 일반적인 `decide`는 결정 절차의 결과를 커널 환원으로 확인할 수 있는 문제에 사용합니다. `native_decide`는 컴파일된 코드로 결정 절차를 실행합니다. Lean 4.19.0의 `native_decide`는 `Lean.ofReduceBool`을 사용하므로 컴파일러에서 계산한 결과까지 신뢰 범위에 들어갑니다. `#print axioms`로 실제 의존성을 확인하고, 다른 Lean 버전에서 같은 이름으로 제공되는 전술은 그 버전의 문서를 확인하세요. [Lean 4.19.0 구현](https://github.com/leanprover/lean4/blob/v4.19.0/src/Lean/Elab/Tactic/ElabTerm.lean)

## 직접 해보기

정리 `∀ n : Nat, n ≤ n`과 `#eval (3 ≤ 3)`에서 각각 무엇을 확인하는지 설명해 보세요.

<details>
<summary>해설</summary>

앞의 명제를 증명하면 모든 자연수에 대한 반사성을 확보합니다. 뒤의 계산은 구체적 명제 `3 ≤ 3`에 대한 결정 결과를 보여 줍니다. 구체적 사례를 더 검사해도 전칭 명제의 증명 항은 저절로 생기지 않습니다.

</details>

[Lean Language Reference](https://lean-lang.org/doc/reference/4.19.0/) · [Axioms and Computation](https://lean-lang.org/theorem_proving_in_lean4/Axioms-and-Computation/)
