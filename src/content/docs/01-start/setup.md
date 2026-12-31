---
title: 설치와 로컬 실습
description: VS Code와 Elan, Lake로 예제 검증 환경을 재현합니다.
sidebar:
  order: 2
---

## 도구 세 가지

| 도구 | 역할 |
| --- | --- |
| VS Code의 Lean 4 확장 | 파일을 편집하면서 오류, 목표, 가정을 InfoView에서 확인합니다. |
| Elan | 프로젝트의 `lean-toolchain`을 읽고 해당 Lean과 Lake 버전을 선택합니다. |
| Lake | Lean 패키지의 의존성을 관리하고 빌드합니다. `lake env`는 경로를 구성해 명령을 실행합니다. |

[공식 설치 안내](https://lean-lang.org/install/)에서 자신의 운영체제에 맞게 VS Code와 확장을 설치합니다. 확장에서 설치 마법사를 진행하고, 설치 후 새 터미널에서 `elan --version`과 `lean --version`을 실행합니다. Windows 터미널과 WSL은 설치 및 PATH가 다르므로 VS Code에서 열어 둔 환경과 같은 쪽에서 명령을 실행하세요.

## 이 사이트의 예제 실행

[공개 실습 ZIP](../../examples/lean-examples.zip)을 내려받아 압축을 풀고, 생성된 폴더를 VS Code에서 엽니다. ZIP에는 `.lean` 예제와 버전을 고정하는 Lake 설정이 들어 있습니다. 저장소 접근 권한이 있다면 Git으로 내려받아도 됩니다.

```bash
elan toolchain install leanprover/lean4:v4.37.1
lean --version
```

압축을 푼 폴더에서 `first-proof.lean`을 엽니다. `lean first-proof.lean`으로 같은 파일을 터미널에서도 검사할 수 있습니다. 오류 없이 끝나고 출력이 없다면 정리 선언이 받아들여진 것입니다. `#check`와 `#eval`을 넣으면 메시지가 출력됩니다.

## mathlib을 쓰는 장 준비하기

실습 폴더는 `lakefile.toml`과 `lake-manifest.json`으로 의존성을 고정합니다. 아래 명령을 이 두 파일이 있는 폴더에서 실행하세요. mathlib 전체가 아니라 한 예제가 가져오는 모듈의 사전 빌드 캐시만 받습니다. 처음에는 의존성 저장소도 내려받으므로 시간이 걸릴 수 있습니다.

```bash
lake exe cache get Mathlib.Basic.Real.Basic
lake env lean mathlib-search.lean
```

다른 예제에는 그 파일의 `import` 줄에 적힌 모듈 이름을 넣습니다. macOS, Linux, WSL에서는 ZIP의 모든 예제에 필요한 모듈을 한 번에 받을 수 있습니다.

```bash
lake exe cache get $(grep -h '^import Mathlib' *.lean | cut -d' ' -f2 | sort -u)
```

모듈 이름 없이 `lake exe cache get`을 실행하면 mathlib 전체 캐시를 받습니다. 디스크를 더 쓰지만 `import Mathlib`으로 자유롭게 탐색할 수 있습니다. 일반 `lean` 명령으로 mathlib을 찾을 수 없다면 `lake env lean`으로 패키지 탐색 경로를 구성했는지 확인하세요. 캐시를 받을 수 없는 환경에서는 `lake build +Mathlib.Basic.Real.Basic`처럼 모듈 이름 앞에 `+`를 붙여 소스에서 빌드합니다.

### mathlib 모듈 이름이 바뀌었을 때

mathlib은 모듈을 옮길 때 옛 이름을 한동안 남기고 경고를 냅니다. 예를 들어 실수 기본 모듈은 `Mathlib.Data.Real.Basic`에서 `Mathlib.Basic.Real.Basic`으로 옮겨졌습니다. 이전 교재의 `import`에서 사용 중단 경고가 나오면 메시지가 알려 주는 새 모듈로 바꾸세요. [이전 모듈의 안내 파일](https://github.com/leanprover-community/mathlib4/blob/v4.37.1/Mathlib/Data/Real/Basic.lean)

## 오류 해결

- `lean: command not found`라면 터미널을 새로 열고 Elan 경로를 확인합니다.
- `unknown module prefix 'Mathlib'`가 나오면 루트 디렉터리, 캐시, `lake env`를 차례로 확인합니다.
- 프로젝트 밖에서 다른 버전이 나오는 경우가 있습니다. `lean --version`을 저장소 루트에서 다시 확인합니다.
- InfoView에서 목표가 보이지 않으면 `by` 아래의 적용 전후 줄에 커서를 옮겨 문맥과 메시지를 비교합니다.
- 편집기 버전과 CLI 결과가 다르면 올바른 프로젝트 폴더를 열었는지 확인한 후 Lean 파일을 다시 열거나 서버를 재시작합니다.

[공식 설치 안내](https://lean-lang.org/install/) · [Lake 문서](https://lean-lang.org/doc/reference/4.37.1/Build-Tools-and-Distribution/)
