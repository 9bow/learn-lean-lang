---
title: 클라우드 접근 제어 · AWS Cedar
description: 실행 가능한 Lean 명세, 차등 테스트와 금지 우선 정책을 살펴봅니다.
sidebar:
  order: 3
---

## 도입 맥락 · 인증된 주체에게 작업 권한이 있는가

Cedar는 Amazon Verified Permissions 등에 쓰이는 접근 제어 정책 언어입니다. 요청은 주체(principal), 작업(action), 리소스(resource), 문맥(context)으로 구성됩니다. Cedar 평가기는 정책에서 요청에 적용되는 허용과 금지를 모아 결정을 냅니다. 만족된 금지 정책이 하나라도 있으면 `Deny`, 금지가 없고 허용이 있으면 `Allow`, 어느 쪽도 없으면 `Deny`입니다. Cedar는 개별 정책의 평가 오류를 진단으로 보고하고 해당 정책을 결정 합성에서 제외합니다. [Cedar 결정 알고리즘](https://docs.cedarpolicy.com/auth/authorization.html)

## 팀은 Lean을 어디에 사용했나

AWS 개발팀은 정책 평가기와 검증기 등 구성 요소를 Lean 함수로 모델링하고, 이 함수에 대해 성질을 증명합니다. 예를 들어 요청과 데이터가 스키마 전제를 만족할 때 검증기가 허용한 정책의 평가 중 타입 오류가 생기지 않는다는 성질을 증명합니다. 존재하지 않는 엔터티, 확장 함수, 산술 범위에 관한 오류는 이 보장에서 제외됩니다. 실행 가능한 모델과 Rust 구현에 동일한 정책·요청·데이터를 넣고 결과를 비교하는 차등 테스트로 두 구현 사이의 불일치를 찾습니다. Lean 모델의 정리와 차등 테스트는 서로 다른 질문에 답합니다. 하나는 명세의 보편적 성질이고, 다른 하나는 선택한 입력에서 구현이 명세와 일치하는지입니다. [AWS 개발 사례](https://aws.amazon.com/blogs/opensource/lean-into-verified-software-development/) · [Cedar 명세와 차등 테스트 코드](https://github.com/cedar-policy/cedar-spec) · [증명된 성질 목록](https://github.com/cedar-policy/cedar-spec/blob/main/cedar-lean/README.md)

## 실행 실습 · 문서 읽기 권한

편집자는 문서 읽기가 허용됩니다. 문서가 동결 상태이면 읽기를 금지합니다. 실습에서는 평가가 끝난 각 정책의 참·거짓만 합성합니다. 실제 Cedar 모델은 요청 구조, 엔터티 데이터, 진단 정보와 정책 평가 오류도 처리합니다.

```lean title="cedar-policy-model.lean"
namespace PolicyExample

inductive Effect where
  | permit | forbid

structure EvaluatedPolicy where
  effect : Effect
  satisfied : Bool

def isPermit (p : EvaluatedPolicy) : Bool :=
  match p.effect with
  | .permit => p.satisfied
  | .forbid => false

def isForbid (p : EvaluatedPolicy) : Bool :=
  match p.effect with
  | .permit => false
  | .forbid => p.satisfied

def allow (policies : List EvaluatedPolicy) : Bool :=
  !policies.any isForbid && policies.any isPermit

def readDocument (editor frozen : Bool) : Bool :=
  allow [⟨.permit, editor⟩, ⟨.forbid, frozen⟩]

/-- info: [false, true, false] -/
#guard_msgs in
#eval [readDocument false false, readDocument true false, readDocument true true]

theorem implicitDeny : allow [] = false := rfl

theorem forbidOverrides
    (policies : List EvaluatedPolicy)
    (h : policies.any isForbid = true) : allow policies = false := by
  simp [allow, h]

theorem readFrozen (editor : Bool) : readDocument editor true = false := by
  cases editor <;> rfl

end PolicyExample
```

`forbidOverrides`는 입력 정책 수와 관계없이 적용되는 금지가 있으면 결과가 거절임을 증명합니다. 코드의 `allow`를 첫 번째 일치 정책만 따르는 함수로 바꾸면, 앞의 허용과 뒤의 금지가 동시에 적용될 때 결과가 달라집니다. 같은 입력을 모델과 운영 코드에 주는 차등 테스트를 설계할 때 이 순서를 경계 사례로 사용할 수 있습니다.

[실습 파일 다운로드](../../examples/cedar-policy-model.lean)
