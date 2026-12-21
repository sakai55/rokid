# 노량진 수산시장 장보기

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-noryangjin-guide
```

**AIX 직접 다운로드**(최신 v1.1.0): [noryangjin-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/noryangjin-guide.aix)

![메커니즘 그림: 수산시장 수조 단면, 여섯 코너가 유리 수조 칸이고 칸마다 활어와 조개와 새우와 게와 건어물과 회가 그려져 있으며 고른 칸에 물결이 인다](../../screenshots/noryangjin-guide/proposal-noryangjin-guide-drawn.png)

> *수조가 곧 화면이고, 고른 칸에 물결이 인다.* KR36 · 한국 현지 × 방향성 × 주의력. v1.1.0 화면은 노량진 수산시장 수조 단면 그 자체로 그렸다. 여섯 코너는 유리 수조 칸 여섯 개이고, 칸마다 그 코너의 생물이 선으로 헤엄치며, 고른 칸은 밝아지고 물결이 인다. 상세 페이지에서는 그 생물이 큰 수조에 확대되고 확인 네 가지가 도장으로 찍히며, 기록 페이지에서는 수조 완성도와 구매 도장이 남는다.

## 왜 만드는가 — 두 손에 봉지를 든 순간

수산시장에서 손이 비는 순간은 없다. 한 손에는 이미 산 봉지, 다른 손에는 흥정 중인 생선. 그때 휴대전화를 꺼내 목록을 여는 일은 봉지를 내려놓는 일부터 시작된다.

이 에이전트는 순서를 바꾼다. 코너 선택은 고개를 돌리는 일이고, 확인은 끄덕이는 일이다. 가격과 신선도와 무게와 포장, 네 가지를 하나씩 끄덕이며 지나가면 구매가 기록된다. 두 손은 계속 봉지를 든다.

## 왜 안경인가 — 휴대전화, 손목시계, 이어폰과의 차이

- **휴대전화**: 목록이 정확해도 한 손과 잠금 해제와 내려다보기가 필요하고, 시장에서는 그 셋 다 없다.
- **손목시계**: 손목을 들면 보이지만 봉지를 든 손으로는 누를 수 없고, 코너를 가리키지도 못한다.
- **이어폰**: 코너 이름을 읽어줄 수는 있어도 지금 어느 코너를 보고 있는지는 알려주지 못한다.
- **안경**: 표시가 시선 축 위에 있고, 고개를 돌리면 그 방향의 수조 칸이 골라지며, 끄덕이면 확인 도장이 찍힌다. 방향 정보가 방향 그 자체가 있는 자리에 나타난다.

전용성은 솔직하다. 센서를 쓸 수 없으면 화면에 그렇게 표시하고 라벨로 고르게 하며, 가격과 신선도의 정답은 언제나 현장 매대 표시다.

## 기능

서울 노량진 수산시장에서 해산물을 사는 사람이 두 손에 봉지를 들고, 고개를 돌려 코너를 고르고 끄덕이며 4가지를 하나씩 확인한 뒤 구매를 기록한다. 고르기, 확인하기, 기록하기의 닫힌 고리를 시장을 도는 동안 반복해 쓴다.

## 장면

서울 노량진 수산시장에서 해산물을 사는 사람이 두 손에 봉지를 들고, 고개를 돌려 코너를 고르고 끄덕이며 4가지를 하나씩 확인한 뒤 구매를 기록한다.

## 방향 구성

한국 현지 × 방향성(고개를 돌려 코너 고르기) × 주의력(4가지 항목 확인). 방향성은 고개 방향으로 코너를 바꾸는 일을 맡고, 주의력은 4가지 항목을 하나씩 확인하는 일을 맡는다.

## 안경 전용 기능

시선과 머리 방향 맞추기: 두 손에 봉지를 들고 있을 때는 휴대전화를 꺼낼 수 없지만, 고개를 돌리면 그 코너가 골라지고 끄덕이면 확인이 된다. 접선: pages/index/index.ink의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인)와 _onYaw(±0.35로 코너 바꾸기, 정면으로 돌아오면 다시 준비) + onHeadGesture('nod')가 주 확인과 같다. 센서를 쓸 수 없을 때는 라벨로 코너를 고를 수 있고, 센서 읽기 실패는 E7001을 남긴다. 휴대전화 앱으로 같은 흐름을 하면 한 손과 한 번의 내려다보기가 필요하니, 전용성은 알고리즘이 아니라 자세에 있다.

## 페이지

세 페이지 모두 canvas로 그린다(480×352, 단색 녹색 계열). 페이지마다 구도가 다르고 선택 상자도 항목 줄도 없다.

| 페이지 | 화면 |
|---|---|
| pages/index | 수조 단면: 여섯 코너가 유리 수조 칸, 칸마다 생물 실루엣, 고른 칸에 물결, 칸 아래 확인 점 네 개 |
| pages/detail | 큰 수조에 고른 코너의 생물이 확대되고, 오른쪽에 가격과 신선도와 무게와 포장 확인 도장 네 개 |
| pages/record | 수조 여섯 칸의 완성도와 최근 구매 도장 열 |

## 내용 집합

코너 6곳(활어 코너／조개 코너／새우 코너／게 코너／건어물 코너／회 코너)×확인 4가지(가격을 확인했다／신선도를 확인했다／무게를 확인했다／포장을 확인했다), 모두 24가지 확인 항목. 기록은 실제 수로 센다.

## 세션을 넘는 저장

저장 키 `noryangjinGuideV1`. 고른 코너, 코너마다 확인한 항목 수, 구매 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처 매핑

| 제스처(안경다리 터치판) | 키 이벤트 | 이 기기의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 현재 초점 라벨 실행(확인하러 가기, 다음 코너, 구매 기록 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 라벨 사이에서 초점만 이동, 밀기는 절대 실행하지 않음 |
| 고개 돌리기 | AbsoluteOrientationSensor | 왼쪽을 보면 앞 코너, 오른쪽을 보면 다음 코너, 정면을 보면 멈춤 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(상세 페이지에서는 한 가지 확인) |
| 두 번 누르기 | Backspace | 돌아가기 |

라벨은 canvas 위에 그려진 것이지 버튼이 아니다. 시뮬레이터 밀기(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 떼도 두 번 실행되지 않으며, 실행은 누르기와 끄덕임만 인정한다.

## 오류 코드

실패하면 안경에는 코드만 그대로 보이고, 최신 오류는 저장소의 `lastError`(코드, 이 기기의 slug, 버전, 원래 문구)에 남는다. 이 기기가 보일 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

## 판정 설명

확인은 순서대로만 쌓인다. 끄덕이거나 확인 라벨을 실행할 때마다 다음 한 가지가 완료로 바뀌고, 4가지가 모두 끝나야 구매 기록 라벨이 기록을 남긴다. 끝나지 않은 코너에서 구매 기록을 실행하면 아직 확인하지 않은 것이 있다고 음성으로 알리고 아무것도 기록하지 않는다. 기록이 남을 때 그 코너의 확인 수는 4로 저장되어 수조 완성도에 반영된다.

## 솔직한 경계

- 가격과 신선도는 현장 매대가 정답이며, 안에 든 목록은 보기용이다.
- 4가지를 모두 확인하지 않은 코너는 기록하지 않는다.
- 센서를 쓸 수 없을 때는 라벨로 코너를 고를 수 있고, 화면에 센서 없음을 표시한다.
- 미리보기 호스트에는 방향 센서와 끄덕임이 없어 고개 돌리기와 끄덕임은 미리보기에서 닿을 수 없다. 라벨 경로는 그대로 동작한다. 실기기 검증은 아직이다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더(480×352 안경 화면, 2배 출력 960×704):

![preview-noryangjin-guide-index.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-index.png)
![preview-noryangjin-guide-detail.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-detail.png)
![preview-noryangjin-guide-detail-s2.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-detail-s2.png)
![preview-noryangjin-guide-record.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-record.png)

## 제출 자료

### Feature Description

서울 노량진 수산시장에서 두 손에 봉지를 든 사람이 고개를 돌려 여섯 코너 중 하나를 고르고, 끄덕이며 가격과 신선도와 무게와 포장 네 가지를 하나씩 확인한 뒤 구매를 기록한다. 화면은 수조 단면으로 그려져 코너마다 활어와 조개와 새우와 게와 건어물과 회가 칸 안에서 헤엄치고, 고른 칸에 물결이 인다. 센서가 없으면 라벨로 고르고, 네 가지를 마치지 않은 코너는 기록하지 않으며, 가격과 신선도의 정답은 현장 매대 표시다.

### Opening Message

노량진 수산시장에서 두 손이 바빠도 괜찮아요. 고개를 돌려 코너를 고르고, 끄덕이며 확인해요.

### Preview Media

[preview-noryangjin-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/noryangjin-guide/preview-noryangjin-guide-video.mp4)
![preview-noryangjin-guide-index.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-index.png)
![preview-noryangjin-guide-detail.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-detail.png)
![preview-noryangjin-guide-record.png](../../screenshots/noryangjin-guide/preview-noryangjin-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그려진 수조 단면 화면(세 페이지 canvas: 수조 칸 고르기, 생물 확대와 확인 도장, 수조 완성도 기록), 메커니즘 그림 proposal-noryangjin-guide-drawn.png, 15초 미리보기 영상 다시 녹화, keyup 짝 장부로 시뮬레이터 밀기는 초점만 이동하고 길게 눌러도 두 번 실행되지 않음
- Improvements: 페이지마다 def에 navigationBarTitleText를 함께 실어 aix check가 깨끗함, 그리기 원시 도구를 lib.js로 모음, 버튼 대신 canvas 위에 라벨을 그림, README를 해설 서사로 다시 씀
- Fixes: 없음(메커니즘, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 초판, 코너 여섯 곳과 확인 네 가지, 고개 방향으로 고르고 끄덕여 확인, 구매 기록을 세션을 넘어 저장

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실기기 미검증 |
