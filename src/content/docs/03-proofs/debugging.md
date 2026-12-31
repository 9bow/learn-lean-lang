---
title: 막힌 증명 진단하기
description: show, change, refine, simp only와 funext로 목표를 읽고 작은 근거를 연결합니다.
sidebar:
  order: 5
---

## 목표의 모양을 먼저 확인하기

| InfoView에서 보이는 상태 | 확인할 내용 | 시도할 방법 |
| --- | --- | --- |
| 좌우가 비슷하지만 `rfl`이 실패함 | 계산만으로 같아지는가, 성질을 써야 하는가 | 정의적 등식은 `change`로 확인하고 수학적 등식은 `rw`나 보조 정리를 사용합니다. |
| `exact`의 항이 기대 타입과 다름 | 인자 순서, 등식 방향, 암묵적 형 변환 | `#check`로 서명을 확인하고 `.symm`, `show`, 타입 표기로 의미를 고정합니다. |
| 필요한 정리를 알고 하위 목표가 여러 개임 | 어떤 전제를 바깥에서 제공해야 하는가 | `refine 정리 ?_ …`로 채울 부분을 명시합니다. |
| `simp` 뒤에도 목표가 남음 | 규칙의 방향, 펼쳐지지 않은 정의, 조건부 규칙의 전제 | 남은 식을 본 뒤 `simp [정의]`, `simp only [규칙]`이나 중간 `have`를 사용합니다. |
| 함수끼리 같아야 함 | 같은 입력을 넣었을 때 같은 결과인가 | `funext x`로 점별 등식으로 바꿉니다. |

## 계산으로 드러나는 부분과 보조 정리

다음 예제는 두 함수가 동일하다는 것을 보입니다. `funext` 직후 목표는 특정 입력 `n`에서의 등식입니다. `change`의 새 목표는 기존 목표와 정의적으로 같아야 하고, `Nat.add_comm`은 그 뒤에 남은 덧셈 교환법칙을 제공합니다.

```lean title="function-extensionality.lean"
def addOnLeft (n : Nat) : Nat := 2 + n
def addOnRight (n : Nat) : Nat := n + 2

theorem sameFunction : addOnLeft = addOnRight := by
  funext n
  change 2 + n = n + 2
  exact Nat.add_comm 2 n

theorem upperByTwoSteps (a b c : Nat) (hab : a ≤ b) (hbc : b ≤ c) :
    a ≤ c := by
  refine Nat.le_trans hab ?_
  exact hbc

#print axioms sameFunction
```

`change` 줄의 좌변과 우변을 임의로 바꿀 수 없습니다. 예를 들어 `2 + n`을 `n + 2`로 바꾸는 일은 이 상황에서 커널 환원으로 해결되지 않습니다. `refine`의 `?_`는 아직 증명하지 못한 부분에 하위 목표를 남깁니다. 위 증명에서 `hab`가 첫 전제를 채우므로 `b ≤ c`만 남습니다.

## 단순화와 다시 쓰기의 근거 정하기

`rw`는 지정한 등식을 방향에 맞춰 적용하고, `simp`는 여러 규칙을 반복 적용해 식을 단순화합니다. 같은 정리를 팀에서 유지보수한다면 `simp only`의 목록으로 필요한 규칙을 드러낼 수 있습니다. `simpa … using`은 목표와 제공한 항의 타입을 간략화한 뒤 일치하는지 검사합니다.

```lean title="rewrite-and-simplify.lean"
def remaining (xs : List Nat) : Nat := (xs ++ []).length + 0

theorem remaining_eq (xs : List Nat) : remaining xs = xs.length := by
  simp only [remaining, List.append_nil, Nat.add_zero]

theorem lengthAfterBoth (xs ys : List Nat) (h : xs.length = ys.length) :
    remaining xs = remaining ys := by
  simpa only [remaining_eq] using h
```

`simp only`로 처리되지 않는 목표는 그 자리의 InfoView에서 확인할 수 있습니다. 잘 알려진 결론을 `exact?` 또는 `apply?`로 탐색할 수도 있습니다. 제안이 나오면 고정 버전에서 이름과 타입을 읽고 검증한 뒤 채택하세요. 라이브러리에서 정리를 찾는 순서는 [mathlib 검색](../../04-math/mathlib/)에서 이어집니다.

## 직접 해보기

`remaining_eq`에서 `List.append_nil`을 빼면 어떤 식이 남을지 예상한 후 편집기에서 확인하세요. `simp only` 대신 `unfold remaining`을 쓰고 나머지를 `rw`로 닫는 풀이도 만들어 보세요.

[Lean 4.37.1 전술 참조](https://lean-lang.org/doc/reference/4.37.1/Tactic-Proofs/Tactic-Reference/)
