---
title: 타입 매개변수와 의존 타입
description: 암묵 인자, 타입 클래스, Subtype, Fin을 구분합니다.
sidebar:
  order: 2
---

## 타입도 인자로 받기

`α : Type`은 타입을 담는 매개변수입니다. `{α : Type}`은 Lean이 문맥에서 추론할 암묵 인자이고, `[Inhabited α]`는 타입 클래스 탐색으로 찾을 인자입니다. `Inhabited α`는 `α`의 기본 원소를 제공합니다. `@함수`를 쓰면 생략되는 인자까지 명시적으로 줄 수 있습니다.

```lean title="parameters-and-classes.lean"
def headOrDefault {α : Type} [Inhabited α] (xs : List α) : α :=
  match xs with
  | [] => default
  | x :: _ => x

#check @headOrDefault
#eval headOrDefault ([11, 12] : List Nat)
#eval headOrDefault ([] : List Nat)
```

여기서 `[]`만으로는 원소 타입이 정해지지 않습니다. 호출 지점에서 `List Nat`을 지정하면 Lean은 알맞은 `Inhabited Nat` 인스턴스를 찾습니다. `Type`은 `Type 0`의 표기이고, 상위 우주 `Type 1` 등이 있어 타입에 대해서도 층위를 구분합니다. 여기의 예제는 `Type 0`에서 충분합니다.

## 값이 타입을 바꿀 때

`Fin n`은 `n` 미만인 자연수와 범위 증명을 함께 갖는 타입입니다. 예를 들어 `Fin 3`의 가능한 값은 0, 1, 2입니다. `Fin 0`에는 원소가 없습니다. 고정 크기 구조를 다루는 API의 인덱스에 적합합니다.

```lean title="bounded-values.lean"
def channelIndex : Fin 3 := ⟨2, by decide⟩

def sampleAt (xs : Array Nat) (i : Fin xs.size) : Nat :=
  xs[i.val]'i.isLt

#eval sampleAt #[10, 20, 30] channelIndex

def Positive := {n : Nat // 0 < n}
def sensorCount : Positive := ⟨3, by decide⟩

example : 0 < sensorCount.val := sensorCount.property
```

`sampleAt`에서 둘째 인자의 타입은 첫째 인자 `xs`에 **의존**합니다. `xs[i.val]'i.isLt`의 작은따옴표 뒤에는 인덱스 범위에 대한 증명 항이 옵니다. `{n : Nat // 0 < n}`은 값을 조건으로 제한한 부분 타입(subtype)이고, `⟨값, 증명⟩`으로 구성합니다.

| 필요한 조건 | 표현 | 선택했을 때 |
| --- | --- | --- |
| 입력이 런타임에 범위 밖일 수 있음 | `Option α` | 호출자가 실패를 분기로 처리합니다. |
| 입력을 받기 전에 범위를 증명해야 함 | `Fin n` | 호출자가 인덱스와 범위 증명을 제공합니다. |
| 임의의 조건을 갖는 입력 | `{x : α // p x}` | 값과 함께 조건의 증거를 유지합니다. |

## 직접 해보기

마지막 인덱스를 만드는 `lastIndex (n : Nat) : Fin (n + 1)`을 정의하세요.

<details>
<summary>해설</summary>

값은 `n`입니다. `⟨n, Nat.lt_succ_self n⟩`으로 구성할 수 있습니다. `n + 1`이 `Nat.succ n`으로 환원됩니다.

</details>

생성자마다 달라지는 타입 인자는 [인덱스가 있는 귀납 타입](../indexed-families/)에서, 직접 만드는 인스턴스는 [타입 클래스](../type-classes/)에서 다룹니다.

[Programming with Dependent Types](https://lean-lang.org/functional_programming_in_lean/Programming-with-Dependent-Types/)
