# 제기차기 게임

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-jegichagi-game
```

**AIX 바로 내려받기**(최신 v1.1.0): [jegichagi-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/jegichagi-game.aix)

![그림: 종이술이 우산처럼 퍼진 제기를 크게 그린 모습, 아래에 왼쪽·가운데·오른쪽 세 발자리, 제기가 목표 방향으로 날아가는 호 궤적](../screenshots/jegichagi-game/proposal-jegichagi-game-drawn.png)

> *제기 자체가 화면이다.* KR45 · 한국 현지 × 게임 × 방향성(머리 움직임으로 차는 방향 고르기). v1.1.0 화면은 제기를 크게 그린 것이다. 종이술이 동전 밑동에서 우산처럼 방사형으로 퍼지고, 아래에는 왼쪽·가운데·오른쪽 세 발자리가 신발 모양으로 놓이며, 차기는 목표 방향으로 날아가는 호 궤적으로 그려진다. 놀이 화면에서 열 번 차기는 열 개의 호이고, 맞힌 호는 실선으로 남고 놓친 호는 점선으로 흐려진다. 기록 화면에서는 큰 제기의 종이술 수가 곧 최고 기록이다.

## 왜 만드는가 — 명절에 두 손이 바쁠 때

명절에 가족이 모이면 제기차기는 손이 아니라 발과 몸으로 하는 놀이다. 그런데 화면 속 놀이로 옮기면 대개 손가락으로 누르는 버튼 줄이 되어, 정작 몸은 가만히 있게 된다.

이 게임은 순서를 뒤집는다. 차는 방향은 머리를 돌려 고르고, 차는 동작은 끄덕임이다. 왼쪽으로 돌리면 앞 방향, 오른쪽으로 돌리면 다음 방향으로 바뀌고, 가운데로 돌아와야 다시 바꿀 수 있어 한 번 돌릴 때 한 방향만 바뀐다. 열 번 차서 방향을 맞히면 성공하고, 최고 기록은 다음에도 남는다. 두 손이 바쁠 때도 머리만으로 승부를 가릴 수 있다.

## 왜 안경인가 — 휴대전화·손목시계·이어폰과의 차이

- **휴대전화**: 방향 버튼을 누르려면 한 손과 한 번의 내려다봄이 필요하고, 몸으로 노는 맛이 사라진다.
- **손목시계**: 작은 화면의 화살표는 차는 방향을 몸의 방향과 이어 주지 못한다.
- **이어폰**: 목표 방향을 읽어 줄 수는 있지만, 제기가 어느 쪽으로 날아가는지 눈앞에 그려 주지 못한다.
- **안경**: 표시가 시선 축 위에 있어 호 궤적이 실제 차는 방향 쪽으로 그려지고, 방향 고르기는 머리 돌리기, 차기는 끄덕임으로 끝난다. 방향 정보가 방향 그 자체가 있는 곳에 나타난다.

한계도 솔직하다. 실제 제기 움직임을 알아보는 것이 아니라, 목표 방향을 맞혔는지로만 성공을 정하는 시연 판정이다. 센서가 안 되면 오류 코드를 남기고 버튼으로 방향을 고른다.

## 기능

머리 움직임만으로 제기차기를 하며 10번 차서 승부를 가립니다. 방향을 맞혀 차면 성공하고, 최고 기록은 다음에도 남습니다.

## 장면

명절에 가족이 모였을 때, 머리 움직임만으로 제기차기를 하며 10번 차서 승부를 가립니다.

## 방향 구성

한국 현지 × 게임 × 방향성(머리 움직임으로 차는 방향 고르기). 게임이 차기 놀이를 맡고, 방향성이 머리 방향으로 차는 방향을 고르는 일을 맡는다.

## 안경 전용 능력

머리 방향의 연계 + 끄덕임이 주 확인: 명절에 두 손이 바쁠 때도, 머리를 돌려 차는 방향을 고르고 끄덕이기만 하면 찰 수 있다. 접선: pages/play/index.ink의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인) + _onYaw(왼쪽/가운데/오른쪽 3방향, 가운데로 돌아와야 다시 바꿀 수 있음, 한 번 돌릴 때 한 방향만) + onHeadGesture('nod')가 primaryTap과 같은 주 확인으로 차기를 한다. 센서가 안 될 때는 버튼으로 방향을 고른다. 차기 판정은 시연 판정이며, 실제 제기 움직임을 알아보는 것이 아니다.

## 페이지

세 페이지 모두 canvas로 그린다(480×352, 단색 녹색 단계). 페이지마다 구도가 다르고, 선택 상자나 항목 줄은 없다.

| 페이지 | 화면 |
|---|---|
| pages/index | 종이술 우산 제기를 크게 그린 모습와 세 발자리. 고른 방향의 발자리가 밝아지고, 가운데 발자리에서 그 방향으로 호 궤적이 날아간다. 최고 기록도 함께 보인다 |
| pages/play | 위에 열 번 차기의 열 개 호(맞히면 실선, 놓치면 점선으로 흐림, 지금 차례는 밝은 고리), 아래에 세 발자리와 목표 방향으로 날아가는 호, 머리 방향 표시 |
| pages/record | 큰 제기의 종이술 수가 최고 기록과 같고, 끝낸 기록은 작은 제기들로 줄지어 선다 |

## 내용 집합

차는 방향 3가지(왼쪽/가운데/오른쪽) × 10번 고정 차례 [0, 2, 1, 0, 1, 2, 0, 1, 2, 1] — 코드에 적힌 고정 차례. 제기는 한국의 전통 민속놀이로, 발로 제기를 차 올리는 놀이다.

## 세션 간 저장

저장 키 `jegichagiGameV1`(최고 점수, 끝낸 기록, lastError).

## 권한

선언한 권한 없음. 음성 읽기는 숙주 관리이며 선언이 필요 없다.

## 제스처 대응

| 제스처(안경다리 터치판) | 키 사건 | 이 게임에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 지금 초점 이름표 실행(제기차기 시작/다음/차기/돌아가기 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그린 이름표 사이에서 초점만 이동, 밀기는 절대 실행하지 않음 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 동일(시작 화면에서는 시작, 놀이 화면에서는 차기) |
| 두 번 누르기 | Backspace | 돌아가기 |

이름표는 canvas 위에 그린 것이며 버튼이 아니다. 시뮬레이터 밀기(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 놓아도 두 번 실행되지 않으며, 실행은 누르기와 끄덕임만 인정한다.

## 오류 코드

실패하면 안경에는 짧은 코드만 보이고, 가장 최근 오류는 저장소의 `lastError`에 남는다(짧은 코드, 이 게임 이름, 버전, 원문). 이 게임에서 보일 수 있는 코드는 다음과 같다.

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패

## 판정 설명

- 점수는 실제 끄덕임과 누르기로만 정하며, 지어낸 점수는 없다.
- 차기 판정은 시연 판정이다. 실제 제기의 움직임을 알아보는 것이 아니며, 방향을 맞혔는지로만 성공을 정한다.
- 한 번 머리를 돌릴 때는 한 방향만 바뀌며, 가운데로 돌아와야 다시 바꿀 수 있고, 빙빙 돌리지 않는다.
- 센서가 안 될 때는 버튼으로 방향을 고른다. 차기 판정은 달라지지 않는다. 센서 실패는 E7001을 남긴다.

## 솔직한 경계

- 차기 판정은 방향 맞히기 시연 판정이며, 실제 제기나 발 움직임을 알아보는 것이 아니다.
- 미리 보기 환경에는 머리 센서와 끄덕임이 없어, 센서 실패 시 E7001이 남거나 이름표로 방향을 고르는 길만 닿을 수 있다. 머리 돌리기와 끄덕임의 실제 느낌은 기기에서 확인해야 한다.
- 열 번 차례는 코드에 적힌 고정 차례라, 외우면 다음 판이 쉬워진다. 숨기지 않는다.
- 최고 기록과 끝낸 기록은 이 기기의 저장소에만 남고, 다른 기기와 나누지 않는다.

## 미리 보기 이미지

![preview-jegichagi-game-index.png](../screenshots/jegichagi-game/preview-jegichagi-game-index.png)
![preview-jegichagi-game-play.png](../screenshots/jegichagi-game/preview-jegichagi-game-play.png)
![preview-jegichagi-game-play-s2.png](../screenshots/jegichagi-game/preview-jegichagi-game-play-s2.png)
![preview-jegichagi-game-record.png](../screenshots/jegichagi-game/preview-jegichagi-game-record.png)

## 심사 자료

### Feature Description

명절에 가족이 모였을 때 머리 움직임만으로 제기차기를 합니다. 종이술이 우산처럼 퍼진 제기를 크게 그리고, 왼쪽·가운데·오른쪽 세 발자리 아래에 놓았습니다. 머리를 돌려 차는 방향을 고르고 끄덕이며 차면, 제기가 목표 방향으로 호를 그리며 날아갑니다. 열 번 차기는 열 개의 호로 남아 맞히면 실선, 놓치면 점선으로 흐려지고, 최고 기록은 기록 화면 제기의 종이술 수로 보입니다. 센서가 안 되면 오류 코드를 남기고 이름표로 고릅니다.

### Opening Message

제기차기 게임에 오신 것을 환영합니다. 방향을 맞혀 끄덕이며 차세요. 10번 차면 승부가 납니다.

### Preview Media

[preview-jegichagi-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/jegichagi-game/preview-jegichagi-game-video.mp4)
![preview-jegichagi-game-index.png](../screenshots/jegichagi-game/preview-jegichagi-game-index.png)
![preview-jegichagi-game-play.png](../screenshots/jegichagi-game/preview-jegichagi-game-play.png)
![preview-jegichagi-game-play-s2.png](../screenshots/jegichagi-game/preview-jegichagi-game-play-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 그린 제기 화면(세 페이지 canvas: 종이술 우산 제기와 세 발자리, 열 번 차기의 열 개 호, 종이술 수로 보이는 최고 기록); 그림 파일 proposal-jegichagi-game-drawn.png; keyup 짝 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않음
- Improvements: 페이지마다 navigationBarTitleText를 함께 두어 aix check가 깨끗함; 그리기 원시 도구를 lib.js로 모음; 버튼 대신 canvas 이름표; README를 해설 이야기로 다시 씀
- Fixes: 없음(기능, 내용 집합, 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 첫판. 차는 방향 3가지, 10번 고정 차례, 머리 돌리기와 끄덕임으로 차기, 최고 기록과 끝낸 기록을 세션 간 저장

## 기기 시험 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 아직 실제 기기에서 검증하지 않음 |
