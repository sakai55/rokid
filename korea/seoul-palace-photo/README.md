# 경복궁 사진 확인

**Studio 가져오기 주소** (Global AIUI Studio 가져오기 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-seoul-palace-photo
```

**최신 AIX 내려받기** (v1.1.0): [seoul-palace-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/seoul-palace-photo.aix)

![메커니즘 그림: 근정전 월대 위에 품계석 두 줄이 서고 열두 사진 지점이 품계석이며 확인한 자리의 석등이 켜진다](../../screenshots/seoul-palace-photo/proposal-seoul-palace-photo-drawn.png)

> *월대가 곧 화면이고, 확인하면 석등이 켜진다.* KR27 · 한국 현지 × 방향성 × 주의력. v1.1.0 화면은 근정전 앞마당 그 자체입니다. 넓은 석조 월대 위에 품계석 두 줄이 서고, 열두 사진 지점은 그 품계석 하나하나입니다. 구역을 고르면 그 줄의 품계석이 밝아지고 빛줄기가 닿으며, 확인을 마친 자리는 옆 석등이 켜집니다. 사진 확인 페이지는 취경틀(뷰파인더)이 현재 품계석과 전각 지붕선에 맞춰지고, 기록 페이지는 월대 완성도가 포석 채움으로 보입니다.

## 왜 만들었나 — 가이드북을 든 손은 비어 있지 않다

경복궁을 처음 찾은 사람은 한 손에 가이드북, 다른 손에 우산이나 물병을 들고 구역을 돕니다. 열두 곳을 빠짐없이 봤는지 확인하려면 휴대폰을 꺼내 목록을 열고, 고개를 숙여 체크해야 합니다. 그 사이 전각은 등 뒤에 있습니다.

이 에이전트는 순서를 바꿉니다. 구역을 바라보는 것만으로 사진 방향이 정해지고, 고개를 끄덕이면 본인 확인용 사진이 찍힙니다. 열두 곳 체크가 끝나고 사진이 있어야만 정산 기록이 생깁니다. 빠진 곳이 있으면 정산 대신 몇 곳이 남았는지 알려줍니다.

## 왜 안경인가 — 휴대폰·시계·이어폰과의 차이

- **휴대폰**: 목록 확인도 사진도 한 손과 고개 숙임이 필요합니다. 가이드북을 든 손이 없습니다.
- **시계**: 손목을 들어 남은 개수는 볼 수 있어도, 열두 곳 체크와 사진 촬영은 다른 손이 필요합니다.
- **이어폰**: "세 곳 남았습니다"라고 말할 수는 있어도, 어느 품계석이 남았는지 눈앞에 그려주지 못합니다.
- **안경**: 월대와 품계석이 시선 안에 그려지고, 카메라가 시선과 같은 방향을 봅니다. 바라보는 것이 곧 조준이고, 끄덕임이 곧 촬영입니다.

정직함도 분명합니다. 사진은 본인 확인용일 뿐, 명소를 자동으로 판별하지 않으며 다른 사람 얼굴을 찍지 않습니다. 체크는 방문자가 직접 합니다.

## 기능

경복궁 첫 방문자가 여섯 구역을 돌며 사진을 찍고 열두 곳을 체크해, 사진과 전체 체크가 갖춰졌을 때만 정산 기록을 남깁니다. 구역 선택, 촬영, 체크, 정산의 닫힌 흐름을 관람 내내 반복할 수 있습니다.

## 장면

가이드북을 든 첫 방문자가 경복궁 구역을 둘러보며, 손을 쓰지 않고 사진을 찍고 열두 곳을 확인합니다.

## 방향 구성

한국 현지 × 방향성(바라본 구역을 사진으로 확인) × 주의력(12곳 체크와 정산 게이트). 세 가지가 모여야 정산 기록이 생깁니다.

## 안경 전용 능력

양손이 바쁜 첫 방문자를 위한 맨손 첫 시점 즉시 촬영: 카메라가 시선과 같은 방향을 보므로 구역을 바라보는 것만으로 사진 방향이 정해지고, 고개를 끄덕이면 손을 쓰지 않고 촬영합니다. 연결: app.json에 CAMERA를 선언하고, pages/check/index.ink의 photoTap이 getUserMedia와 ImageCapture takePhoto(넓은 화각)를 실행합니다. 사진은 Blob을 arrayBuffer와 나눈 btoa로 변환해 세션 메모리에만 두고, 저장소에는 촬영 시각과 바이트 수만 남깁니다. 정산 게이트는 checkoutTap입니다. 휴대폰으로 같은 흐름을 하면 그 순간을 놓치고 한 손이 묶입니다. 전용성은 자세에 있지 연산에 있지 않습니다.

## 페이지

세 페이지 모두 canvas로 그립니다(480×352, 단색 녹색 계조). 페이지마다 구도가 다르고 선택 상자나 항목 줄이 없습니다.

| 페이지 | 화면 |
|---|---|
| pages/index | 근정전과 월대, 품계석 두 줄. 고른 구역의 품계석이 밝아지고 확인한 자리의 석등이 켜집니다 |
| pages/check | 취경틀이 현재 품계석과 전각 지붕선에 맞춰지고, 사진 보관 여부와 체크 수가 보입니다 |
| pages/record | 월대 완성도가 포석 채움과 켜진 석등으로 보이고 정산 건수가 함께 표시됩니다 |

## 내용 집합

6개 구역 × 12곳: 광화문(광화문 정문, 광화문 해치상), 근정전(근정전 정전, 근정전 월대), 경회루(경회루 누각, 경회루 연못), 자경전(자경전 침전, 자경전 정원), 향원정(향원정 정자, 향원정 연못), 고궁박물관(고궁박물관 전시실, 고궁박물관 정원). 정산 기록은 실제 건수로 셉니다.

## 세션 간 저장

저장 키 `seoulPalacePhotoV1`(선택한 구역, 체크 상태, 사진 촬영 시각과 바이트 수, 정산 기록 배열, lastError). 사진 자체는 저장하지 않습니다.

## 권한

`CAMERA`만 사용합니다. 음성 안내는 별도 권한이 필요 없고 위치는 사용하지 않습니다.

## 제스처 매핑

| 손놀림(관자놀이 터치패드) | 키 이벤트 | 이 에이전트에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 현재 초점 라벨 실행(구역 확인/사진 찍기/항목 체크/정산 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 라벨 사이 초점 이동. 밀기는 실행하지 않습니다 |
| 고개 끄덕이기 | onHeadGesture('nod') | 주 확인(확인 페이지에서는 사진 촬영) |
| 두 번 누르기 | Backspace | 이전 페이지로 돌아가기 |

라벨은 버튼이 아니라 canvas에 그려집니다. 시뮬레이터 밀기는 초점만 옮기고, 길게 눌렀다 떼어도 두 번 실행되지 않으며, 실행은 누르기와 끄덕이기만 인정합니다.

## 오류 코드

실패하면 화면에 코드만 표시하고, 최근 오류는 저장소의 `lastError`에 남습니다(코드, 이 에이전트의 slug, 버전, 원문). 표시될 수 있는 코드:

- `E8004` 카메라 연결 수단이 없음
- `E2001` 사진 촬영 실패
- `E2013` 사진 변환 실패
- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 안내 실패
- `E8001` 페이지 이동 실패

## 판정 설명

사진 확인 계열 중 경복궁 전용입니다. 여섯 구역과 열두 곳은 경복궁 실제 지명이며, 다른 사진 확인 에이전트와 겹치는 지명이 없습니다.

## 정직한 경계

- 사진은 방문자 본인의 확인용 증거일 뿐입니다. 명소를 자동으로 판별하지 않으며 다른 사람 얼굴을 인식하지 않습니다. 체크는 방문자가 직접 합니다.
- 정산 게이트: 사진이 없으면 정산할 수 없고, 체크가 끝나지 않으면 안내만 하고 정산 기록을 남기지 않습니다.
- 사진 자체는 세션 메모리에만 두고 저장하지 않으므로, 앱을 다시 열면 사진 보관 표시는 촬영 시각과 바이트 수 기록으로만 이어집니다.
- 미리보기 환경에는 카메라가 없어 촬영은 E8004로 정직하게 실패합니다. 사진 보관 상태는 미리보기에서 도달할 수 없으며 억지로 만들지 않습니다.
- 아직 실제 기기에서 검증하지 않았습니다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더링(480×352 안경 캔버스, 2배 출력 960×704). 구역 선택 → 사진 확인 → 촬영(미리보기 카메라 없음, 정직하게 실패) → 기록 순서로 진행했습니다.

![preview-seoul-palace-photo-index.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-index.png)
![preview-seoul-palace-photo-check.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-check.png)
![preview-seoul-palace-photo-check-s2.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-check-s2.png)
![preview-seoul-palace-photo-record.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-record.png)

## 제출 자료

### 기능 설명

경복궁을 처음 방문한 사람이 가이드북을 든 채로 구역을 둘러보며 사진을 찍고 열두 곳을 체크합니다. 화면은 근정전 월대와 품계석 두 줄로 그려져, 확인한 자리의 석등이 켜집니다. 고개를 끄덕이면 바라본 방향 그대로 사진이 찍히고, 사진과 전체 체크가 갖춰져야 정산 기록이 생깁니다. 사진은 본인 확인용이며 명소를 자동으로 판별하지 않습니다.

### 시작 메시지

구역을 고르고 사진을 찍은 뒤 12곳을 모두 체크하세요. 사진과 체크가 끝나야 정산할 수 있습니다.

### 미리보기 미디어

[preview-seoul-palace-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/seoul-palace-photo/preview-seoul-palace-photo-video.mp4)
![preview-seoul-palace-photo-index.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-index.png)
![preview-seoul-palace-photo-check-s2.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-check-s2.png)
![preview-seoul-palace-photo-record.png](../../screenshots/seoul-palace-photo/preview-seoul-palace-photo-record.png)

### 변경 기록

#### Build 1.1.0

- Features added: 그려진 월대 화면(세 canvas 페이지: 품계석 구역 선택, 취경틀 사진 확인, 월대 완성도 기록); 메커니즘 그림 proposal-seoul-palace-photo-drawn.png; 15초 미리보기 동영상 재녹화; keyup 짝짓기 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않음
- Improvements: 모든 페이지 def에 navigationBarTitleText 포함(aix check 깨끗함); 그리기 원시 함수를 lib.js로 모음; 버튼 대신 canvas 라벨; README를 해설 서사로 다시 씀
- Fixes: 없음(메커니즘, 내용 집합, API 연결, 저장 키, 오류 코드, 권한은 v1.0.0과 동일)

#### Build 1.0.0

- Features added: 첫 빌드; 6개 구역과 12곳, 바라본 방향 사진 촬영, 체크 확인, 사진 게이트 정산과 미체크 안내, 정산 기록

## 기기 테스트 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 입력 전 |
| Version / Build | 1.1.0 |
| App Category | 입력 전 |
| Intent Description | 입력 전 |
| Agent ID | 입력 전 |
| 상태 | 기기 미검증 |
