# Seoul Transfer

**Studio 가져오기 주소**(Global AIUI Studio의 Import Project 입력란에 붙여 넣으세요):

```
https://github.com/sakai55/rokid/tree/agent-seoul-transfer
```

**AIX 직접 다운로드**(최신 v1.1.0): [seoul-transfer.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/seoul-transfer.aix)

![메커니즘 그림: 두 노선이 교차하는 지하철 노선도 위에 환승역 노드 여덟 개가 놓이고, 아래에 환승 확인과 막차 지키기 안내판이 매달려 있다](../../screenshots/seoul-transfer/proposal-seoul-transfer-drawn.png)

> *노선도 자체가 화면입니다.* KR16 · 한국 현지 × 지향성 × 주의. v1.1.0 화면은 서울 지하철 노선도를 그대로 그립니다. 두 노선이 곡선으로 교차하고 환승역 여덟 곳이 이중 고리 노드로 놓이며, 첫 화면에서는 두 가지 일이 역 안내판처럼 매달리고 선택한 안내판에 승강장 방향 화살표가 떨어집니다. 환승 화면에서는 고른 역 노드가 크게 확대되고 머리 방향 화살표가 승강장 쪽을 가리키며, 잠그면 확인 도장이 찍힙니다. 막차 화면에서는 기다리는 열차 옆에 남은 시간을 게이지 고리로 그립니다.

## 왜 만들었나 — 환승역에서 헤매는 순간

서울 지하철을 처음 타는 사람이 가장 불안한 순간은 환승역 승강장에 서서 어느 방향으로 가야 할지 모를 때입니다. 양손에는 짐이 있고, 안내판을 찾으려면 인파 속에서 휴대폰을 꺼내 노선도를 확대해야 합니다. 막차 시간까지 겹치면 그 몇 분이 하루를 바꿉니다.

이 에이전트는 순서를 바꿉니다. 환승역 여덟 곳의 노선과 승강장 방향 한 문장이 눈앞에 있고, 고개를 좌우로 돌려 방향을 확인한 뒤 끄덕이면 그 자리에서 고정됩니다. 막차는 분을 골라 카운트다운을 걸어 두면 시간이 됐을 때 알려 줍니다.

## 왜 안경인가 — 휴대폰·시계·이어폰과의 차이

- **휴대폰**: 노선도는 정확하지만 짐 든 손 하나와 고개 숙임이 필요합니다. 승강장 인파 속에서는 그 둘 다 없습니다.
- **시계**: 남은 시간은 보여 줘도 승강장 방향은 가리키지 못합니다.
- **이어폰**: 방향 문장은 읽어 줘도 왼쪽이 어느 쪽인지 참조가 없습니다.
- **안경**: 방향 화살표가 실제로 보고 있는 방향 위에 그려지고, 머리 방향 자체가 확인 입력이 됩니다. 방향 정보가 방향이 있는 자리에 나타나는 것, 그것이 이 기기의 논점입니다.

## 기능

환승역 8곳의 노선과 승강장 방향 안내, 머리 방향(yaw)으로 확인하고 고개 끄덕임으로 고정, 막차 카운트다운 대기, 환승 기록을 세션을 넘어 저장합니다. 전체 보기 → 환승 확인 → 막차 대기의 닫힌 고리를 반복해서 쓸 수 있습니다.

## 장면

서울 지하철을 처음 타는 사람이 환승역에서 머리 방향으로 승강장 방향을 확인해 고정하고, 카운트다운으로 막차를 지킵니다.

## 방향 구성

한국 현지 × 지향성 × 주의. 지향성은 환승 승강장 방향 확인 고리를 맡고(머리 yaw 좌우 확인 + 고개 끄덕임 고정), 주의는 막차 카운트다운 대기와 환승 기록 유지 고리를 맡으며, 현지는 서울 지하철의 실제 환승역 8곳과 노선에 뿌리내립니다.

## 안경 전용 능력

