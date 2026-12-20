# 광장시장 장보기

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-gwangjang-market
```

**AIX 직접 내려받기**(최신판): [gwangjang-market.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/gwangjang-market.aix)

![광장시장 아치 골목 그림: 아치 천장 아래 가게 여섯 곳이 간판과 김과 음식 그림으로 늘어서고, 고른 가게의 등불이 켜져 커지며, 발자국 길이 카운터까지 이어진다](../../screenshots/gwangjang-market/proposal-arcade-alley.png)

> *Shopping the arcade by turning your head.* KR35, 버전 1.1.0. 이 작품의 명제는 하나다: **방향 자체가 입력이다.** 시장에서 방향은 고르기다. 고개를 돌리면 가게가 골라지고, 끄덕이면 확인이 된다.

## 왜 이 작품인가

서울 광장시장의 아치 천장 아래 골목은 먹는 사람에게는 천국이고, 사는 사람에게는 시험이다. 양손에는 이미 봉지가 들려 있고, 김이 오르는 카운터 앞에서는 줄이 밀리고, 상인은 묻고, 돈은 내야 하고, 포장은 받아야 하고, 가방에 넣어야 한다. 빠뜨리는 것은 늘 같은 것들이다. 가격을 안 물어봤거나, 포장을 안 받았거나, 산 것을 어디에 넣었는지 모르는 것. 시장 장보기가 실패하는 순간은 정보가 없어서가 아니다. 두 손이 비어 있지 않은 바로 그 순간에, 가진 도구가 전부 빈 손과 내려다보는 시선을 요구하기 때문이다.

그래서 이 작품은 시장을 목록으로 줄이지 않는다. 화면은 시장 그 자체의 그림이다. 아치 천장 아래 원근 골목이 펼쳐지고, 여섯 가게가 간판과 김과 음식 그림으로 양쪽에 늘어서며, 고개를 돌리면 목표 가게의 등불이 켜져 커지고, 바닥의 발자국 길이 그 가게 카운터까지 이어진다. 가게 앞에 서면 확인 네 가지가 등불 네 개로 걸려 있어, 끄덕일 때마다 하나씩 켜진다. 네 개가 다 켜져야 봉지에 담기고 영수증에 도장이 찍힌다.

## 왜 안경인가: 휴대전화와 시계와 이어버드와의 차이

- **휴대전화**: 봉지를 내려놓고, 화면을 켜고, 목록을 눌러야 한다. 카운터 앞 줄에서 그 동작은 곧 뒤처짐이다. 시선은 음식에서 떠나고, 손은 기름 묻은 화면으로 간다.
- **시계**: 손목을 들어 작은 화면을 읽으려면 다른 손이 필요하다. 봉지를 든 손으로는 누를 수 없고, 진동은 어느 가게인지, 무엇을 빠뜨렸는지 보여 주지 못한다.
- **이어버드**: 음성에는 공간 기준이 없다. "다음 가게"라는 말은 골목의 어느 쪽인지 가리키지 못하고, 확인 네 가지 중 무엇이 남았는지도 눈에 남지 않는다.
- **안경**: 화면이 눈과 같은 축 위에, 실제 골목 위에 겹쳐 있다. 고개를 돌리는 동작이 곧 가게 고르기이고, 끄덕임은 상인에게 하는 그 끄덕임 그대로 확인이다. 드는 것도, 내려다보는 것도, 봉지를 내려놓는 것도 없다.

솔직히 적는다. 이것은 눈동자 추적이 아니라 고개 방향 가리키기다. 안경에 시선 추적기는 없고, 이 설계는 있는 척하지 않는다. 머리 센서가 안 되면 관자놀이 밀기와 누르기가 같은 판정으로 대신하고, 실패는 숨기지 않고 E7001로 남긴다. 위치 정보는 쓰지 않는다. 골목 안에서는 위성 신호보다 고개가 정직하다.

## 방향성과 배타성

시장에서 몸은 이미 방향으로 일한다. 왼쪽 가게를 보려면 왼쪽으로 돌고, 샀다고 말하려면 끄덕인다. 이 작품은 그 몸의 언어를 그대로 입력으로 받는다. 왼쪽을 보면 앞 가게, 오른쪽을 보면 다음 가게, 정면으로 돌아오면 다시 준비되고, 끄덕이면 확인 등불이 하나 켜진다. 다른 기기가 이 장면을 대신할 수 없는 이유는 기능이 많아서가 아니다. 선택과 확인이 일어나는 자리가 얼굴 그 자체이기 때문이다. 휴대전화 앱으로 옮기면 골목 그림은 남겠지만, 고개 돌리기와 끄덕임이라는 입력은 사라지고, 남는 것은 눌러야 하는 목록뿐이다. 그 목록이 바로 이 작품이 거부하는 것이다.

## 기능

서울 광장시장에서 간식을 사는 사람이 두 손에 봉지를 들고, 고개를 돌려 가게를 고르고 끄덕이며 네 가지를 하나씩 확인한 뒤 구매를 기록한다. 가게 여섯 곳마다 확인 네 가지, 모두 스물네 가지 확인 항목이며, 네 가지를 모두 마친 가게만 장바구니 기록에 남는다. 기록은 기기에 저장되어 다음에 열어도 봉지와 영수증에 그대로 나타난다.

## 장면

광장시장 골목에서 두 손에 봉지를 든 사람이, 휴대전화를 꺼내지 않고 가게를 고르고, 산 것을 빠짐없이 확인하고, 기록까지 남긴다.

## 방향 구성

한국 현지와 방향성과 주의력. 방향성이 고개 방향으로 가게를 바꾸는 일을 맡고, 주의력이 네 가지 항목을 하나씩 확인하는 일을 맡는다. 둘은 장식이 아니라 장면의 뼈대다. 방향이 없으면 고를 수 없고, 확인이 없으면 기록이 남지 않는다.

## 안경 전용 능력

두 손에 봉지를 들고 있을 때는 휴대전화를 꺼낼 수 없지만, 고개를 돌리면 그 가게가 골라지고 끄덕이면 확인이 된다. 접선은 첫 페이지의 머리 방향 센서 읽기(존재 여부 확인)와 방향 판정(왼쪽과 오른쪽으로 가게 바꾸기, 정면으로 돌아오면 다시 준비), 그리고 전 페이지의 끄덕임이 주 확인과 같다는 점이다. 센서를 쓸 수 없을 때는 버튼과 밀기로 고를 수 있고, 센서 읽기 실패는 E7001을 남긴다.

## 페이지

| 페이지 | 그림 |
|---|---|
| pages/index | 아치 골목: 원근으로 늘어선 가게 여섯 곳, 고른 가게의 등불과 발자국 길 |
| pages/detail | 가게 정면: 큰 간판과 차양 아래 확인 등불 네 개, 끄덕일 때마다 하나씩 점등 |
| pages/record | 장바구니: 봉지 위로 삐져나온 음식과 영수증 도장 여섯 개, 출구 등불 |

세 페이지 모두 480x352 캔버스에 그린 화면이며, 페이지마다 그림 구성이 다르다. 골목은 원근 그림, 정면은 무대 그림, 기록은 봉지와 영수증 그림이다. 가게 행 목록이나 선택 상자는 어디에도 없다.

## 내용 집합

가게 6곳(빈대떡, 마약김밥, 육회, 순대, 어묵, 떡볶이)과 확인 4가지(샀다, 가격을 확인했다, 포장했다, 가방에 넣었다), 모두 24가지 확인 항목. 기록은 실제 수로 센다.

## 저장

저장 키 `gwangjangMarketV1`. 고른 가게, 가게마다 확인한 항목 수, 구매 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처

| 한 번 누르기 | Enter | 주 확인(상세 페이지에서는 한 가지 확인) |
|---|---|---|
| 위아래 밀기 | ArrowUp / ArrowDown | 가게 선택 바꾸기 |
| 고개 돌리기 | 머리 방향 센서 | 왼쪽은 앞 가게, 오른쪽은 다음 가게 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 동일 |
| 두 번 누르기 | Backspace | 돌아가기 |

## 오류 코드

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

실패하면 화면에 있는 그대로의 코드를 보여주고, lastError에는 코드와 slug, 버전, 원래 문구를 함께 남긴다.

## 솔직한 경계

- 가격과 신선도는 현장 매대가 정답이며, 안에 든 가게 목록은 보기용이다.
- 네 가지를 모두 확인하지 않은 가게는 기록하지 않는다.
- 센서를 쓸 수 없을 때는 버튼으로 가게를 고를 수 있다.
- 미리 보기에서는 머리 센서가 없어 버튼으로 고르는 모습이 찍힌다. 고개 돌리기와 끄덕임은 실기기에서 확인한다.
- 위치 정보는 쓰지 않는다. 실제 가게 위치를 안내하는 것이 아니라, 골목에서 고르고 확인하는 흐름을 돕는다.

## 미리보기 스크린샷

![preview-gwangjang-market-index.png](../../screenshots/gwangjang-market/preview-gwangjang-market-index.png)
![preview-gwangjang-market-index-s2.png](../../screenshots/gwangjang-market/preview-gwangjang-market-index-s2.png)
![preview-gwangjang-market-detail.png](../../screenshots/gwangjang-market/preview-gwangjang-market-detail.png)
![preview-gwangjang-market-detail-s2.png](../../screenshots/gwangjang-market/preview-gwangjang-market-detail-s2.png)
![preview-gwangjang-market-record.png](../../screenshots/gwangjang-market/preview-gwangjang-market-record.png)
![preview-gwangjang-market-record-empty.png](../../screenshots/gwangjang-market/preview-gwangjang-market-record-empty.png)

## 제출 자료

### Feature Description

서울 광장시장 아치 골목에서 두 손에 봉지를 든 사람을 위해, 고개를 돌려 가게 여섯 곳 중 하나를 고르고 끄덕이며 네 가지(샀다, 가격 확인, 포장, 가방에 넣기)를 하나씩 확인해 구매를 기록합니다. 화면은 목록이 아니라 시장 골목 그림으로, 고른 가게의 등불이 켜져 커지고 발자국 길이 카운터까지 이어지며, 확인은 등불 네 개가 하나씩 켜지는 것으로 보입니다. 기록은 장바구니 봉지와 영수증 도장으로 남습니다.

### Opening Message

광장시장에서 두 손이 바빠도 괜찮아요. 고개를 돌려 가게를 고르고, 끄덕이며 확인해요.

### Preview Media

[preview-gwangjang-market-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/gwangjang-market/preview-gwangjang-market-video.mp4)
![preview-gwangjang-market-index.png](../../screenshots/gwangjang-market/preview-gwangjang-market-index.png)
![preview-gwangjang-market-detail-s2.png](../../screenshots/gwangjang-market/preview-gwangjang-market-detail-s2.png)
![preview-gwangjang-market-record.png](../../screenshots/gwangjang-market/preview-gwangjang-market-record.png)

### Change Log

- Features: 버전 1.1.0에서 세 페이지를 모두 캔버스 그림으로 다시 그렸다. 아치 골목 원근 그림, 가게 정면 확인 등불, 장바구니와 영수증 도장. 가게 고르기와 네 가지 확인과 구매 기록의 흐름은 그대로다.
- Improvements: 고른 가게는 등불이 켜져 커지고 발자국 길이 이어져, 목록을 읽지 않아도 지금 어디를 보는지 알 수 있다. 확인 진행은 등불 점등으로 보인다.
- Fixes: 없음.

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 미기입 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 미기입 |
