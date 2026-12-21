# 부산 어묵 끓이기

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-busan-eomuk-watch
```

**AIX 직접 다운로드**(최신 v1.1.0): [busan-eomuk-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/busan-eomuk-watch.aix)

![기구 그림: 국물 솥 단면에 긴 꼬치 여섯 개가 줄지어 꽂히고 접힌 어묵이 물결에 흔들리며 선택한 꼬치의 김이 남은 시간을 보여준다](../../screenshots/busan-eomuk-watch/proposal-busan-eomuk-watch-drawn.png)

> *솥이 곧 화면이다. 김이 남은 시간이다.* KR39 · 한국 현지 × 주의력 × 방향성. v1.1.0 화면은 어묵 솥의 단면 그 자체다: 긴 꼬치 여섯 개가 국물에 줄지어 꽂히고, 접힌 어묵 리본이 물결에 흔들린다. 고른 꼬치는 밝게 빛나고 그 김의 높이가 남은 시간이며, 타이머가 도는 솥에서는 국물 거품이 올라온다. 기록 페이지는 꺼낸 꼬치가 쟁반에 줄지어 놓인다.

## 왜 만드는가 — 두 손이 바쁜 순간에 냄비가 여섯 개

부산 어묵 가게에서 끓이는 사람의 두 손은 꼬치를 뒤집고 국물을 뜨느라 바쁘다. 냄비는 여섯 개, 어묵마다 익는 시간이 다르다. 그 순간 휴대전화를 꺼내 타이머를 맞추는 일은, 바로 그 손이 없다는 뜻이다.

이 에이전트는 순서를 뒤집는다. 고개를 돌리면 그 냄비가 골라지고, 끄덕이면 타이머가 시작되며, 시간이 되면 음성으로 알려준다. 다 끓인 어묵을 꺼낼 때만 기록이 남는다. 고르기, 시작, 알림, 꺼내기, 기록의 닫힌 고리를 영업 내내 반복할 수 있다.

## 왜 안경인가 — 휴대전화, 손목시계, 이어폰과의 차이

- **휴대전화**: 타이머는 정확하지만 꺼내는 손과 보는 눈이 필요하다. 끓이는 중에는 그 둘이 가장 부족하다.
- **손목시계**: 남은 시간은 보여줘도 어느 냄비를 보고 있는지는 모른다. 젖은 손으로 눌러야 하는 것도 마찬가지다.
- **이어폰**: "다 끓였어요"는 말할 수 있어도, 어느 꼬치인지, 김이 얼마나 남았는지는 보이지 않는다.
- **안경**: 고개 방향이 곧 냄비 선택이다. 왼쪽을 보면 앞 냄비, 오른쪽을 보면 다음 냄비, 정면으로 돌아오면 다시 준비된다. 끄덕임이 시작이고, 솥 그림의 김과 거품이 시야 안에서 상태를 보여준다. 시선과 머리 방향의 맞춤은 두 손이 바쁜 자세에서만 의미가 있는 능력이다.

## 기능

부산 어묵 가게에서 어묵을 끓이는 사람이 두 손이 바쁜 채 고개를 돌려 냄비를 고르고, 끄덕여 타이머를 시작한 뒤, 시간이 되면 음성으로 듣고 다 끓인 어묵을 꺼내 기록한다. 어묵 6가지마다 시간이 다르다.

## 장면

부산 어묵 가게에서 어묵을 끓이는 사람이 두 손이 바쁜 채 고개를 돌려 냄비를 고르고, 끄덕여 타이머를 시작한 뒤, 시간이 되면 음성으로 듣고 다 끓인 어묵을 꺼내 기록한다.

## 방향 구성

한국 현지 × 주의력(어묵 끓이기 지켜보기) × 방향성(고개를 돌려 냄비 고르기). 주의력은 타이머를 지키는 일을 맡고, 방향성은 고개 방향으로 냄비를 바꾸는 일을 맡는다.

## 안경 전용 기능

시선과 머리 방향 맞추기: 두 손이 바빠 어묵을 끓이는 중에는 휴대전화를 꺼낼 수 없지만, 고개를 돌리면 그 냄비가 골라지고 끄덕이면 타이머가 시작되며, 시간이 되면 음성으로 알려준다. 접선은 실제 코드 그대로다: 고르기 페이지와 지키기 페이지의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인)와 _onYaw(왼쪽/정면/오른쪽 세 구역으로 냄비 바꾸기, 정면으로 돌아오면 다시 준비) + onHeadGesture('nod')가 주 확인과 같다. 지키기 페이지는 onLoad에서 저장된 selected를 읽어 처음 자리를 정한다. 센서를 쓸 수 없을 때는 라벨 조작으로 냄비를 고를 수 있고, 센서 읽기 실패는 E7001을 남긴다.

## 페이지

세 페이지 모두 canvas 그림(480×352, 단색 녹색 계조)이며 페이지마다 구도가 다르다. 선택 상자도 항목 줄도 없다:

| 페이지 | 화면 |
|---|---|
| pages/index | 국물 솥 단면과 꼬치 여섯 개. 고른 꼬치가 빛나고 김이 남은 시간을 보여준다 |
| pages/watch | 같은 솥. 도는 타이머의 거품과 김, 고른 꼬치의 남은 초를 함께 보여준다 |
| pages/record | 쟁반 위에 꺼낸 꼬치가 줄지어 놓이고 개수를 센다 |

## 내용 집합

어묵 6가지와 초: 어묵 꼬치 180／매운 어묵 240／치즈 어묵 300／야채 어묵 210／김말이 어묵 270／새우 어묵 150. 기록은 건수로 센다.

## 세션을 넘는 저장

저장 키 `busanEomukWatchV1`. 고른 냄비, 냄비마다 타이머, 끓이기 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처 대응

| 제스처(다리 터치패드) | 키 이벤트 | 이 기기에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 현재 초점 라벨 실행(끓이기/시작/다음 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 라벨 사이에서 초점만 옮긴다. 밀기만으로는 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(냄비 고르기·타이머 시작) |
| 두 번 누르기 | Backspace | 앞 페이지로 돌아가기 |

라벨은 canvas에 그려진 것이며 버튼이 아니다: 시뮬레이터 밀기(keyup만)에서는 초점만 옮겨져 잘못 실행되지 않고, 길게 눌렀다 떼어도 두 번 실행되지 않는다. 실행은 누르기와 끄덕임만 맡는다. 고개 돌리기는 고르기 페이지와 지키기 페이지에서 냄비를 바꾼다.

## 오류 코드

실패하면 화면에는 있는 그대로의 코드만 보여주고, 가장 최근 오류를 저장의 `lastError`(그대로의 코드, 이 기기의 slug, 버전, 원래 문구)에 남긴다. 이 기기가 보여줄 수 있는 코드는:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

## 판정 설명

기록은 다 끓인 어묵을 꺼냈을 때만 남는 것이 이 기기의 판정이다: 시간이 되기 전에 누르면 남은 시간만 알려주고 기록은 쓰지 않으며, 시간이 된 뒤 확인해야 꺼낸 것으로 기록된다. 각 냄비의 알림은 한 번만 울린다.

## 솔직한 경계

- 익힘 정도를 재지 않으며, 시간만으로 알려준다. 시간은 기준이며, 어묵 두께와 불 세기에 따라 달라진다.
- 센서를 쓸 수 없을 때는 라벨 조작으로 냄비를 고를 수 있다. 타이머 자체는 센서에 기대지 않는다.
- 기록은 다 끓인 어묵을 꺼냈을 때만 남는다.
- 미리보기에는 머리 센서가 없어 고개 돌리기로 냄비를 바꾸는 일은 실제 기기에서만 확인할 수 있다. 라벨 조작으로는 같은 흐름을 진행할 수 있다.
- 남은 시간 표시는 페이지를 다시 그릴 때 갱신되며, 초마다 저절로 줄어드는 화면은 아니다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 그림(480×352 안경 캔버스, 2배 출력 960×704). 냄비 고르기 → 지키기 → 기록의 흐름:

![preview-busan-eomuk-watch-index.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-index.png)
![preview-busan-eomuk-watch-watch.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-watch.png)
![preview-busan-eomuk-watch-watch-s2.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-watch-s2.png)
![preview-busan-eomuk-watch-record.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-record.png)

## 제출 자료

### Feature Description

부산 어묵 가게에서 어묵을 끓이는 사람이 두 손이 바쁜 채 고개를 돌려 냄비를 고르고, 끄덕여 타이머를 시작한 뒤, 시간이 되면 음성으로 듣고 다 끓인 어묵을 꺼내 기록한다. 어묵 6가지(꼬치 180초, 매운 240초, 치즈 300초, 야채 210초, 김말이 270초, 새우 150초)는 국물 솥에 꽂힌 꼬치로 그려지고, 고른 꼬치의 김이 남은 시간을 보여준다. 밀기로 초점을 옮기고 누르기와 끄덕임으로 실행하며, 기록은 다 끓인 어묵을 꺼냈을 때만 남는다.

### Opening Message

부산 어묵 가게에서 두 손이 바빠도 괜찮아요. 고개를 돌려 냄비를 고르고, 끄덕여 타이머를 시작해요. 솥의 김이 남은 시간을 보여줄게요.

### Preview Media

[preview-busan-eomuk-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-video.mp4)
![preview-busan-eomuk-watch-index.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-index.png)
![preview-busan-eomuk-watch-watch.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-watch.png)
![preview-busan-eomuk-watch-record.png](../../screenshots/busan-eomuk-watch/preview-busan-eomuk-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그림판 어묵 솥 화면(세 페이지 canvas: 꼬치 고르기, 김과 거품의 지키기, 꺼낸 꼬치 기록); 기구 그림 proposal-busan-eomuk-watch-drawn.png; 15초 미리보기 영상 다시 찍기; keyup 대응 장부로 시뮬레이터 밀기는 초점 이동만, 길게 눌렀다 떼어도 두 번 실행되지 않음
- Improvements: 각 페이지 def에 navigationBarTitleText 함께 적기(aix check 문제 없음); 그림 부품을 lib.js로 모으기; 버튼 대신 canvas 라벨로 조작; README를 설명의 이야기로 다시 쓰기
- Fixes: 없음(기구, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 첫판; 어묵 6가지와 시간, 고개로 냄비 고르기, 끄덕여 타이머 시작, 꺼낸 기록의 세션을 넘는 저장

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실제 기기 미검증 |
