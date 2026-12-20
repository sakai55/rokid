# 제주시장 안내

**Studio 가져오기 주소**(Global AIUI Studio 가져오기 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-jeju-market-guide
```

**최신 AIX 내려받기:** [jeju-market-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/jeju-market-guide.aix)

![현무암 돌담 앞 감귤 상자 더미: 고른 가게의 상자가 가운데 앞으로 커지고, 확인은 바구니에 담기는 모습으로 진행된다](../../screenshots/jeju-market-guide/proposal-jeju-market-guide-drawn.png)

> 제주시장의 가게는 목록이 아니라 돌담 앞 상자 더미다. 양손에 장바구니를 든 채 고개를 돌리면 가게가 바뀌고, 끄덕이면 확인한 물건이 바구니에 하나씩 담긴다.

## 왜 이 작품인가

제주시장에서 장보는 사람의 양손은 이미 차 있다. 한 손에는 장바구니, 다른 손에는 산 것들. 가격을 확인했는지, 분량은 맞는지, 개수는 세었는지, 포장은 했는지 — 가게마다 네 가지 확인이 쌓이면 여섯 번째 가게에서는 앞의 일이 흐려진다. 휴대전화를 꺼내려면 바구니를 내려놓아야 한다. 이 안내는 돌담과 상자를 눈앞에 두고, 고개를 돌려 가게를 고르고 끄덕임으로 확인을 하나씩 마친다. 손은 바구니에 그대로 둔다.

## 왜 안경인가 — 휴대전화·시계·이어버드와의 차이

- **휴대전화**: 양손에 장바구니를 든 채 꺼낼 수 없고, 내려다보는 순간 가게와 물건이 시선에서 떠난다.
- **시계**: 손목을 들어 작은 화면을 읽어야 하고, 넘기려면 반대쪽 손이 필요하다. 그 손도 바쁘다.
- **이어버드**: 음성만으로는 어느 가게에서 몇 가지를 확인했는지 보여줄 수 없다.
- **안경**: 돌담과 상자가 실제 시장과 같은 축 위에 있다. 고개를 돌리면 그 가게가 골라지고, 끄덕이면 확인이 바구니에 담긴다.

솔직히 적는다. 이것은 눈동자 추적이 아니라 머리 방향이다. 가게 고르기는 AbsoluteOrientationSensor의 yaw를 읽고(±0.35에서 바꾸고 정면으로 돌아오면 다시 준비), 끄덕임은 onHeadGesture('nod')다. 센서를 쓸 수 없으면 밀어서 고르고, 센서 읽기 실패는 E7001을 남긴다. 가격과 분량은 현장 가게 간판이 기준이며, 안에 있는 목록은 보기이다.

## 방향과 배타의 철학

이 작품에서 방향은 가게 그 자체다. 왼쪽을 보면 앞 가게, 오른쪽을 보면 다음 가게 — 시장의 동선이 고개의 동선과 겹친다. 배타성은 양손이 바구니로 묶인 그 순간에 있다. 손이 비어 있다면 굳이 고개를 돌릴 이유가 없고, 손이 묶여 있을 때 고개와 끄덕임은 다른 어떤 입력도 대신할 수 없는 유일한 확인이 된다.

## 기능

가게 여섯 곳(감귤, 한치, 고기국수, 오메기떡, 갈치, 흑돼지)이 현무암 돌담 앞 상자 더미로 서 있고, 고른 가게의 상자가 가운데 앞으로 커진다. 기록 바구니도 선택 고리의 마지막 자리에 있다. 가게 화면에서는 네 가지 확인(가격, 분량, 개수, 포장)이 바구니 위에서 차례를 기다리고, 끄덕일 때마다 하나씩 바구니에 담긴다. 네 가지를 마치면 장보기가 기록되고, 기록 화면에서는 돌담에 걸린 바구니 이름표로 남는다.

## 페이지

| 페이지 | 역할 |
|---|---|
| pages/index | 돌담 앞 상자 더미로 가게 고르기, 고른 상자 가운데 확대 |
| pages/guide | 바구니에 확인 물건이 하나씩 담기는 핵심 화면 |
| pages/record | 돌담에 걸린 바구니 이름표로 남은 장보기 기록 |

세 페이지 모두 480×352 캔버스에 직접 그린 화면이며, 아치 골목이 아니라 열린 하늘 아래 돌담이다.

## 내용 집합

가게 6곳 × 확인 4가지, 모두 24가지 확인 항목이다. 기록은 건수로 센다.

## 저장

세션 간 저장 키 `jejuMarketGuideV1`. 고른 가게, 가게마다 확인한 항목 수, 장보기 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처

| 제스처 | 키 | 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 주 확인(가게 고르기·확인하기) |
| 위아래 밀기 | ArrowUp / ArrowDown | 초점 이동: 가게 바꾸기, 동작 이름표 사이 이동 |
| 고개 돌리기 | 머리 방향 yaw | 가게 바꾸기 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 같음 |
| 두 번 누르기 | Backspace | 이전 페이지로, 한 층만 돌아가기 |

밀기는 초점만 옮기고, 실행은 한 번 누르기와 끄덕임만 인정한다. 키 입력은 keydown과 keyup의 짝 장부를 쓴다: keydown이 실행하고 장부에 적으며, 짝이 맞는 keyup은 오래 눌렀든 아니든 버린다. 짝 없는 keyup(시뮬레이터 밀기는 keyup만 보낸다)은 그대로 초점을 옮긴다. 화면 이름표는 버튼이 아닌 view라서 밀기가 잘못 실행시키지 않는다.

## 오류 코드

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 안내 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

실패하면 화면에 코드만 표시하고, lastError에 코드와 slug, 버전, 원문을 남긴다.

## 솔직한 경계

- 가격과 분량은 현장 가게 간판이 기준이며, 안에 있는 목록은 보기이다.
- 4가지를 확인하지 않은 가게는 기록하지 않는다.
- 센서를 쓸 수 없을 때는 밀어서 가게를 고를 수 있다.

## 미리보기 스크린샷

![돌담 앞 상자 더미: 감귤 상자가 가운데로 커졌다](../../screenshots/jeju-market-guide/preview-jeju-market-guide-index.png)
![고개를 돌려 고기국수 가게를 고른 모습](../../screenshots/jeju-market-guide/preview-jeju-market-guide-index-s2.png)
![가게 화면: 확인 물건이 바구니 위에서 차례를 기다린다](../../screenshots/jeju-market-guide/preview-jeju-market-guide-guide.png)
![두 가지를 확인한 뒤: 가격표와 저울이 바구니에 담겼다](../../screenshots/jeju-market-guide/preview-jeju-market-guide-guide-s2.png)
![기록 화면: 돌담에 걸린 바구니 이름표](../../screenshots/jeju-market-guide/preview-jeju-market-guide-record.png)

## 제출 자료

### 기능 설명

제주시장에서 양손에 장바구니를 든 채 고개를 돌려 가게를 고르고, 끄덕임으로 가격·분량·개수·포장 네 가지를 하나씩 확인해 장보기를 기록합니다. 화면은 현무암 돌담 앞 상자 더미이며, 확인한 물건이 바구니에 하나씩 담기는 모습으로 진행을 보여줍니다.

### 시작 메시지

제주시장 안내입니다. 고개를 돌려 가게를 고르고 끄덕이면 확인이 하나씩 진행됩니다. 양손에 바구니를 든 채로 장보기를 마칠 수 있습니다.

### 미리보기 미디어

[preview-jeju-market-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/jeju-market-guide/preview-jeju-market-guide-video.mp4)
![preview-jeju-market-guide-index.png](../../screenshots/jeju-market-guide/preview-jeju-market-guide-index.png)
![preview-jeju-market-guide-guide-s2.png](../../screenshots/jeju-market-guide/preview-jeju-market-guide-guide-s2.png)
![preview-jeju-market-guide-record.png](../../screenshots/jeju-market-guide/preview-jeju-market-guide-record.png)

모두 4개 파일(영상 1개, 이미지 3장)이다. 영상은 미리보기에서 가게를 고르고 확인을 마치는 실제 흐름을 녹화한 것이다.

### 변경 기록

- 추가된 기능: 가게 6곳 고개로 고르기, 가게마다 4가지 끄덕임 확인, 장보기 기록.
- 개선: 1.1.0에서 세 페이지 모두 캔버스 그림으로 다시 그렸다. 아치 골목이 아닌 현무암 돌담과 상자 더미, 바구니에 담기는 확인. 키 입력에 keyup 짝 장부를 넣어 시뮬레이터 밀기가 초점을 옮기고, 오래 눌렀다 떼도 두 번 실행되지 않는다.
- 수정: 없음.

## 기기 테스트 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 미기입 |
