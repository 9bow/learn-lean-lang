---
title: 시스템 소프트웨어 검증 · Aeneas
description: Rust에서 Lean으로 변환한 모델과 독립적인 함수 명세를 검증하는 방법입니다.
sidebar:
  order: 5
---

## 도입 맥락 · Rust 함수의 동작을 명세하기

Aeneas는 Rust 프로그램의 지원되는 일부를 Lean 등의 증명 환경으로 옮기는 공개 검증 도구입니다. Charon이 Rust를 LLBC 중간 표현으로 추출하면 Aeneas가 이를 함수형 Lean 코드로 변환합니다. 공개 튜토리얼에서 생성된 정의와 직접 작성하는 정리를 구분해 볼 수 있습니다. Rust의 소유권 규칙은 프로그램을 변환하는 데 활용되며, 원하는 결과를 내거나 특정 입력에서 실패하지 않는다는 성질은 명세와 정리로 작성합니다. 현재 변환 대상은 안전한(safe) Rust의 일부입니다. `unsafe` 코드와 동시성은 아직 지원하지 않으며, 변환되지 않는 외부 함수는 Lean 모델을 직접 작성해야 합니다. [Aeneas 저장소](https://github.com/AeneasVerif/aeneas) · [Rust에서 첫 Lean 증명까지](https://github.com/AeneasVerif/aeneas/blob/main/documentation/getting-started.md)

Aeneas 팀이 공개한 SymCrypt 검증 자료는 ML-KEM 구현에서 Rust를 옮긴 함수에 대해 오류 없이 결과를 내는 조건과 명세와의 관계를 정리하는 과정을 보여 줍니다. 구현의 반복문과 비트 패킹이 수학적 명세와 구조적으로 다를 수 있어, 중간 명세나 불변식을 만들어 연결합니다. 프로젝트에서 정리를 읽을 때는 변환한 함수 이름, 정상 반환 조건, 전제와 연결된 명세 식을 함께 확인하세요. [Aeneas의 SymCrypt 검증 안내](https://github.com/AeneasVerif/aeneas/blob/main/documentation/crypto-verification.md)

## 실행 실습 · 실패할 수 있는 바이트 덧셈

아래 함수는 Rust의 `u8::checked_add`와 같은 규약을 연습하기 위한 수작업 Lean 모델입니다. 입력은 `Fin 256`으로 제한하고, 표현 가능한 범위 안에서는 결과를 반환하며, 범위를 넘으면 `none`을 반환합니다. 출력 성공과 실패를 자연수 합에 관한 독립적인 부등식으로 기술합니다.

```lean title="checked-byte-addition.lean"
namespace ByteExample

abbrev Byte := Fin 256

def checkedAdd (a b : Byte) : Option Byte :=
  if h : a.val + b.val < 256 then
    some ⟨a.val + b.val, h⟩
  else
    none

/-- info: [some 42, none] -/
#guard_msgs in
#eval [checkedAdd 40 2, checkedAdd 250 10].map
  (fun r => r.map (fun byte => byte.val))

theorem checkedAdd_returns (a b : Byte) (h : a.val + b.val < 256) :
    (checkedAdd a b).map (fun byte => byte.val) = some (a.val + b.val) := by
  simp [checkedAdd, h]

theorem checkedAdd_failsExactlyOnOverflow (a b : Byte) :
    checkedAdd a b = none ↔ 256 ≤ a.val + b.val := by
  by_cases h : a.val + b.val < 256
  · have noOverflow : ¬ 256 ≤ a.val + b.val := by omega
    simp [checkedAdd, h, noOverflow]
  · have overflow : 256 ≤ a.val + b.val := by omega
    simp [checkedAdd, h, overflow]

end ByteExample
```

`checkedAdd_returns`는 정상 반환의 값을 확인합니다. `checkedAdd_failsExactlyOnOverflow`는 모든 두 바이트에 대해 실패와 범위 초과의 양방향을 확인합니다. [레지스터 실습](../processor/)처럼 순환하는 명세로 바꾸면 같은 `250 + 10`에서 `4`가 나옵니다. 오버플로에 기대하는 동작이 무엇인지 구현 전에 결정해야 하는 이유입니다. 이 실습이 검증하는 대상은 위의 Lean 함수입니다. Aeneas 프로젝트에 적용하려면 실제 Rust 버전, 변환기, 생성 코드와 외부 함수에 둔 가정을 추적합니다.

[실습 파일 다운로드](../../examples/checked-byte-addition.lean)
