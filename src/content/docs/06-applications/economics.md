---
title: 경제학과 게임 이론 · MathEconLib
description: 전략적 상호작용을 형식화하고 유한 게임에서 균형을 검증합니다.
sidebar:
  order: 6
---

## 연구 맥락 · 게임의 가정과 결과를 명시하기

**MathEconLib**은 Lean 4와 mathlib 위에서 경제학 연구에 필요한 정의와 정리를 구축하는 공개 프로젝트입니다. 게임 이론 부분은 전략형 게임, 순수·혼합 전략의 내시 균형과 같은 개념을 라이브러리로 제공합니다. 프로젝트의 소개에서는 행동 집합을 다른 표현으로 옮길 때 균형을 다루는 결과를 예로 듭니다. 이러한 정리를 사용하면 새 모델의 전제와 기존 라이브러리가 요구하는 조건을 타입 수준에서 비교할 수 있습니다. 확인된 활용 형태는 연구용 형식화 라이브러리입니다. [MathEconLib 프로젝트](https://mathecon.dev/) · [모듈과 연구 범위](https://github.com/matheconlib/matheconlib)

## 실행 실습 · 두 참여자의 순수전략 균형

각 참여자는 협력과 배신 중 하나를 택합니다. 아래의 대칭 게임에서 두 참여자 모두 협력하면 각 보수는 3, 둘 다 배신하면 1입니다. 한 명만 배신하면 배신자의 보수는 5, 협력자의 보수는 0입니다. 각 참여자에 대해 상대의 선택을 고정한 채 자기 선택만 바꿀 때 보수가 좋아지는지 확인합니다.

```lean title="game-equilibrium.lean"
namespace GameExample

inductive Move where
  | cooperate | defect

def payoff (own other : Move) : Nat :=
  match own, other with
  | .cooperate, .cooperate => 3
  | .cooperate, .defect => 0
  | .defect, .cooperate => 5
  | .defect, .defect => 1

def IsNash (first second : Move) : Prop :=
  (∀ alternative, payoff alternative second ≤ payoff first second) ∧
  (∀ alternative, payoff alternative first ≤ payoff second first)

/-- info: [(3, 3), (5, 0), (1, 1)] -/
#guard_msgs in
#eval [
  (payoff .cooperate .cooperate, payoff .cooperate .cooperate),
  (payoff .defect .cooperate, payoff .cooperate .defect),
  (payoff .defect .defect, payoff .defect .defect)
]

theorem defectDominates (other : Move) :
    payoff .cooperate other < payoff .defect other := by
  cases other <;> decide

theorem mutualDefectionIsNash : IsNash .defect .defect := by
  constructor
  · intro alternative
    cases alternative <;> decide
  · intro alternative
    cases alternative <;> decide

theorem mutualCooperationIsNotNash : ¬ IsNash .cooperate .cooperate := by
  intro h
  have noGain := h.1 .defect
  exact (by decide : ¬ (5 : Nat) ≤ 3) noGain

end GameExample
```

`defectDominates`는 상대의 선택과 무관하게, 위 보수표에서 협력보다 배신의 보수가 높음을 증명합니다. `mutualDefectionIsNash`에서는 어느 한 참여자도 단독으로 이동해 더 큰 보수를 얻을 수 없습니다. 서로 협력할 때 보수 합이 더 크더라도 각자의 단독 행동에서는 이탈 유인이 있으므로 `mutualCooperationIsNotNash`가 성립합니다. 반복 게임이나 서로 다른 보수표를 분석하려면 명세부터 바뀝니다. 시장 데이터에 대한 실증적 주장은 그 모델에 추가로 연결해야 합니다.

[실습 파일 다운로드](../../examples/game-equilibrium.lean)