머리 방향이 곧 입력입니다. 환승 화면은 AbsoluteOrientationSensor의 yaw를 페이지 진입 시점의 정면과 비교해 왼쪽·정면·오른쪽 구역을 판정하고(임계값 ±0.35 rad), 방향 화살표를 그 구역 쪽으로 그립니다. 고개를 끄덕이면 그 방향으로 잠그고 음성으로 결론을 알리며 기록을 저장합니다. 접선: 권한 선언 없음, 센서 존재 가드, 센서가 없으면 화면에 그대로 표시하고 확인 키로도 잠글 수 있습니다. 휴대폰 앱으로 옮기면 손과 시선이 다시 필요해지므로 전용성은 자세에 있습니다.

## 페이지

세 페이지 모두 canvas로 그립니다(480×352, 단색 녹색 계조). 페이지마다 구도가 다르고 선택 상자나 항목 행은 없습니다.

| 페이지 | 화면 |
|---|---|
| pages/index | 두 노선이 교차하는 노선도와 환승역 노드 8개, 아래 매달린 두 안내판(환승 확인하기·막차 지키기) 중 선택한 쪽에 화살표 |
| pages/transfer | 역 노드 확대와 승강장 가장자리, 머리 방향 화살표, 잠금 도장, 위쪽 미니 노선도 |
| pages/lasttrain | 막차 열차와 남은 시간 게이지 고리, 분 선택 역 점 5개 |

## 콘텐츠 집합

환승역 8곳: 서울역(1호선·4호선·공항철도), 시청(1호선·2호선), 종로3가(1호선·3호선·5호선), 동대문역사문화공원(2호선·4호선·5호선), 강남(2호선·신분당선), 잠실(2호선·8호선), 홍대입구(2호선·공항철도·경의중앙선), 고속터미널(3호선·7호선·9호선). 각 역에 승강장 방향 한 문장이 붙습니다. 카운트다운 단계는 5단계(5/10/15/20/30분)입니다.

## 세션을 넘는 저장

저장 키 `seoulTransferV1`(확인한 환승 기록 배열: 역·방향·시각, 막차 지킨 횟수).

## 권한

없음. 음성 안내는 호스트 고정 음색을 사용하고 utterance의 `lang`은 설정하지 않습니다.

## 제스처 매핑

| 제스처(안경다리 터치패드) | 키 이벤트 | 이 기기에서의 역할 |
|---|---|---|
| 한 손가락 탭 | Enter | 현재 초점 라벨 실행(들어가기/방향 잠금/카운트다운 등) |
| 위·아래 스와이프 | ArrowUp / ArrowDown | 그려진 라벨 사이에서 초점만 이동, 스와이프는 절대 실행하지 않음 |
| 고개 끄덕임 | onHeadGesture('nod') | 주 동작(들어가기/방향 잠금/카운트다운 시작) |
| 머리 좌우 돌리기 | AbsoluteOrientationSensor yaw | 환승 화면에서 승강장 방향 구역 판정 |
| 이중 탭 | Backspace | 이전 페이지로 |

