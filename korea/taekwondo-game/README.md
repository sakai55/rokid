# 태권도 게임

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-taekwondo-game
```

**AIX 직접 내려받기**(최신 v1.1.0): [taekwondo-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/taekwondo-game.aix)

![메커니즘 그림: 도장 매트를 위에서 내려다본 모습, 여덟 기술이 매트 둘레 표적까지 호선으로 나가고 고른 기술의 호선이 밝다](../../screenshots/taekwondo-game/proposal-mat-arcs.png)

> *매트 위에서 발차기는 호선이다.* KR47 · 한국 현지 × 게임 × 방향성. v1.1.0에서 화면은 도장 매트를 위에서 내려다본 그림이 되었다. 여덟 기술은 매트 둘레 여덟 표적까지 휘어 나가는 발차기 호선이고, 고른 기술의 호선과 표적이 밝아진다. 겨루기에서는 네 표적 자리가 남고, 목표 자리는 이중 원으로, 내 기술은 호선으로 표시된다. 차례는 띠 줄무늬로, 기록은 띠 걸이의 띠로 남는다.

## 왜 만들었나 — 발차기는 직선이 아니라 호다

돌려차기도 반달차기도, 발은 곧게 나가지 않는다. 몸을 축으로 휘어 나가 표적에 닿는다. 그런데 기술 이름을 한 줄 목록으로 늘어놓으면 여덟 기술은 여덟 단어가 될 뿐, 어디로 차는지는 사라진다.

이 게임은 매트 위에 기술을 그린다. 가운데 선 선수를 중심으로 여덟 표적이 둘레에 서 있고, 각 기술은 그 표적까지의 호선이다. 머리를 돌려 기술을 고르면 호선이 밝아지고 선수의 다리가 그쪽으로 뻗는다. 목표 기술과 맞추어 끄덕이면 차기가 나간다. 열 차례 겨루어 승부를 가리고, 최고 기록은 다음에도 남는다. 도장에서도 가족 연습 시간에도, 손은 비어 있지 않아도 된다.

## 왜 안경인가 — 휴대전화, 손목시계, 이어폰과 무엇이 다른가

- **휴대전화**: 손가락으로 누르는 기술 목록은 발차기가 아니다. 머리가 움직이지 않으면 방향성도 없다.
- **손목시계**: 매트 전체와 여덟 표적을 한눈에 보여 줄 화면이 없고, 차는 자세와도 맞지 않는다.
- **이어폰**: 기술 이름을 읽어 줄 수는 있지만, 호선과 표적 자리는 그림으로만 읽힌다.
- **안경**: 머리를 돌리는 일이 곧 기술을 고르는 일이고, 끄덕임이 차기다. 매트와 표적이 시선 위에 떠 있어 몸의 방향과 화면의 방향이 겹친다.

이 작품의 방향성 철학은 이것이다. **머리의 방향이 기술의 방향이다.** 배타성도 분명하다. 차기 판정은 시범 판정이며 실제 발차기 동작을 알아보는 것이 아니고, 점수는 실제 끄덕임과 누르기로만 정한다.

## 기능

태권도장에서 가족이 머리 움직임만으로 태권도 기술을 골라 10번 겨루어 승부를 가립니다. 머리를 돌려 고르고 끄덕여 차기를 내며, 최고 기록은 다음에도 남습니다.

## 장면

태권도장이나 가족 연습 시간에 머리만으로 태권도 기술을 겨루어 10번 승부를 가립니다.

## 방향 구성

한국 현지 × 게임 × 방향성. 게임이 태권도 겨루기를, 방향성이 머리 방향으로 기술을 고르는 일을 맡는다.

## 안경 전용 능력

머리 방향으로 기술을 고르고 끄덕임으로 차기를 내는 것: 두 손이 비어 있지 않아도 머리를 돌려 기술을 고르고 끄덕이기만 하면 겨룰 수 있다. 접선: pages/play/index.ink의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인) + _onYaw(왼쪽／가운데／오른쪽 세 구역, 가운데로 돌아와 다시 무장, 한 번 돌릴 때 한 칸만) + onHeadGesture('nod')가 primaryTap과 같은 주 확인으로 차기를 낸다. 센서가 안 될 때는 이름표로 기술을 고른다. 차기 판정은 시범 판정이며, 실제 발차기 동작을 알아보는 것이 아니다.

## 페이지

세 페이지 모두 캔버스 그림이다(480×352, 단색 녹색 계조). 페이지마다 그림 구성이 다르며 상자와 목록의 얼굴이 아니다:

| 페이지 | 그림 |
|---|---|
| pages/index | 위에서 본 도장 매트: 여덟 표적과 기술 호선, 고른 호선과 선수의 다리가 밝다 |
| pages/play | 네 표적 자리: 목표는 이중 원, 내 기술은 호선, 차례는 띠 줄무늬 |
| pages/record | 띠 걸이: 끝낸 기록마다 매듭 묶인 띠 한 줄 |

## 내용 집합

태권도 기술 8가지(앞차기／돌려차기／옆차기／내려차기／안차기／뒤차기／반달차기／뛰어차기 — 모두 실제 태권도 발차기 이름) × 10차례 고정 순서 [2, 5, 0, 7, 1, 4, 6, 3, 2, 5] — 코드에 쓴 고정 순서. 앞차기는 앞 차기, 돌려차기는 돌려 차기, 옆차기는 옆 차기, 내려차기는 내려 차기, 안차기는 안쪽 초승달 차기, 뒤차기는 뒤 차기, 반달차기는 초승달 차기, 뛰어차기는 뛰어 차기이다.

## 세션 간 저장

저장 키 `taekwondoGameV1`(최고, 끝낸 기록, lastError).

## 권한

권한 선언 없음. 음성 읽기는 기기에서 관리하며 선언이 필요 없다. 카메라와 위치 정보는 쓰지 않는다.

## 제스처 대응

| 제스처(안경다리 터치패드) | 키 사건 | 이 게임에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 초점이 놓인 이름표 실행(게임 시작／다음／차기 …) |
| 위아래 밀기 | ArrowUp / ArrowDown | 이름표 사이로 초점만 이동 — 밀기로는 실행되지 않는다 |
| 머리 돌리기 | AbsoluteOrientationSensor yaw | 겨루기에서 앞 기술／다음 기술(가운데로 돌아와 다시 바꾼다) |
| 끄덕임 | onHeadGesture('nod') | 주 확인(게임 시작, 차기) |
| 두 번 누르기 | Backspace | 한 페이지 돌아가기 |

이름표는 버튼이 아니라 캔버스에 그려져 있다. 시뮬레이터의 밀기(keyup만 온다)는 초점만 옮기고 아무것도 실행하지 않으며, 실행은 누르기와 끄덕임만의 일이다.

## 오류 코드

실패하면 안경 화면에 맨 코드가 뜨고, 가장 최근 오류가 저장 데이터의 `lastError`에 남는다(코드, 이 게임의 slug, 버전, 원문). 나올 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패

## 정직한 경계

- 점수는 실제 끄덕임과 누르기로만 정하며, 지어낸 점수는 없다.
- 차기 판정은 시범 판정이며, 실제 발차기 동작을 알아보는 것이 아니다. 고른 기술이 목표와 맞는지만으로 정한다.
- 한 번 돌릴 때 한 구역만 바뀌며, 가운데로 돌아오지 않으면 다시 바꿀 수 없고, 빙글빙글 돌지 않는다.
- 센서가 안 될 때는 이름표로 기술을 고른다. 차기 판정은 달라지지 않는다. 센서 실패는 E7001을 남긴다.
- 미리 보기에는 머리 센서가 없어 겨루기 페이지가 E7001을 정직하게 알리며(미리 보기 이미지 참조), 기술 전환은 이름표로 한다. 기기 시험은 아직 남아 있다.

## 미리 보기 이미지

v1.1.0 현지 미리 보기 그림(480×352 안경 캔버스, 2배 출력 960×704). 기술 고르기에서 겨루기 한 차례 맞히기, 기록까지 차례로 실행했다:

![preview-taekwondo-game-index.png](../../screenshots/taekwondo-game/preview-taekwondo-game-index.png)
![preview-taekwondo-game-index-s2.png](../../screenshots/taekwondo-game/preview-taekwondo-game-index-s2.png)
![preview-taekwondo-game-play.png](../../screenshots/taekwondo-game/preview-taekwondo-game-play.png)
![preview-taekwondo-game-play-s2.png](../../screenshots/taekwondo-game/preview-taekwondo-game-play-s2.png)
![preview-taekwondo-game-record.png](../../screenshots/taekwondo-game/preview-taekwondo-game-record.png)

## 심사 자료

### Feature Description

태권도장에서 가족이 머리 움직임만으로 태권도 기술을 골라 10번 겨루어 승부를 가립니다. 도장 매트를 위에서 본 그림 위에 여덟 실제 발차기(앞차기, 돌려차기, 옆차기, 내려차기, 안차기, 뒤차기, 반달차기, 뛰어차기)가 표적까지의 호선으로 그려지고, 머리를 돌려 고르고 끄덕여 차기를 냅니다. 최고 기록은 다음에도 남습니다. 판정은 시범 판정이며 실제 발차기를 알아보는 것이 아닙니다.

### Opening Message

태권도 게임에 오신 것을 환영합니다. 머리를 돌려 기술을 고르고 끄덕여 차기를 내세요. 10번 겨루어 승부를 가립니다.

### Preview Media

[preview-taekwondo-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/taekwondo-game/preview-taekwondo-game-video.mp4)
![preview-taekwondo-game-index.png](../../screenshots/taekwondo-game/preview-taekwondo-game-index.png)
![preview-taekwondo-game-play.png](../../screenshots/taekwondo-game-play.png)
![preview-taekwondo-game-play-s2.png](../../screenshots/taekwondo-game-play-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 도장 매트 그림 화면(캔버스 그림 세 페이지: 여덟 표적과 기술 호선, 네 표적 자리와 띠 줄무늬 차례, 띠 걸이 기록), 메커니즘 그림 proposal-mat-arcs.png, 15초 미리 보기 영상 다시 찍기, keyup 짝 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않는다
- Improvements: 모든 페이지 def에 navigationBarTitleText(aix check 깨끗함), 그리기 원시 도형을 lib.js로 모음, 이름표를 버튼이 아닌 캔버스 그림으로, README를 이야기 형식으로 다시 씀
- Fixes: 없음(메커니즘, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 첫판 — 태권도 기술 8가지, 10차례 머리 돌려 고르고 끄덕여 차기, 승부와 최고 기록 세션 간 저장

## 기기 시험 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 아직 기기 시험 안 함 |
