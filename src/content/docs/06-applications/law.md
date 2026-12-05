---
title: 법률 규칙과 사람의 판단 · LegalLean
description: 세법·이민 규정의 연구 사례를 살펴보고 기본 규칙, 예외, 심사 보류를 구현합니다.
sidebar:
  order: 1
---

## 도입 맥락 · 법률 문장을 실행 가능한 규칙으로 옮기기

**LegalLean은 Lean 4를 사용한 공개 법률 형식화 연구 프로젝트**입니다. 연구진은 미국 연방 세법 `26 U.S.C. § 163(h)`의 주택 관련 이자 공제와 `O-1A` 이민 분류 사례를 모델링했습니다. 명시적으로 계산할 수 있는 요건, 다른 규칙보다 우선하는 예외, 증거의 충분성처럼 판단이 필요한 개념을 한 타입으로 표현하는 것이 목표입니다. 이 사례의 확인 범위는 공개 연구 코드와 모델의 정리입니다. [LegalLean 연구 자료](https://legal-lean.aguilar-pelaez.co.uk/paper.html) · [사례와 검증 기록](https://github.com/edu-ap/legal-lean/blob/main/VERIFICATION.md)

| 연구 사례 | Lean에 표현한 부분 | 법률 검토가 필요한 부분 |
| --- | --- | --- |
| 주택 관련 이자 공제 | 공제 원칙과 예외, 채무의 분류, 시점별 규칙의 우선순위를 코드에 표기 | 주택 해당 여부와 ‘상당한 개량’ 등 문언의 의미, 추가 규정과 실제 증거의 적용 |
| O-1A 이민 분류 | 제출한 자료가 정형화된 기준의 일부를 충족하는지 표현하고, 충족 증거를 다음 단계로 전달 | 증거 전체의 실질적 평가와 최종 판단 |

`IRC163h.lean`의 `IsSubstantialImprovement`는 명제의 이름을 선언합니다. 프로젝트가 이 이름으로 표현한 법적 판단의 기준은 코드만으로 도출되지 않습니다. 모델의 결과 타입인 `FormalisationBoundary`는 계산으로 결론을 낼 수 있는 결과와 사람이 판단할 지점을 구별합니다. 정리 `no_mixed_outcomes`는 세법 사례 평가 함수가 어떤 형태의 결과를 반환하는지를 말합니다. 이는 결정 코드에 관한 정리이므로 모델의 조문 매핑은 별도로 원문과 대조해야 합니다. [세법 사례 소스](https://github.com/edu-ap/legal-lean/blob/main/LegalLean/CaseStudies/IRC163h.lean) · [미국 연방법전 2024년 편찬본](https://www.govinfo.gov/content/pkg/USCODE-2024-title26/html/USCODE-2024-title26-subtitleA-chap1-subchapB-partVI-sec163.htm)

## 실행 실습 · 가상의 수수료 면제 지침

일반 신청 기간을 30일, 재난 예외가 인정된 신청의 기간을 60일로 정합니다. 증빙이 없으면 절차 요건 미충족을, 사건 정보가 확인 중이면 담당자 심사를 반환합니다. 아래 날짜와 요건은 모델링 연습을 위해 만든 가상의 값입니다.

| 입력 | 결과 | 규칙의 우선순위 |
| --- | --- | --- |
| 증빙 없음, 14일 경과 | 거절 | 증빙 요건을 먼저 적용 |
| 증빙 있음, 30일 경과 | 승인 | 일반 기한의 마지막 날 포함 |
| 증빙 있음, 31일 경과, 재난 인정 | 승인 | 재난 예외 적용 |
| 증빙 있음, 31일 경과, 확인 중 | 추가 심사 | 미확인 사실을 판단으로 넘김 |
| 증빙 있음, 61일 경과 | 거절 | 예외 기한도 지남 |

```lean title="legal-review.lean"
namespace WaiverExample

inductive DisasterStatus where
  | confirmed | ruledOut | pending

inductive Outcome where
  | approved | denied | needsReview
  deriving Repr

structure Application where
  elapsedDays : Nat
  hasDocuments : Bool
  disaster : DisasterStatus

def evaluate (a : Application) : Outcome :=
  if !a.hasDocuments then .denied
  else if a.elapsedDays ≤ 30 then .approved
  else if 60 < a.elapsedDays then .denied
  else
    match a.disaster with
    | .confirmed => .approved
    | .ruledOut => .denied
    | .pending => .needsReview

/-- info: [WaiverExample.Outcome.denied, WaiverExample.Outcome.approved, WaiverExample.Outcome.approved, WaiverExample.Outcome.needsReview, WaiverExample.Outcome.denied] -/
#guard_msgs (whitespace := lax) in
#eval [
  evaluate ⟨14, false, .confirmed⟩,
  evaluate ⟨30, true, .ruledOut⟩,
  evaluate ⟨31, true, .confirmed⟩,
  evaluate ⟨31, true, .pending⟩,
  evaluate ⟨61, true, .confirmed⟩
]

theorem missingDocuments (days : Nat) (d : DisasterStatus) :
    evaluate ⟨days, false, d⟩ = .denied := rfl

theorem pendingAfterOrdinaryDeadline (days : Nat)
    (late : ¬ days ≤ 30) (canExtend : ¬ 60 < days) :
    evaluate ⟨days, true, .pending⟩ = .needsReview := by
  simp [evaluate, late, canExtend]

theorem extendedDeadline (days : Nat) (d : DisasterStatus)
    (late : 60 < days) : evaluate ⟨days, true, d⟩ = .denied := by
  have notOrdinary : ¬ days ≤ 30 := by omega
  simp [evaluate, notOrdinary, late]

end WaiverExample
```

변수가 없는 `#eval` 다섯 건은 경계 입력을 검사합니다. 이어지는 정리는 모든 `days`에 적용되며, 일반 기한을 지나 예외 기한 안에 남아 있을 경우 미확인 사건이 승인으로 바뀌지 않음을 검증합니다. `.pending`과 `.ruledOut`을 구분하면 증거를 확인 중인 신청을 거절된 신청과 구별할 수 있습니다.

## 규칙 검토에 적용하는 방법

1. 적용 범위, 조문 버전, 관할, 시행일을 모델의 정의나 데이터에 연결합니다. 위 실습에서 날짜 대신 `elapsedDays`를 받은 것처럼 모델에 위임한 변환을 기록합니다.
2. 규칙 하나마다 원문 근거와 우선순위를 연결합니다. 기한 계산을 바꾸면 30일·31일·60일·61일의 경계와 예외 중첩을 검사합니다.
3. 해석과 사실 판단이 필요한 입력은 `.pending`처럼 타입으로 표현합니다. 결과가 보류라면 실제 시스템에서는 부족한 증거와 검토 주체를 남길 수 있습니다.
4. 법률 검토자는 코드와 독립적으로 조문과 예외의 매핑을 확인합니다. Lean 정리는 승인 함수가 모델의 전제 하에서 수행하는 동작을 확인합니다.

관련 법률 DSL인 **Catala**의 원 논문은 프랑스 가족급여와 미국 자가주택 양도차익 규칙을 실행 가능한 법률 코드로 변환한 연구입니다. 이 사이트에서 다루는 LegalLean과는 도구와 연구 계보가 다릅니다. [Catala 논문](https://arxiv.org/abs/2103.03198)

[실습 파일 다운로드](../../examples/legal-review.lean)
