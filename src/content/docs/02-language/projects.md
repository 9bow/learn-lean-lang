---
title: 모듈, 이름 공간, Lake 프로젝트
description: 파일을 나누고 import와 namespace를 구분하며 라이브러리와 실행 파일을 만듭니다.
sidebar:
  order: 8
---

## 파일과 선언의 이름은 별개다

Lean의 모듈은 소스 파일에 대응합니다. 프로젝트에서 모듈 `SampleCheck.Basic`의 파일 경로는 일반적으로 `SampleCheck/Basic.lean`입니다. `import SampleCheck.Basic`은 이 모듈의 선언을 가져옵니다. 파일 내부의 `namespace SampleCheck`는 그 안에 새로 정의한 이름에 `SampleCheck.`를 붙입니다. 가져온 모듈과 선언이 속한 이름 공간이 같을 필요는 없습니다.

`open SampleCheck`는 해당 범위에서 전체 이름을 줄여 쓸 수 있게 합니다. `open scoped`는 지정한 범위에서 선언된 표기나 인스턴스를 활성화하는 데 씁니다. `section`은 변수와 설정의 범위를 정하며, 선언이 실제로 사용하는 매개변수는 필요한 형태로 선언에 반영됩니다.

```lean title="namespace-and-section.lean"
namespace SampleCheck

section
variable {α : Type}

def duplicate (x : α) : List α := [x, x]

theorem duplicate_length (x : α) : (duplicate x).length = 2 := rfl
end

end SampleCheck

#check @SampleCheck.duplicate_length

open SampleCheck in
example : (duplicate "sample").length = 2 := duplicate_length "sample"
```

`open SampleCheck in`은 다음 명령 하나에 범위를 한정합니다. `#check @SampleCheck.duplicate_length`에서 `α`가 정리의 인자로 일반화된 것도 확인하세요.

## 작은 라이브러리 만들기

다음 명령은 새 디렉터리를 만듭니다. 기존 프로젝트 밖의 작업 폴더에서 실행하세요. `lib`는 라이브러리 프로젝트 템플릿입니다.

```bash
lake +leanprover/lean4:v4.37.1 new SampleCheck lib
cd SampleCheck
lake build
```

`namespace-and-section.lean`의 소스를 `SampleCheck/Basic.lean`에 저장하고, 최상위 `SampleCheck.lean`이 `import SampleCheck.Basic`을 포함하는지 확인합니다. 파일에 사용자가 따로 쓴 코드가 있다면 보존하세요.

```bash
lake build
lake env lean SampleCheck.lean
```

이제 `Consumer.lean`을 새로 만들어 `import SampleCheck`를 쓰면 라이브러리를 사용하는 쪽을 시험할 수 있습니다. `lake env lean Consumer.lean`은 Lake의 검색 경로를 사용합니다. 가져올 모듈에 해당하는 `.olean`이 없다면 먼저 `lake build`로 라이브러리를 빌드합니다.

## 실행 파일 만들기

템플릿 이름을 생략하고 `lake new greeter`를 실행하면 라이브러리와 실행 파일이 함께 있는 프로젝트가 만들어집니다. 실행 파일의 시작점은 최상위 `main`입니다. 명령행 인자를 받으려면 `List String → IO UInt32` 타입을 사용합니다. 돌려준 값이 프로세스의 종료 코드가 됩니다. `Main.lean`을 다음처럼 바꿔 보세요.

```lean title="sum-arguments.lean"
def parseAll (args : List String) : Except String (List Nat) :=
  args.mapM fun text =>
    match text.toNat? with
    | some n => .ok n
    | none => .error s!"자연수가 아닙니다: {text}"

def main (args : List String) : IO UInt32 := do
  match parseAll args with
  | .ok numbers =>
    IO.println s!"합계: {numbers.sum}"
    return 0
  | .error message =>
    IO.eprintln message
    return 1

/--
info: 합계: 12
---
info: 0
-/
#guard_msgs in
#eval main ["3", "4", "5"]
```

`lake exe greeter 3 4 5`는 빌드한 뒤 프로그램을 실행해 `합계: 12`를 출력합니다. `3 x`를 넘기면 오류 메시지를 표준 오류로 보내고 종료 코드 1을 돌려줍니다. 실패할 수 있는 해석은 순수 함수 `parseAll`에, 출력은 `main`에 두었으므로 `parseAll`에 대한 정리를 따로 증명할 수 있습니다. 단일 파일은 `lean --run sum-arguments.lean 3 4 5`로도 실행합니다.

## 공개할 선언 고르기 · module

지금까지의 파일에서는 모든 선언이 가져오는 쪽에 보였습니다. 파일 첫 줄에 `module`을 적으면 선언이 **기본적으로 비공개**가 됩니다. 이 모듈 시스템은 Lean 4.27에서 정식 기능이 되었고, mathlib의 소스 파일도 이 형식을 씁니다. 아래는 여러 파일이 필요한 예시입니다.

```text
module

public def total (xs : List Nat) : Nat := xs.foldl (· + ·) 0

@[expose] public def double (n : Nat) : Nat := n + n

def helper : Nat := 3

public theorem total_nil : total [] = 0 := by rfl
```

| 표기 | 이 모듈을 가져온 `module` 파일에서 보이는 것 |
| --- | --- |
| 표시 없음 (`helper`) | 이름도 보이지 않습니다. |
| `public def` (`total`) | 이름과 타입만 보입니다. `total [1] = 1`을 `rfl`로 증명할 수 없습니다. |
| `@[expose] public def` (`double`) | 본문까지 보입니다. `double n = n + n`이 `rfl`로 증명됩니다. |
| `public import` | 가져온 모듈을 다시 공개합니다. 그냥 `import`한 모듈은 내부에서만 씁니다. |

본문을 숨기면 구현을 바꾸어도 가져오는 쪽을 다시 검사할 일이 줄고, 증명이 구현 세부에 의존하는 것도 막을 수 있습니다. 대신 필요한 성질을 `total_nil`처럼 공개 정리로 제공해야 합니다. 작은 실습에서는 `module` 없이 시작해도 충분합니다.

## 재현 가능한 환경

| 항목 | 고정하는 내용 |
| --- | --- |
| `lean-toolchain` | 프로젝트의 Lean과 Lake 버전 |
| `lakefile.toml` 또는 `lakefile.lean` | 패키지, 라이브러리, 실행 파일과 의존성의 구성 |
| `lake-manifest.json` | 해석된 의존성의 실제 버전 및 리비전 |
| `.lake/` | 내려받은 의존성과 로컬 빌드 산출물 |

다른 사람이 같은 결과를 재현해야 한다면 프로젝트 파일과 manifest를 버전 관리에 포함합니다. 의도적으로 의존성을 올릴 때는 Lean과 mathlib의 호환 버전을 함께 확인하고, 변경 후 전체 파일을 다시 빌드하고 검사합니다. [이 사이트의 실습 환경](../../01-start/setup/)도 같은 방식을 사용합니다.

[실습 파일](../../examples/namespace-and-section.lean) · [Lean 모듈](https://lean-lang.org/doc/reference/4.37.1/Source-Files-and-Modules/) · [Lake](https://lean-lang.org/doc/reference/4.37.1/Build-Tools-and-Distribution/)
