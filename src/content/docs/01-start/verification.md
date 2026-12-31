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

자동화의 신뢰 경계도 확인해야 합니다. 예를 들어 일반적인 `decide`는 결정 절차의 결과를 커널 환원으로 확인할 수 있는 문제에 사용합니다. `native_decide`는 컴파일된 코드로 결정 절차를 실행하고 그 결과를 **새 공리로 추가**합니다. 따라서 컴파일러와 `@[implemented_by]`·`@[extern]` 대체 구현까지 신뢰 범위에 들어갑니다. 사용한 흔적은 `#print axioms`에 `이름._native.native_decide…` 형태로 남습니다. 이 동작은 버전에 따라 달라졌습니다. 4.28까지는 모든 사용이 `Lean.trustCompiler`라는 공통 공리로 표시되었고, 4.29부터 계산마다 별도 공리를 만듭니다. 4.38 시험판부터는 `set_option trustEvalAsAxioms true in`으로 신뢰를 명시하지 않으면 오류가 납니다. 공식 문서의 4.37.1 페이지가 이미 이 새 동작을 설명하지만, 실제 4.37.1에는 아직 이 옵션이 없습니다. [공리와 native_decide](https://lean-lang.org/doc/reference/4.37.1/Axioms/)

## 다른 사람이나 AI가 쓴 증명을 받을 때

`#print axioms`는 정직하게 작성한 코드에서 빠진 증명을 찾는 데 적합합니다. 그러나 Lean 파일은 검사 중에 메타프로그램을 실행할 수 있으므로, 악의적인 코드는 커널 검사를 건너뛴 선언을 환경에 넣을 수도 있습니다. 공식 문서는 검토하지 않은 AI 생성 증명도 이 위험군으로 분류합니다. 상황에 맞춰 검사 강도를 올립니다.

| 상황 | 확인 방법 | 막아 주는 문제 |
| --- | --- | --- |
| 내가 작성 중인 증명 | 편집기 오류와 경고, `lake build` | 타입 오류, 남은 목표 |
| 팀에서 병합할 정리 | `#print axioms`에 표준 공리 세 개만 있는지 확인 | 남은 `sorry`, 추가 공리, 네이티브 계산 |
| 프로젝트 전체 재검사 | `lake check`, 여러 커널로 확인하려면 `lake check --paranoid` | 커널을 거치지 않은 선언, 표준 공리 외의 공리, 한 커널의 구현 오류(`--paranoid`) |
| 신뢰하지 않는 제출물 | 직접 쓴 문제 파일과 제출 파일을 `lake comparator --paranoid`로 비교 | 위 항목과 정리 문장 바꿔치기 |

`lake comparator`는 `sorry`로 비워 둔 **문제 모듈**과 제출된 **풀이 모듈**을 비교합니다. 정리의 문장과 그 안에서 쓰인 정의가 같은지, 허용한 공리만 썼는지, 커널이 증명을 받아들이는지 확인합니다. `lake check`와 `lake comparator`는 Lean 4.35부터 Lake에 포함되었으며, 격리 도구 `bubblewrap`이 필요해 Linux에서 실행합니다. macOS와 Windows에서는 Linux CI나 WSL을 이용하세요. 비교할 모듈과 정리, 허용할 공리는 문제 출제자가 `comparator.json`에 적습니다.

```json
{
  "challenge_module": "Challenge",
  "solution_module": "Solution",
  "theorem_names": ["add_assoc"],
  "permitted_axioms": ["propext", "Quot.sound", "Classical.choice"]
}
```

`lake comparator`의 결론은 다음 조건을 지킬 때만 유효합니다.

- 문제 모듈이 가져오는 모든 모듈, Lake 설정 파일, `lake-manifest.json`과 의존성을 신뢰할 수 있어야 합니다. 제출자에게서 이 파일들을 받지 않습니다.
- 기존 `.lake` 폴더가 없는 깨끗한 상태에서 시작하고, 관리자 권한이 없는 사용자로 실행합니다.

`lake check`는 기본 빌드 대상만 검사하며 `lake-manifest.json`이 있어야 합니다. 비교할 문제가 없으므로 정리 문장이 바뀐 것은 찾지 못합니다. 4.37.1의 `--paranoid`는 기본 커널에 `leanchecker-paranoid`, `lean4lean`, `nanoda`, `con-leche`, `con-ron`을 더해 실행합니다. 4.38 시험판부터는 `lean4lean`과 `nanoda`가 배포판에서 빠집니다. GitHub Actions에서는 `lean-action`의 `lake-check: paranoid` 입력으로 실행할 수 있지만, GitHub 호스팅 러너는 `bubblewrap`에 필요한 사용자 네임스페이스를 제한하므로 먼저 허용해야 합니다. [lean-action 설정 안내](https://github.com/leanprover/lean-action#independent-kernel-checks-with-lake-check)

어떤 도구를 쓰더라도 문제 모듈의 명제가 원래 의도와 맞는지는 사람이 판단합니다. [Lean 증명 검증 안내](https://lean-lang.org/doc/reference/4.37.1/ValidatingProofs/) · [4.37.1의 명령 도움말 소스](https://github.com/leanprover/lean4/blob/v4.37.1/src/lake/Lake/CLI/Help.lean)

## 직접 해보기

정리 `∀ n : Nat, n ≤ n`과 `#eval (3 ≤ 3)`에서 각각 무엇을 확인하는지 설명해 보세요.

<details>
<summary>해설</summary>

앞의 명제를 증명하면 모든 자연수에 대한 반사성을 확보합니다. 뒤의 계산은 구체적 명제 `3 ≤ 3`에 대한 결정 결과를 보여 줍니다. 구체적 사례를 더 검사해도 전칭 명제의 증명 항은 저절로 생기지 않습니다.

</details>

[Lean Language Reference](https://lean-lang.org/doc/reference/4.37.1/) · [Axioms and Computation](https://lean-lang.org/theorem_proving_in_lean4/Axioms-and-Computation/)
