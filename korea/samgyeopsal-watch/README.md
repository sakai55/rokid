# 삼겹살 굽기

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-samgyeopsal-watch
```

**AIX 바로 받기**(최신 v1.1.0): [samgyeopsal-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/samgyeopsal-watch.aix)

![그림: 둥근 불판 단면 위에 여섯 가지 고기 줄이 지글거리고 기름이 가장자리 홈으로 흘러 배수 구멍으로 빠지며, 고른 삼겹살 줄은 집게에 뒤집혀 익은 면과 그릴 자국을 보인다](../../screenshots/samgyeopsal-watch/proposal-samgyeopsal-watch-drawn.png)

> *불판이 곧 화면이고, 고른 줄은 뒤집혀 보인다.* KR37 · 한국 현지 × 주의력(고기 굽기 지켜보기) × 방향성(고개를 돌려 고기판 고르기). v1.1.0 화면은 삼겹살 불판 단면 자체다: 여섯 부위는 판 위의 고기 줄(새우는 말린 새우, 버섯은 갓과 줄기, 김치는 잎 주름으로 그린다), 기름은 가장자리 홈을 따라 배수 구멍으로 흐르고, 고른 줄은 집게에 뒤집혀 익은 면을 보인다. 지키기 페이지에서는 줄 아래 진행 막대와 연기 양이 익음 정도를 보여주고, 기록 페이지는 쌈 접시 열이다.

## 왜 만드는가 — 두 손에 집게를 든 순간

삼겹살집에서 고기를 굽는 사람은 두 손이 바쁘다. 한 손에는 집게, 다른 손에는 가위나 접시. 그때 휴대전화를 꺼내 타이머를 맞추는 일은 고기를 태우는 일과 거의 같다. 부위마다 시간이 다른데(삼겹살 600초, 김치 180초) 외워서 세는 사람은 없다.

이 에이전트는 순서를 바꾼다. 고개를 돌리면 고기판이 골라지고, 끄덕이면 타이머가 시작되고, 시간이 되면 음성으로 알려준다. 두 손은 계속 집게를 든다.

## 왜 안경인가 — 휴대전화·손목시계·이어폰과의 차이

- **휴대전화**: 타이머 앱은 정확하지만 한 손과 잠금 해제가 필요하고, 기름 묻은 손으로 만져야 한다.
- **손목시계**: 남은 시간은 보여주지만 어느 고기판인지, 몇 개가 동시에 도는지는 보여주지 못한다.
- **이어폰**: 「다 구웠어요」는 들려주지만 어느 판이 다 됐는지 눈으로 확인할 길이 없다.
- **안경**: 불판 그림이 시선 안에 있고, 고개 방향 자체가 선택이다. 왼쪽을 보면 앞 고기판, 오른쪽을 보면 다음 고기판, 정면을 보면 멈춘다. 방향 정보가 방향이 있는 자리에 나타난다.

## 기능

삼겹살집에서 고기를 굽는 사람이 두 손에 집게를 들고, 고개를 돌려 고기판을 고르고 끄덕여 타이머를 시작한 뒤, 시간이 되면 음성으로 듣고 다 구운 고기를 꺼내 기록한다. 고르기, 시작, 알림, 꺼내 기록까지 한 바퀴를 식사 내내 반복할 수 있다.

## 장면

삼겹살집에서 고기를 굽는 사람이 두 손에 집게를 들고, 고개를 돌려 고기판을 고르고 끄덕여 타이머를 시작한 뒤, 시간이 되면 음성으로 듣고 다 구운 고기를 꺼내 기록한다.

## 방향 구성

한국 현지 × 주의력(고기 굽기 지켜보기) × 방향성(고개를 돌려 고기판 고르기). 주의력은 타이머를 지키는 일을 맡고, 방향성은 고개 방향으로 고기판을 바꾸는 일을 맡는다.

## 안경 전용 기능

시선과 머리 방향 맞추기: 두 손에 집게를 들고 있을 때는 휴대전화를 꺼낼 수 없지만, 고개를 돌리면 그 고기판이 골라지고 끄덕이면 타이머가 시작되며, 시간이 되면 음성으로 알려준다. 접선: pages/index와 pages/watch의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인)와 _onYaw(왼쪽/정면/오른쪽 세 구역으로 고기판 바꾸기, 정면으로 돌아오면 다시 준비) + onHeadGesture('nod')가 주 확인과 같다. 지키기 페이지는 onLoad에서 저장된 selected를 읽어 처음 자리를 정한다. 센서를 쓸 수 없을 때는 밀기와 누르기로 고기판을 고를 수 있고, 센서 읽기 실패는 E7001을 남긴다. 권한 선언은 없다.

## 페이지

세 페이지 모두 canvas로 그린다(480×352, 단색 녹색 단계). 페이지마다 구도가 다르고 선택 상자나 항목 줄은 없다:

| 페이지 | 화면 |
|---|---|
| pages/index | 둥근 불판 단면: 여섯 부위가 판 위 고기 줄, 기름이 홈을 따라 배수 구멍으로 흐르고, 고른 줄은 집게에 뒤집혀 익은 면을 보인다 |
| pages/watch | 같은 불판에 연기: 줄 아래 진행 막대와 연기 양이 익음 정도를, 머리말이 남은 초를 보여준다 |
| pages/record | 쌈 접시 열: 다 구워 꺼낸 고기마다 상추 쌈 접시가 하나씩 채워진다 |

## 내용 집합

고기 6가지와 시간: 삼겹살 600초／목살 540초／소고기 420초／새우 300초／버섯 240초／김치 180초. 기록은 실제 수로 센다.

## 세션을 넘는 저장

저장 키 `samgyeopsalWatchV1`. 고른 고기판, 타이머(시작 시각·초·알림 여부), 굽기 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처

| 제스처(안경다리 터치판) | 키 이벤트 | 이 기기에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 지금 초점 라벨 실행(굽기/시작/기록/음성 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그린 라벨 사이에서 초점만 이동, 밀기는 실행하지 않는다 |
| 고개 돌리기 | AbsoluteOrientationSensor yaw | 왼쪽/오른쪽 구역에서 고기판 바꾸기(선택·지키기 페이지) |
| 끄덕임 | onHeadGesture('nod') | 주 확인(지키기 페이지에서는 타이머 시작·꺼내기) |
| 두 번 누르기 | Backspace | 돌아가기 |

라벨은 canvas 위에 그린 것이지 버튼이 아니다: 시뮬레이터 밀기(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 놓아도 두 번 실행되지 않으며, 실행은 누르기와 끄덕임만 인정한다.

## 오류 코드

실패하면 화면에 있는 그대로의 코드를 보여주고, lastError에는 코드와 slug, 버전, 원래 문구를 함께 남긴다. 이 기기에서 나올 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

## 판정 설명

고기 굽기 지켜보기 한 장면으로 닫힌다: 고르기(머리 방향) → 타이머 시작(끄덕임) → 시간 알림(음성) → 꺼내 기록. 여섯 부위와 시간은 내용 집합으로 고정되고, 기록은 실제 꺼낸 수로만 센다.

## 솔직한 경계

- 익힘 정도를 재지 않으며, 시간만으로 알려준다. 시간은 기준이며, 고기 두께와 불 세기에 따라 달라진다.
- 센서를 쓸 수 없을 때는 밀기와 누르기로 고기판을 고를 수 있다.
- 기록은 다 구운 고기를 꺼냈을 때만 남는다.
- 미리보기 환경에는 머리 센서가 없어 고개 돌리기 선택은 미리보기에서 닿을 수 없다. 실제 기기 검증은 아직이다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더(480×352 안경 화면, 2배 출력 960×704):

![preview-samgyeopsal-watch-index.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-index.png)
![preview-samgyeopsal-watch-watch.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-watch.png)
![preview-samgyeopsal-watch-watch-s2.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-watch-s2.png)
![preview-samgyeopsal-watch-record.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-record.png)

## 제출 자료

### Feature Description

삼겹살집에서 고기를 굽는 사람이 두 손에 집게를 들고, 고개를 돌려 고기판을 고르고 끄덕여 타이머를 시작한다. 여섯 부위(삼겹살 600초부터 김치 180초까지)는 불판 위 고기 줄로 그려지고 고른 줄은 뒤집혀 익은 면을 보인다. 시간이 되면 음성으로 알려주고, 다 구운 고기를 꺼내면 쌈 접시에 기록한다. 익힘을 재는 것이 아니라 시간 기준임을 솔직히 밝힌다.

### Opening Message

삼겹살집에서 두 손이 바빠도 괜찮아요. 고개를 돌려 고기판을 고르고, 끄덕여 타이머를 시작해요.

### Preview Media

[preview-samgyeopsal-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-video.mp4)
![preview-samgyeopsal-watch-index.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-index.png)
![preview-samgyeopsal-watch-watch.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-watch.png)
![preview-samgyeopsal-watch-record.png](../../screenshots/samgyeopsal-watch/preview-samgyeopsal-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그린 불판 단면 화면(세 페이지 canvas: 고기 줄 고르기, 연기와 진행 막대 지키기, 쌈 접시 기록); 그림 proposal-samgyeopsal-watch-drawn.png; 15초 미리보기 영상 다시 녹화; keyup 짝 장부로 시뮬레이터 밀기는 초점만 이동하고 길게 눌러도 두 번 실행되지 않는다
- Improvements: 페이지마다 def에 navigationBarTitleText를 함께 넣어 aix check가 깨끗하다; 그리기 원시 도구를 lib.js로 모았다; 버튼 대신 canvas 라벨; README를 해설 서사로 다시 썼다
- Fixes: 없음(기능, 내용 집합, 센서 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 초판; 고기 6가지와 시간, 머리 방향으로 고르기, 끄덕여 타이머 시작, 시간 알림 음성, 꺼내 기록을 세션 너머로 저장

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실제 기기 미검증 |
