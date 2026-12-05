---
title: 첫 정리 작성하기
description: 브라우저에서 Lean을 실행하고 자연수 덧셈의 교환법칙을 증명합니다.
sidebar:
  order: 1
---

Lean 4는 함수형 프로그래밍 언어이자 대화형 증명 보조기입니다. 타입 검사를 할 수 있는 언어에서 한 걸음 더 나아가, 함수가 어떤 성질을 만족한다는 명제를 타입으로 표현하고 그 증명을 검사할 수 있습니다. 첫 실습에서는 이미 알려진 정리를 가져와 목표를 닫아 봅니다.

## 브라우저에서 실행하기

[Lean Web Editor](https://live.lean-lang.org/)를 열고 편집기에 아래 코드를 붙여 넣습니다. 우측 InfoView가 보이지 않으면 편집기에서 마지막 줄에 커서를 놓고 InfoView를 엽니다. 웹 에디터에 제공되는 버전은 바뀔 수 있습니다. 이 사이트의 예제 검증 기준은 **Lean 4.19.0**이며, mathlib을 쓰는 예제는 같은 버전의 라이브러리를 사용합니다. 로컬에서 같은 버전을 쓰려면 다음 장을 따르세요.

```lean title="first-proof.lean"
example (a b : Nat) : a + b = b + a := by
  exact Nat.add_comm a b
```

| 코드 | 의미 |
| --- | --- |
| `example` | 이름을 남기지 않는 선언. 연습용 증명에 편리합니다. |
| `(a b : Nat)` | 두 자연수 `a`와 `b`를 임의로 받습니다. |
| `: a + b = b + a` | 증명해야 할 타입, 즉 명제입니다. |
| `:= by` | 우변에 올 증명 항을 전술 모드로 구성합니다. |
| `exact Nat.add_comm a b` | 라이브러리의 교환법칙에 두 인자를 적용한 증명 항으로 현재 목표를 닫습니다. |

## InfoView 읽기

`by` 직후의 목표에는 지역 문맥 `a b : Nat`와 구분선 `⊢` 뒤의 결론 `a + b = b + a`가 표시됩니다. 문맥에는 현재 증명에서 사용할 수 있는 값과 가정이 들어갑니다. 마지막 전술이 성공한 위치에서는 열린 목표가 사라집니다.

`exact` 줄을 잠시 `rfl`로 바꿔 보세요. `rfl`은 양쪽이 정의를 펼쳐 같은 값으로 환원되는 경우에 쓸 수 있습니다. 임의의 `a`와 `b`가 있는 교환법칙은 이 방식으로 닫히지 않습니다. 편집기의 오류와 목표를 읽고 원래 코드로 돌려보세요.

## 이름 붙이기와 조회

`theorem`으로 선언하면 다른 증명에서 이름으로 재사용할 수 있습니다. `#check`는 식 자체를 검사한 뒤 그 타입을 보여 주는 명령입니다.

```lean title="named-theorem.lean"
theorem addSwap (a b : Nat) : a + b = b + a :=
  Nat.add_comm a b

#check addSwap

example : 2 + 7 = 7 + 2 := addSwap 2 7
```

## 직접 해보기

`3 + n = n + 3`을 모든 자연수 `n`에 대해 증명하는 `example`을 작성하세요.

<details>
<summary>해설</summary>

선언에 `(n : Nat)`을 추가하고, `exact Nat.add_comm 3 n`으로 정리의 두 인자를 채웁니다. 먼저 `#check Nat.add_comm`으로 인자 순서와 결론을 확인할 수 있습니다.

</details>

[예제 다운로드](../../examples/first-proof.lean) · [Theorem Proving in Lean 4](https://lean-lang.org/theorem_proving_in_lean4/)
