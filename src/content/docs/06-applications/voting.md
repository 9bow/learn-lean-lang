---
title: 절차 원칙의 충돌과 동점 처리
description: 두 사람의 선택에 대해 익명성, 중립성, 단일 결과의 양립 가능성을 살펴봅니다.
sidebar:
  order: 9
---

## 1단계 · 공정하다는 말의 뜻을 명시하기

동아리 회의에서 두 위원이 두 안 중 하나를 택합니다. 각 위원이 한 표를 내고, 소프트웨어는 결과를 반환합니다. 이 문제에서는 ‘공정하다’를 다음처럼 구체화합니다.

- **익명성**. 두 위원의 입력 순서를 바꿔도 선택 결과가 같습니다.
- **중립성**. 입력에서 두 안의 이름을 맞바꾸면 결과의 안도 맞바뀝니다.
- **단일 결과**. 투표가 갈렸을 때도 반드시 두 안 중 하나를 결정적으로 반환합니다.

이 원칙들은 합의해야 하는 요구사항입니다. 원칙이 적용되는 입력 범위도 중요합니다. 여기서는 두 표의 모든 조합을 허용합니다.

## 2단계 · 원칙을 전칭 명제로 적기

`Choice → Choice → Choice`에서 처음 두 값은 두 위원의 표, 마지막 값은 선택된 안입니다. `swap`은 `east`와 `west`를 맞바꿉니다. 두 표가 갈렸다면 입력의 순서를 바꾸는 행동과 안의 이름을 바꾸는 행동은 같은 입력을 만듭니다. 익명성은 결과가 유지된다고 하고, 중립성은 결과가 뒤집혀야 한다고 합니다.

```lean title="voting-principles.lean"
namespace Committee

inductive Choice where
  | east | west
  deriving Repr

def swap : Choice → Choice
  | .east => .west
  | .west => .east

def Anonymous (rule : Choice → Choice → Choice) : Prop :=
  ∀ a b, rule a b = rule b a

def Neutral (rule : Choice → Choice → Choice) : Prop :=
  ∀ a b, rule (swap a) (swap b) = swap (rule a b)

theorem noAnonymousNeutralWinner (rule : Choice → Choice → Choice)
    (a : Anonymous rule) (n : Neutral rule) : False := by
  have fixed : rule .east .west = swap (rule .east .west) := calc
    rule .east .west = rule .west .east := a .east .west
    _ = swap (rule .east .west) := n .east .west
  cases result : rule .east .west <;> simp [result, swap] at fixed

end Committee
```

## 3단계 · 충돌을 해결할 절차를 선택하기

위 정리는 두 후보와 두 표, 결정적 단일 결과라는 범위에서 성립합니다. 회의에서는 동점을 기록하고 추가 토의를 하거나, 합의한 기준을 공개하거나, 무작위 절차를 도입할 수 있습니다. 무작위 절차의 중립성을 말하려면 여기서 사용한 결정 함수 대신 결과의 확률 분포에 맞는 명세가 필요합니다.

아래에서는 `Option Choice`로 범위를 넓혀 `none`을 동점으로 정의합니다. 안을 맞바꿔도 동점은 그대로입니다. 그러면 익명성과 중립성을 함께 만족시킬 수 있습니다. 1952년 May의 정리도 결과에 무차별(동점)을 포함합니다. 이 정리는 두 대안에서 항상 결과가 정해지고, 익명성과 중립성을 지키며, 한 표의 변화에 양의 방향으로 반응하는 규칙이 단순 다수결뿐임을 보입니다.

```lean title="voting-with-tie.lean"
namespace CommitteeWithTie

inductive Choice where
  | east | west
  deriving Repr

def swap : Choice → Choice
  | .east => .west
  | .west => .east

def tally : Choice → Choice → Option Choice
  | .east, .east => some .east
  | .west, .west => some .west
  | _, _ => none

theorem tally_anonymous (x y : Choice) : tally x y = tally y x := by
  cases x <;> cases y <;> rfl

theorem tally_neutral (x y : Choice) :
    tally (swap x) (swap y) = (tally x y).map swap := by
  cases x <;> cases y <;> rfl

/-- info: [some (CommitteeWithTie.Choice.east), none] -/
#guard_msgs in
#eval [tally .east .east, tally .east .west]

end CommitteeWithTie
```

## 4단계 · 결과가 뒷받침하는 의사결정 말하기

이 증명에서 공정성은 입력 순서와 후보 이름을 바꾸었을 때의 결과로 한정됩니다. 위원의 참여 기회, 안건이 후보가 되는 방식, 과반수 기준, 실질적 대표성을 다루려면 별도의 명세가 필요합니다. 두 원칙이 필요한 이유와 동점 이후 누가 어떻게 결정하는지를 회의 규칙에 명시할 수 있습니다.

**직접 해보기.** “동점이면 무조건 `east`를 택한다”는 함수를 만들어 보세요. 입력 순서를 바꾸는 경우와 후보 이름을 맞바꾸는 경우를 각각 검사하고, 어느 원칙에 대한 반례가 나오는지 확인합니다.

[충돌 증명 파일](../../examples/voting-principles.lean) · [동점 처리 파일](../../examples/voting-with-tie.lean) · [Kenneth O. May의 다수결 원 논문](https://www.eecs.harvard.edu/cs286r/courses/fall11/papers/May52.pdf)
