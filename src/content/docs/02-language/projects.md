---
title: 모듈, 이름 공간, Lake 프로젝트
description: 파일을 나누고 import와 namespace를 구분하며 빌드 가능한 패키지를 만듭니다.
sidebar:
  order: 5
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

## 재현 가능한 환경

| 항목 | 고정하는 내용 |
| --- | --- |
| `lean-toolchain` | 프로젝트의 Lean과 Lake 버전 |
| `lakefile.toml` 또는 `lakefile.lean` | 패키지, 라이브러리, 실행 파일과 의존성의 구성 |
| `lake-manifest.json` | 해석된 의존성의 실제 버전 및 리비전 |
| `.lake/` | 내려받은 의존성과 로컬 빌드 산출물 |

다른 사람이 같은 결과를 재현해야 한다면 프로젝트 파일과 manifest를 버전 관리에 포함합니다. 의도적으로 의존성을 올릴 때는 Lean과 mathlib의 호환 버전을 함께 확인하고, 변경 후 전체 파일을 다시 빌드하고 검사합니다. [이 사이트의 실습 환경](../../01-start/setup/)도 같은 방식을 사용합니다.

[실습 파일](../../examples/namespace-and-section.lean) · [Lean 모듈](https://lean-lang.org/doc/reference/4.37.1/Source-Files-and-Modules/) · [Lake](https://lean-lang.org/doc/reference/4.37.1/Build-Tools-and-Distribution/)
