---
title: 미확인 사실과 추가 심사
description: 공동체 지원 신청에서 확인되지 않은 사실이 결과를 바꾸는지 증명합니다.
sidebar:
  order: 7
---

## 1단계 · 자료와 해석의 빈칸을 구분하기

가상의 지역 공동체가 활동 공간을 지원합니다. 이 실습의 규칙은 **필수 서류를 접수했고 공동체 이용 조건을 충족하면 승인**입니다. 필수 서류 접수 여부는 확인되었지만, 이용 조건을 충족하는지는 심사 중입니다. 현재 자료를 실제 사실이 거짓이라고 처리하면 부당한 자동 거절이 생길 수 있습니다.

여기서는 확인 중인 조건을 `Bool` 인자로 열어 둡니다. `false`와 `true`는 나중에 나올 수 있는 두 판정입니다. 어느 판정이 실제 사건에 맞는지는 담당자가 증거를 검토해 판단합니다.

## 2단계 · 판정에 필요한 정보가 확정되었을 때의 함수

`decideAfterReview`는 서류 상태와 심사 결과를 모두 받습니다. 반환하는 `Bool`에서 `true`는 승인, `false`는 거절입니다. `triage`는 같은 입력에 심사 결과를 두 가지로 가정했을 때 동일한 결정이 나오면 그 결정을 사용하고, 결과가 갈리면 추가 심사로 보냅니다.

```lean title="unresolved-evidence.lean"
namespace CommunityUse

inductive Triage where
  | approve | deny | needsReview
  deriving Repr

def decideAfterReview (filed meetsUseCondition : Bool) : Bool :=
  filed && meetsUseCondition

def triage (filed : Bool) : Triage :=
  match decideAfterReview filed false, decideAfterReview filed true with
  | true, true => .approve
  | false, false => .deny
  | _, _ => .needsReview

def UniformDecision (filed : Bool) : Prop :=
  ∃ outcome : Bool, ∀ assessment : Bool, decideAfterReview filed assessment = outcome

/-- info: [CommunityUse.Triage.deny, CommunityUse.Triage.needsReview] -/
#guard_msgs in
#eval [false, true].map triage

theorem noFilingStable : UniformDecision false := by
  refine ⟨false, ?_⟩
  intro assessment
  rfl

theorem filedNeedsAssessment : ¬ UniformDecision true := by
  intro ⟨outcome, stable⟩
  have rejected : false = outcome := stable false
  have approved : true = outcome := stable true
  have both : false = true := rejected.trans approved.symm
  cases both

end CommunityUse
```

## 3단계 · 두 정리의 이유를 설명하기

| 서류 접수 | 판정이 거짓일 때 | 판정이 참일 때 | 현 단계 결과 |
| --- | --- | --- | --- |
| 없음 | 거절 | 거절 | 이 규칙에서는 추가 판정이 결론을 바꾸지 못합니다. |
| 있음 | 거절 | 승인 | 이용 조건에 대한 판정이 필요합니다. |

`noFilingStable`은 결과가 언제나 거절이라는 증인 `false`를 제시합니다. `filedNeedsAssessment`는 두 입력을 대입해 같은 결과가 `false`이면서 `true`여야 한다는 모순을 만듭니다. 막연히 “불확실하다”고 표시하는 대신, 미확인 사실이 결정에 영향을 미친다는 근거를 보여 줍니다. 판정이 세 가지라면 열거형으로 모델링할 수 있고, 허용 가능한 판정에 제약이 있다면 전칭 명제에 그 제약을 넣습니다.

## 4단계 · 운영 절차와 연결하기

실제 지원 절차에서 서류 미제출 시 보완 기간을 줘야 한다면 위의 `deny` 분기를 바꿔야 합니다. 서류의 존재 자체가 불확실하면 접수 상태에도 확인 중을 둡니다. 결과와 함께 어떤 자료가 부족한지, 최종 판단자가 누구인지, 재검토가 가능한지 남기면 사람이 결정을 점검할 수 있습니다.

**직접 해보기.** “보완 기간 중인 요청은 즉시 거절할 수 없다”는 규칙을 추가한다면 입력에 어떤 필드가 필요하고, 어느 행의 결과가 바뀔까요? 먼저 표를 고친 뒤 타입과 정리를 바꿔 보세요.

## 추가 실습 · 사실이 같아도 기준 해석이 갈릴 때

횟수가 이미 2회로 확인됐지만, 지침의 “정기적 이용”을 기간당 2회로 볼지 4회로 볼지 합의하지 못했다고 가정합니다. 앞의 실습처럼 자료를 더 요구해도 해석의 차이는 해결되지 않습니다. 이번에는 판정 값을 입력하는 대신 **경쟁하는 기준 자체**를 입력합니다. 두 기준은 차이를 연습하기 위해 만든 가정입니다.

```lean title="competing-interpretations.lean"
namespace InterpretationExample

inductive Reading where
  | twoSessions | fourSessions

def threshold : Reading → Nat
  | .twoSessions => 2
  | .fourSessions => 4

def qualifies (r : Reading) (sessions : Nat) : Bool :=
  decide (threshold r ≤ sessions)

/-- info: [(false, false), (true, false), (true, true)] -/
#guard_msgs in
#eval [1, 2, 4].map
  (fun n => (qualifies .twoSessions n, qualifies .fourSessions n))

theorem disagreeInBetween (n : Nat) (atLeastTwo : 2 ≤ n) (underFour : n < 4) :
    qualifies .twoSessions n = true ∧ qualifies .fourSessions n = false := by
  have notFour : ¬ 4 ≤ n := by omega
  simp [qualifies, threshold, atLeastTwo, notFour]

theorem bothAcceptAtFour (n : Nat) (h : 4 ≤ n) :
    qualifies .twoSessions n = true ∧ qualifies .fourSessions n = true := by
  have two : 2 ≤ n := by omega
  simp [qualifies, threshold, two, h]

end InterpretationExample
```

두 해석은 2회나 3회에서 결과를 바꿉니다. 4회 이상은 어느 해석을 적용해도 통과합니다. 어느 해석을 채택할지는 지침의 취지와 결정 권한에 따라 별도로 기록합니다. 기준별 결과, 실제 채택한 기준, 해석에 사용한 근거를 함께 남기면 이후 기준 변경 때 영향 받는 사례를 찾을 수 있습니다.

[실습 파일 다운로드](../../examples/unresolved-evidence.lean) · [해석 비교 파일 다운로드](../../examples/competing-interpretations.lean) · [실제 법률 형식화 사례](../law/)
