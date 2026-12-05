---
title: 서로 다른 가치 기준과 순위 비교
description: 접근성과 비용 효율을 비교하고 가중치에 따른 순위 변화와 단조성을 검증합니다.
sidebar:
  order: 8
---

## 1단계 · 수치에 들어가는 가치 판단을 정하기

공용 프로그램의 두 지원안을 비교합니다. A안은 접근성 9점, 비용 효율 4점으로 평가했습니다. B안은 접근성 6점, 비용 효율 7점입니다. 두 점수는 가상의 평가표로 이미 산정되었으며 클수록 좋습니다. 접근성 점수를 누구의 접근 경험을 바탕으로 산정했는지와 비용 효율을 어떻게 정의했는지는 별도의 판단입니다.

| 지원안 | 접근성 | 비용 효율 | 접근성에 두 배 가중 | 비용 효율에 두 배 가중 |
| --- | ---: | ---: | ---: | ---: |
| A | 9 | 4 | 22 | 17 |
| B | 6 | 7 | 19 | 20 |

## 2단계 · 가중치를 입력으로 남기기

가중합은 두 평가를 하나의 점수로 바꿉니다. 한 지표의 강점이 다른 지표의 약점을 보상할 수 있다는 가정이 들어갑니다. 최소 접근성처럼 다른 지표로 보상하면 안 되는 조건은 적용할 경우 별도의 적격성 조건으로 만들어야 합니다. 가중치를 자연수로 모델링하므로 음수 가중치를 쓸 수 없습니다.

```lean title="policy-weight-sensitivity.lean"
namespace ProposalRanking

structure Evaluation where
  access : Nat
  efficiency : Nat

structure Weights where
  access : Nat
  efficiency : Nat

def total (w : Weights) (e : Evaluation) : Nat :=
  w.access * e.access + w.efficiency * e.efficiency

def A : Evaluation := ⟨9, 4⟩
def B : Evaluation := ⟨6, 7⟩

/-- info: [(22, 19), (17, 20), (13, 13)] -/
#guard_msgs in
#eval [⟨2, 1⟩, ⟨1, 2⟩, ⟨1, 1⟩].map
  (fun w => (total w A, total w B))

theorem pointwiseImprovement (w : Weights) (p q : Evaluation)
    (ha : p.access ≤ q.access) (he : p.efficiency ≤ q.efficiency) :
    total w p ≤ total w q :=
  Nat.add_le_add (Nat.mul_le_mul_left w.access ha)
    (Nat.mul_le_mul_left w.efficiency he)

theorem whenAIsAhead (w : Weights) :
    total w B < total w A ↔ w.efficiency < w.access := by
  simp only [total, A, B]
  omega

end ProposalRanking
```

## 3단계 · 어떤 성질을 검증했는지 확인하기

`pointwiseImprovement`는 두 점수가 모두 같거나 좋아지면 어떤 가중치에서든 총점이 낮아지지 않음을 증명합니다. 어떤 기준의 가중치가 0이면 그 기준이 좋아져도 총점이 더 높아져야 한다고 주장할 수 없습니다. `whenAIsAhead`는 두 고정된 제안에서 **A가 앞서는 경우가 정확히 언제인지** 보여 줍니다. 점수 차가 `3 × (접근성 가중치 − 효율 가중치)`가 되는 상황을 비교식으로 계산합니다.

같은 점수표에서 두 가중치 선택으로 순위가 뒤집힙니다. 조직 내에 어느 가중치를 쓸지 합의가 없다면 결과의 조건을 함께 공개할 수 있습니다. 동점이 발생하면 재평가, 공동 선정, 보류 중 어떤 절차를 사용할지도 추가 정책입니다.

## 4단계 · 지표를 검토하기

점수표와 기계적 집계를 구분해서 검토합니다. 평가자가 바뀌면 점수가 달라지는지, 누락된 응답을 0으로 처리해도 되는지, 지표의 척도가 서로 비교 가능한지 확인합니다. Lean에서 증명한 단조성은 정해진 점수와 가중치 위의 성질입니다. 측정이 실제 접근성을 반영하는지와 어떤 가중치가 정당한지는 이해관계자 검토와 근거 자료가 필요합니다.

**직접 해보기.** “접근성 7점 미만이면 총점에 관계없이 제외”를 별도 조건으로 추가하세요. 비용 효율을 두 배 중시하는 경우 기존 순위와 결과가 어떻게 달라지는지 설명해 보세요.

[실습 파일 다운로드](../../examples/policy-weight-sensitivity.lean) · [OECD·JRC 복합지표 방법론 안내](https://doi.org/10.1787/9789264043466-en)
