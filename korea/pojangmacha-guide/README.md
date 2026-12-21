# 포장마차 안내

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-pojangmacha-guide
```

**AIX 직접 다운로드**(최신 v1.1.0): [pojangmacha-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/pojangmacha-guide.aix)

![메커니즘 그림: 포장마차 천막 아래 긴 카운터와 둥근 의자, 여섯 코너가 김 오르는 접시로 놓이고 고른 자리 천막 등이 켜진다](../../screenshots/pojangmacha-guide/proposal-pojangmacha-guide-drawn.png)

> *천막이 곧 화면이고, 고른 자리에 등이 켜진다.* KR31 · 한국 현지 × 방향성 × 주의력. v1.1.0 화면은 포장마차 그 자체로 그렸다. 줄무늬 천막 아래 긴 카운터가 가로지르고, 어묵·떡볶이·순대·김밥·튀김·안주 여섯 코너는 카운터 위 김 오르는 접시이며, 앞에는 둥근 의자가 여섯 개 놓인다. 고른 자리의 천막 등이 켜지고 접시에서 김이 오른다. 상세 페이지에서는 그 접시가 크게 확대되고 확인 네 가지가 도장으로 찍히며, 기록 페이지에서는 카운터가 자리마다 채워진다. 부산 포장마차에서 양손으로 접시를 든 채 머리 방향으로 코너를 고르고 끄덕임으로 확인을 마친다.

## 왜 만드는가 — 두 손에 접시를 든 순간

포장마차에서는 손이 비는 순간이 없다. 한 손에는 어묵 접시, 다른 손에는 국물 그릇. 그때 휴대전화를 꺼내 목록을 여는 일은 접시를 내려놓는 일부터 시작된다. 그런데 확인할 것은 많다. 오늘 어묵이 어떤지, 국물 맛은 어떤지, 포장이 되는지, 계산은 얼마인지.

이 에이전트는 순서를 바꾼다. 코너 선택은 고개를 돌리는 일이고, 확인은 끄덕이는 일이다. 네 가지 확인을 하나씩 끄덕이며 지나가면 코너 기록이 남는다. 두 손은 계속 접시를 든다.

## 왜 안경인가 — 휴대전화, 손목시계, 이어폰과의 차이

- **휴대전화**: 목록을 열고 누르려면 접시를 내려놓아야 하고, 천막 아래 좁은 자리에서는 그럴 곳도 마땅치 않다.
- **손목시계**: 손목을 들어 올리면 국물이 넘친다. 작은 화면의 확인 항목은 김 너머로 읽기 어렵다.
- **이어폰**: 확인 항목을 읽어 줄 수는 있지만, 어느 코너의 확인인지는 눈으로 대조할 수 없다.
- **안경**: 고개를 돌린 코너가 선택되고, 그 자리의 천막 등이 켜진다. 시선과 코너가 같은 방향에 있어, 접시를 든 채로 확인이 끝난다.

독점성은 자세에 있다. 접시를 든 손으로는 휴대전화를 꺼낼 수 없을 때, 고개를 돌린 포장마차가 선택된다.

## 기능

부산 포장마차에서 밤참을 먹는 사람이 양손으로 접시를 든 채 머리 방향으로 포장마차를 고르고 끄덕임으로 확인 항목을 마친다. 코너를 골라 열고, 네 가지 확인을 끄덕이며 마치고, 마침으로 기록을 남긴다. 세 페이지로 닫히고 코너마다 반복해 쓸 수 있다.

## 장면

부산 포장마차에서 밤참을 먹는 사람이 양손으로 접시를 든 채 머리 방향으로 포장마차를 고르고 확인을 마친다.

## 방향 구성

한국 현지 × 방향성(머리 방향 포장마차 선택) × 주의력(확인 항목 지킴). 방향성은 고개를 돌린 코너를 고르는 머리 방향 조정을, 주의력은 코너마다 네 가지 확인을 빠뜨리지 않는 일을 맡는다.

## 안경 전용 기능

시선과 머리 방향 조정: 접시를 든 손으로는 휴대전화를 꺼낼 수 없을 때, 고개를 돌린 포장마차가 선택된다. 접선: `pages/index/index.ink`의 `_startSensor`와 `_onYaw`(`AbsoluteOrientationSensor`, 왼쪽으로 돌리면 이전 코너, 오른쪽으로 돌리면 다음 코너, 가운데로 돌아와야 다시 바뀐다), 끄덕임은 `primaryTap`이다. 센서가 없을 때는 라벨로 코너를 고를 수 있고, 센서 읽기 실패는 E7001로 알린다. 휴대전화 앱으로 같은 흐름을 하려면 접시를 든 손 하나가 필요하므로, 독점성은 계산이 아니라 자세에 있다.

## 페이지

세 페이지 모두 canvas로 그렸고(480×352, 단색 녹색 단계), 페이지마다 구도가 다르며 선택 상자나 항목 줄은 없다:

| 페이지 | 화면 |
|---|---|
| pages/index | 줄무늬 천막과 전구 줄 아래 긴 카운터, 여섯 접시와 둥근 의자. 고른 자리의 등이 켜지고 김이 오른다 |
| pages/detail | 고른 코너의 접시가 카운터 위에 크게 확대되고, 확인 네 가지가 모서리 도장으로 찍힌다 |
| pages/record | 카운터 완성도. 마친 코너의 접시가 자리마다 채워지고 빈자리는 점선 접시가 기다린다 |

## 내용 집합

코너 6곳 × 확인 항목 4개 = 24개 확인 항목. 어묵·떡볶이·순대·김밥·튀김·안주 코너마다 오늘 상태, 맛이나 종류, 포장 여부, 계산을 확인한다.

## 세션을 넘는 저장

저장 키 `pojangmachaGuideV1`(선택 코너, 마친 코너 기록, lastError).

## 권한

권한 선언 없음. 음성 읽기는 호스트 관리로 선언이 필요 없다. 카메라와 위치 정보는 쓰지 않는다.

## 제스처 매핑

| 제스처(안경다리 터치판) | 키 이벤트 | 이 에이전트의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 현재 초점 라벨 실행(코너 열기, 다음 확인, 마침, 읽어주기 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 라벨 사이에서 초점만 옮긴다. 밀기로는 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(첫 페이지는 코너 열기, 상세 페이지는 다음 확인) |
| 고개 돌리기 | AbsoluteOrientationSensor | 첫 페이지에서 왼쪽, 오른쪽으로 코너 전환. 가운데로 돌아와야 다시 바뀐다 |
| 두 번 누르기 | Backspace | 이전 페이지로 돌아가기 |

라벨은 canvas에 그려졌고 버튼이 아니다. 시뮬레이터에서 밀기는 초점만 옮기고 발화하지 않으며, 길게 눌렀다 떼어도 두 번 실행하지 않는다. 실행은 누르기와 끄덕임뿐이다.

## 오류 코드

실패하면 안경에는 맨 코드만 보이고, 가장 최근 오류는 저장의 `lastError`(맨 코드, 이 에이전트 slug, 버전, 원문)에 적힌다. 이 에이전트에서 보일 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패

## 판정 설명

기본 목록 표시와의 구별은 코너가 천막 아래 접시로 그려지고, 고개를 돌려 고른다는 데 있다. 천막과 카운터 자체가 화면이며 목록의 바꿔 입히기가 아니다. 기록은 네 가지 확인을 모두 마치고 마침을 누른 코너에만 남고, 도중의 코너는 기록되지 않는다.

## 솔직한 경계

- 가격과 맛은 현장 포장마차가 기준이며, 내장 목록은 예시이다.
- 센서가 없을 때는 라벨로 코너를 고를 수 있다. 센서 실패는 E7001로 알린다.
- 미리보기 호스트에는 머리 센서가 없다. 고개 돌려 고르기는 미리보기에서 닿을 수 없어 라벨 전환으로 대신 보여 준다. 실기기 검증은 아직 마치지 않았다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더링(480×352 안경 화면, 2배 출력 960×704):

![preview-pojangmacha-guide-index.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-index.png)
![preview-pojangmacha-guide-detail.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-detail.png)
![preview-pojangmacha-guide-detail-s2.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-detail-s2.png)
![preview-pojangmacha-guide-record.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-record.png)

## 제출 자료

### Feature Description

부산 포장마차에서 양손으로 접시를 든 채 머리 방향으로 코너를 고르고 끄덕임으로 확인 항목을 마친다. 화면은 포장마차 천막 그 자체: 줄무늬 천막 아래 긴 카운터와 둥근 의자, 여섯 코너는 김 오르는 접시, 고른 자리 천막 등이 켜진다. 상세 페이지는 접시 확대와 확인 도장, 기록 페이지는 카운터 완성도. 밀기로 초점, 누르기나 끄덕임으로 확인, 실패는 맨 오류 코드로 알린다.

### Opening Message

접시를 든 채로 괜찮다. 고개를 돌려 코너를 고르고, 끄덕여 확인을 마친다.

### Preview Media

[preview-pojangmacha-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/pojangmacha-guide/preview-pojangmacha-guide-video.mp4)
![preview-pojangmacha-guide-index.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-index.png)
![preview-pojangmacha-guide-detail.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-detail.png)
![preview-pojangmacha-guide-record.png](../../screenshots/pojangmacha-guide/preview-pojangmacha-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그려진 포장마차 천막 화면(세 페이지 canvas: 등이 켜지는 코너 선택, 접시 확대와 확인 도장, 카운터 완성도 기록), 메커니즘 그림 proposal-pojangmacha-guide-drawn.png, 15초 미리보기 영상 다시 촬영, keyup 짝 장부로 시뮬레이터 밀기는 초점 이동만 하고 길게 눌렀다 떼어도 두 번 실행하지 않는다
- Improvements: 각 페이지 def에 navigationBarTitleText 병기(aix check 진단 없음), 그리기 원시 요소를 lib.js로 모음, 버튼 대신 라벨을 canvas에 그림, README를 해설 서사로 다시 만듦
- Fixes: 없음(메커니즘, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 첫 판. 코너 6곳과 확인 24개, 머리 방향 코너 선택, 끄덕임 확인, 마친 코너 기록을 세션을 넘어 저장

## 기기 테스트 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실기기 미검증 |
