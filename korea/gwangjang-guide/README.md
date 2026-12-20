# 광장시장 안내

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-gwangjang-guide
```

**AIX 바로 내려받기**(최신 v1.1.0): [gwangjang-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/gwangjang-guide.aix)

![방식 그림: 광장시장 십자 골목의 평면도, 여섯 가게는 골목을 따라 늘어선 물건 그 자체이고 고른 떡볶이 냄비가 커지며 빛난다](../../screenshots/gwangjang-guide/proposal-gwangjang-guide-drawn.png)

> *골목 평면도가 곧 화면이다.* KR40 · 한국 현지 × 방향성(고개를 돌려 가게 고르기) × 주의력(확인 항목 하나씩 지키기). v1.1.0 화면은 광장시장 십자 골목을 위에서 본 평면도이다. 여섯 가게는 골목을 따라 늘어선 물건 그 자체(녹두전 판, 마약김밥 말이, 떡볶이 냄비, 순대 꼬치, 비빔밥 그릇, 한복 원단 말이)이고, 고개를 돌려 고른 가게가 커지며 빛난다. 확인 화면에서는 가게 차양 아래 확인 꼬리표에 하나씩 도장이 찍히고, 기록 화면에서는 골목에 도장이 남는다.

## 왜 만드는가 — 양손에 장바구니를 든 채로

광장시장에서 장을 볼 때는 양손에 장바구니가 들려 있는 것이 보통이다. 그 상태에서 가게마다 가격을 보고, 분량을 보고, 개수를 세고, 포장까지 챙기는 일을 머릿속으로만 하면 하나쯤 빠뜨리기 쉽다.

이 안내대는 그 순서를 안경 쪽에 둔다. 고개를 돌리면 가게가 골라지고, 끄덕이면 확인 항목이 하나씩 끝나며, 네 가지를 마치면 도장이 찍혀 장보기 기록이 남는다. 손은 장바구니를 든 채로 있어도 된다.

## 왜 안경인가 — 휴대전화, 시계, 이어폰과의 차이

- **휴대전화**: 목록을 열려면 손이 필요하고, 시장 골목에서 그 손이 가장 아쉽다.
- **시계**: 손목을 들면 보이지만, 확인을 하나씩 넘기는 조작은 다른 손이 필요하다.
- **이어폰**: 다음 확인을 읽어 줄 수는 있어도, 어느 가게를 골랐고 몇 가지를 마쳤는지는 눈으로 봐야 한다.
- **안경**: 골목 평면도가 시선 안에 있고, 고개 방향으로 가게를 고르고 끄덕임으로 확인이 진행된다. 보는 곳과 조작하는 곳이 같은 자리이다.

## 개요

광장시장에서 장보는 사람이 양손에 장바구니를 든 채 고개를 돌려 가게를 고르고, 끄덕임으로 확인 항목을 하나씩 마친 뒤, 장보기가 끝나면 기록을 남긴다. 가게 6곳 × 확인 4가지, 모두 24가지 확인 항목이다.

## 장면

광장시장에서 장보는 사람이 양손에 장바구니를 든 채 고개를 돌려 가게를 고르고, 끄덕임으로 확인을 마친 뒤, 장보기가 끝나면 기록을 남긴다.

## 방향 구성

한국 현지 × 방향성(고개를 돌려 가게 고르기) × 주의력(확인 항목 하나씩 지키기). 방향성은 가게를 고르는 일을 맡고, 주의력은 확인을 하나씩 마치는 일을 맡는다.

## 안경 전용 기능

시선과 머리 방향 맞추기: 양손에 장바구니를 들고 있을 때는 휴대전화를 꺼낼 수 없지만, 고개를 돌리면 그 가게가 골라지고 끄덕이면 확인이 하나씩 진행되며, 다음 확인은 음성으로 들을 수 있다. 접선: pages/index/index.ink의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인)와 _onYaw(±0.35에서 가게 바꾸기, 정면으로 돌아오면 다시 준비) + onHeadGesture('nod')가 주 확인과 같다. 센서를 쓸 수 없을 때는 그려진 꼬리표로 가게를 고를 수 있고, 센서 읽기 실패는 E7001을 남긴다.

## 페이지

세 페이지 모두 canvas로 그린다(480×352, 한 가지 초록의 단계). 페이지마다 구도가 다르고, 선택 상자도 항목 줄도 없다:

| 페이지 | 화면 |
|---|---|
| pages/index | 십자 골목 평면도. 여섯 가게는 차양 아래 물건 그 자체이고, 고른 가게가 커지며 빛나고, 마친 확인 수가 점으로 보인다 |
| pages/guide | 고른 가게가 크게 서고, 옆에 걸린 확인 꼬리표 네 장에 끄덕일 때마다 도장이 하나씩 찍힌다 |
| pages/record | 골목 평면도 위에 장보기를 마친 가게마다 도장이 찍히고, 가운데에 기록 건수가 보인다 |

## 내용 집합

가게 6곳(녹두전／마약김밥／떡볶이／순대／비빔밥／한복 원단) × 확인 4가지(가격을 확인했다／분량을 확인했다／개수를 확인했다／포장했다), 모두 24가지 확인 항목이다. 기록은 건수로 센다.

## 저장

저장 키 `gwangjangGuideV1`. 고른 가게, 가게마다 확인한 항목 수, 장보기 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처

| 제스처(다리 터치판) | 키 이벤트 | 이 안내대에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 초점이 있는 그려진 꼬리표 실행(확인하러／확인하기／기록하기 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 꼬리표 사이에서 초점만 옮긴다. 밀기로는 실행하지 않는다 |
| 고개 돌리기 | AbsoluteOrientationSensor의 yaw | 왼쪽을 보면 앞 가게, 오른쪽을 보면 다음 가게, 정면을 보면 멈춘다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(가게 열기, 확인 하나 진행) |
| 두 번 누르기 | Backspace | 앞 페이지로 돌아가기 |

꼬리표는 단추가 아니라 canvas에 그려져 있다. 시뮬레이터에서 밀기(keyup만 옴)는 초점만 옮기고 실행하지 않으며, 길게 눌렀다 떼어도 두 번 실행하지 않는다. 실행은 누르기와 끄덕임뿐이다.

## 오류 코드

실패하면 화면에 있는 그대로의 코드를 보여주고, lastError에는 코드와 slug, 버전, 원래 문구를 함께 남긴다. 이 안내대에서 나올 수 있는 코드는 다음과 같다:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

## 판정 설명

가게 6곳 × 확인 4가지의 장보기 순서 안내대이며, 결제나 주문은 하지 않는다. 시장 안내 응용의 대신이 아니라, 양손이 바쁠 때 확인을 빠뜨리지 않게 돕는 자리로 둔다.

## 솔직한 경계

- 가격과 분량은 현장 가게 간판이 기준이며, 안에 있는 목록은 보기이다.
- 4가지를 확인하지 않은 가게는 기록하지 않는다.
- 센서를 쓸 수 없을 때는 그려진 꼬리표로 가게를 고를 수 있다.
- 미리보기 실행 환경에는 머리 센서가 없고 끄덕임도 할 수 없다. 고개를 돌려 고르는 상태는 미리보기 그림으로 재현할 수 없어, 같은 처리를 그려진 꼬리표로 진행한다. 실제 기기 확인은 아직이다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 그림(480×352 안경 화면, 2배 출력 960×704):

![preview-gwangjang-guide-index.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-index.png)
![preview-gwangjang-guide-guide.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-guide.png)
![preview-gwangjang-guide-guide-s2.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-guide-s2.png)
![preview-gwangjang-guide-record.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-record.png)

## 제출 자료

### Feature Description

광장시장 십자 골목의 평면도를 화면으로 그린 장보기 안내대. 양손에 장바구니를 든 채 고개를 돌려 여섯 가게(녹두전, 마약김밥, 떡볶이, 순대, 비빔밥, 한복 원단) 중 물건 그 자체로 그려진 가게를 고르고, 끄덕여 네 가지 확인(가격, 분량, 개수, 포장)을 마치면 도장이 찍혀 장보기 기록이 남는다. 밀기는 초점만 옮기고 실행은 누르기와 끄덕임뿐이며, 센서를 쓸 수 없으면 있는 그대로의 오류 코드를 보여준다.

### Opening Message

광장시장에서 양손에 장바구니를 들어도 괜찮아요. 고개를 돌려 가게를 고르고, 끄덕여 확인을 마쳐요.

### Preview Media

[preview-gwangjang-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/gwangjang-guide/preview-gwangjang-guide-video.mp4)
![preview-gwangjang-guide-index.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-index.png)
![preview-gwangjang-guide-guide.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-guide.png)
![preview-gwangjang-guide-record.png](../../screenshots/gwangjang-guide/preview-gwangjang-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그린 십자 골목 화면(세 페이지 canvas: 물건으로 그린 여섯 가게 고르기, 확인 꼬리표 도장 찍기, 골목 도장 기록); 방식 그림 proposal-gwangjang-guide-drawn.png; 15초 미리보기 영상 다시 찍기; keyup 짝 장부(시뮬레이터 밀기는 초점 이동만, 길게 눌러도 두 번 실행 안 함, GlobalHook 무시)
- Improvements: 각 페이지 def에 navigationBarTitleText(aix check 깨끗함); 그리기 부품을 lib.js로 모으기; 단추 대신 canvas에 꼬리표 그리기; README를 설명 이야기로 다시 쓰기
- Fixes: 없음(방식, 내용 집합, 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 첫 판; 가게 6곳 × 확인 4가지, 고개 방향으로 고르기, 끄덕임으로 확인, 기록을 세션을 넘어 저장

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실제 기기 미확인 |
