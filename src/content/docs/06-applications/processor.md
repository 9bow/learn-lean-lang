---
title: 프로세서 명령어와 바이너리 · LNSym
description: Armv8 기계 상태의 형식 모델과 고정 폭 레지스터 검증을 살펴봅니다.
sidebar:
  order: 4
---

## 도입 맥락 · 바이너리의 동작을 검증하기

**LNSym**은 Lean으로 작성한 Armv8 AArch64 명령어 모델과 기호 실행 도구입니다. 포인터와 레지스터, 메모리, 프로그램 카운터, 실행 오류 등 기계 상태를 표현하고, 명령어를 해독한 뒤 상태가 어떻게 바뀌는지 정의합니다. 명령어의 모델을 구현할 때 AArch64 기기에서 테스트하는 공동 시뮬레이션 절차도 제공합니다. [LNSym 저장소](https://github.com/leanprover/LNSym) · [명령어 추가와 검증 절차](https://github.com/leanprover/LNSym/blob/main/doc/add_new_inst.md)

`Proofs/Popcount32.lean`의 `popcount32_sym_meets_spec`은 32비트 값에서 1인 비트 수를 세는 실제 기계어 코드에 대한 정리입니다. 시작 주소, 적재된 프로그램, 스택 정렬, 초기 오류 상태를 전제로 27단계 실행 뒤의 상태를 다룹니다. 오류가 없고 `w0`이 명세 결과와 같으며, 지정된 레지스터와 스택 영역 밖은 변하지 않아야 합니다. 허용된 변경 범위를 명시하는 **프레임 조건** 덕분에 반환값뿐 아니라 다른 상태에 끼친 영향도 검토할 수 있습니다. 마지막 `#print axioms` 출력에는 표준 공리 세 개와 함께 이름에 `_native.bv_decide`가 들어간 공리들이 있습니다. 따라서 이 정리는 커널만이 아니라 `bv_decide`가 실행한 컴파일된 코드도 신뢰합니다. [Popcount32 정리와 공리 출력](https://github.com/leanprover/LNSym/blob/main/Proofs/Popcount32.lean)

## 실행 실습 · 8비트 레지스터 덧셈

LNSym의 프레임 조건을 한 명령어 규모에서 연습해 봅니다. 아래 교육용 기계에서 명령어 `addIntoA`는 두 8비트 레지스터를 더하고 A만 바꿉니다. 별도의 명세는 자연수로 바꾼 두 값의 합을 256으로 나눈 나머지입니다.

```lean title="processor-register-model.lean"
namespace RegisterExample

structure Registers where
  a : BitVec 8
  b : BitVec 8

def addIntoA (s : Registers) : Registers :=
  { s with a := s.a + s.b }

def observe (s : Registers) : Nat × Nat := (s.a.toNat, s.b.toNat)

/-- info: (4, 10) -/
#guard_msgs in
#eval observe (addIntoA ⟨250, 10⟩)

theorem addIntoA_spec (s : Registers) :
    (addIntoA s).a.toNat = (s.a.toNat + s.b.toNat) % 256 ∧
      (addIntoA s).b = s.b := by
  constructor
  · exact BitVec.toNat_add s.a s.b
  · rfl

end RegisterExample
```

`250 + 10`이 자연수에서는 260이지만, 8비트에서는 4로 순환합니다. `addIntoA_spec`의 첫 성분은 이 모듈러 산술을 모든 입력에서 확인하고, 둘째 성분은 B가 보존됨을 확인합니다. 실제 명령어에 적용할 때는 폭, 플래그, 메모리와 오류 조건을 명세에서 다룹니다. ISA 모델이 문서와 실제 하드웨어를 어느 범위까지 대표하는지도 검토해야 합니다.

[실습 파일 다운로드](../../examples/processor-register-model.lean)
