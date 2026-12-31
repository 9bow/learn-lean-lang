---
title: mathlib에서 정리 찾기
description: 필요한 모듈을 가져오고 정의와 정리의 타입을 찾아 활용합니다.
sidebar:
  order: 1
---

## 라이브러리에서 시작하기

mathlib은 Lean 커뮤니티가 관리하는 수학 라이브러리입니다. 대수학, 해석학, 위상수학 등 여러 분야의 정의와 정리를 공유합니다. 예컨대 `ℝ`과 실수의 순서에 관한 보조 정리를 프로젝트마다 새로 만들 필요 없이 가져와 사용할 수 있습니다. [로컬 실습](../../01-start/setup/)에서 라이브러리를 먼저 준비하세요.

```lean title="mathlib-search.lean"
import Mathlib.Basic.Real.Basic

#check add_nonneg
#check mul_nonneg
#check sq_nonneg

example (x y : ℝ) (hx : 0 ≤ x) (hy : 0 ≤ y) :
    0 ≤ x * y + x ^ 2 :=
  add_nonneg (mul_nonneg hx hy) (sq_nonneg x)
```

`add_nonneg`는 두 항이 음이 아닌 경우에 쓸 수 있는 일반적인 보조 정리입니다. Lean은 각 항의 타입을 보고 실수에 필요한 순서·덧셈 관련 타입 클래스 인스턴스를 선택합니다. 같은 이름을 다양한 수 구조에서 쓸 수 있는 이유입니다.

## 모를 때 찾는 순서

1. 목표를 작게 나눕니다. 위 예제의 결론은 두 항의 합이 음이 아니라는 것입니다.
2. 의미를 보존한 상태로 이름 후보를 검색합니다. `nonneg`, `mul`, `sq`처럼 **대상과 관계**를 함께 찾습니다.
3. [mathlib API 문서](https://leanprover-community.github.io/mathlib4_docs/)에서 모듈을 확인하거나, [Loogle](https://loogle.lean-lang.org/)에서 `sq_nonneg` 또는 목표의 형태를 검색합니다.
4. 고정된 버전에서 `#check`로 최종 서명을 확인합니다. 온라인 검색기는 이 프로젝트와 다른 버전을 색인할 수 있습니다.
5. 이름을 알게 되면 작은 `example`에서 적용해 봅니다. 필요한 경우 `have`로 곱과 제곱의 비음수성을 별도로 증명합니다.

`import Mathlib`은 빠르게 탐색할 때 편하지만, 공유할 파일에서는 필요한 모듈만 가져오면 의존 관계가 분명해집니다. 모듈 이름과 정리의 이름 공간은 구분합니다. 파일을 가져왔다고 해서 모든 이름 공간이 자동으로 열리지는 않습니다.

## 직접 해보기

`x y : ℝ`에 대해 `0 ≤ x ^ 2 + y ^ 2`를 증명하세요. 가정을 몇 개 적어야 하는지도 확인하세요.

<details>
<summary>해설</summary>

제곱은 원래 값의 부호와 관계없이 음이 아닙니다. `add_nonneg (sq_nonneg x) (sq_nonneg y)`를 증명 항으로 제출합니다.

</details>

[Mathlib](https://mathlib.org/) · [Mathematics in Lean](https://leanprover-community.github.io/mathematics_in_lean/)