라벨은 canvas 위에 그려지며 버튼이 아닙니다. 시뮬레이터 스와이프(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 떼도 두 번 실행되지 않으며, 실행은 탭과 끄덕임만 인정합니다.

## 오류 코드

솔직히 적습니다. 이 기기는 v1.0.0부터 실패 지점에 맨 오류 코드를 연결하지 않았습니다. 저장·음성·이동 실패는 조용히 넘어가고 화면에 코드가 뜨지 않습니다. v1.1.0은 메커니즘을 바꾸지 않는 화면 재구성이므로 이 상태를 그대로 두고, 코드 연결은 별도 판정을 기다립니다.

## 판정 설명

서울 환승역 8곳이라는 현지 콘텐츠와 머리 yaw 방향 확인이라는 지향성 메커니즘이 한 고리로 묶인 기기입니다. 방향 문장은 내장 콘텐츠이며 실시간 운행 정보가 아닙니다.

## 정직한 경계

- 승강장 방향 문장은 내장 콘텐츠 집합이며, 온라인 연결이 없고 실시간 열차 시각과 승강장 변경 정보를 담지 않습니다. 막차 카운트다운은 사용자가 직접 설정한 알림이지 공식 시간표가 아닙니다.
- 센서를 쓸 수 없으면 페이지에 그대로 표시하고, 방향 고정은 Enter/고개 끄덕임으로도 완료할 수 있으며, 센서 값을 읽은 척하지 않습니다. 미리보기 환경에서는 센서 없음 상태가 표시될 수 있습니다.
- 카운트다운 종료 상태는 고른 분이 실제로 지나야 도달합니다. 미리보기에서 억지로 만들지 않습니다.
- 노선도는 방향 감각을 위한 그림이지 실제 지리 축척이 아닙니다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더링(480×352 안경 캔버스, 2배 출력 960×704):

![preview-seoul-transfer-index.png](../../screenshots/seoul-transfer/preview-seoul-transfer-index.png)
![preview-seoul-transfer-transfer.png](../../screenshots/seoul-transfer/preview-seoul-transfer-transfer.png)
![preview-seoul-transfer-transfer-s2.png](../../screenshots/seoul-transfer/preview-seoul-transfer-transfer-s2.png)
![preview-seoul-transfer-lasttrain.png](../../screenshots/seoul-transfer/preview-seoul-transfer-lasttrain.png)
![preview-seoul-transfer-lasttrain-s2.png](../../screenshots/seoul-transfer/preview-seoul-transfer-lasttrain-s2.png)

## 심사 자료 (Review Submission)

### Feature Description

서울 지하철 환승 도우미입니다. 두 노선이 교차하는 노선도 위에 환승역 8곳(서울역·시청·종로3가·동대문역사문화공원·강남·잠실·홍대입구·고속터미널)이 노드로 놓이고, 각 역의 노선과 승강장 방향 한 문장을 보여 줍니다. 머리를 좌우로 돌려 방향을 확인하고 끄덕이면 고정되며 음성으로 알려 주고 기록이 저장됩니다. 막차는 5/10/15/20/30분 카운트다운으로 지키고, 시간이 되면 알려 줍니다. 기록은 세션을 넘어 남습니다.

### Opening Message

서울 지하철 환승역에서 방향을 확인하고 막차를 지키세요. 환승역 8곳의 방향 안내와 막차 카운트다운이 함께합니다.

### Preview Media

[preview-seoul-transfer-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/seoul-transfer/preview-seoul-transfer-video.mp4)
![preview-seoul-transfer-index.png](../../screenshots/seoul-transfer/preview-seoul-transfer-index.png)
![preview-seoul-transfer-transfer.png](../../screenshots/seoul-transfer/preview-seoul-transfer-transfer.png)
![preview-seoul-transfer-lasttrain.png](../../screenshots/seoul-transfer/preview-seoul-transfer-lasttrain.png)

### Change Log

#### Build 1.1.0

- Features added: 노선도를 그리는 화면(세 페이지 canvas: 교차 노선과 역 노드, 역 확대와 방향 화살표·잠금 도장, 막차 열차와 카운트다운 게이지); 메커니즘 그림; 15초 미리보기 동영상 재녹화; keyup 짝짓기 장부로 시뮬레이터 스와이프는 초점만 이동하고 길게 눌러도 두 번 실행되지 않음
- Improvements: 페이지마다 def에 navigationBarTitleText 추가; 그리기 원시 도형을 lib.js로 모음; 버튼 대신 canvas 라벨; README를 해설 서사로 재작성
- Fixes: 없음(메커니즘·콘텐츠 집합·저장 키·권한은 v1.0.0과 동일)

#### Build 1.0.0

- Features added: 첫 버전; 환승역 8곳 방향 확인 페이지, 머리 yaw 방향 확인과 고개 끄덕임 고정, 막차 카운트다운 대기, 환승 기록 저장

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 기입 예정 |
| Version / Build | 1.1.0 |
| App Category | 기입 예정 |
| Intent Description | 기입 예정 |
| Agent ID | 기입 예정 |
| 상태 | 실기기 검증 전 |
