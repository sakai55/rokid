# 제주 여행 수첩

**Studio 가져오기 주소**(Global AIUI Studio의 Import Project 입력란에 복사하세요):

```
https://github.com/sakai55/rokid/tree/agent-jeju-trip-hub
```

**AIX 직접 다운로드**(최신 v1.1.0): [jeju-trip-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/jeju-trip-hub.aix)

![그림: 가운데 한라산 원추와 분화구, 둘레 해안 타원에 돌하르방과 등대 핀 스무 개가 서고 고른 핀이 빛난다](../../screenshots/jeju-trip-hub/proposal-jeju-trip-hub-drawn.png)

> *수첩은 섬 그 자체, 도구는 해안의 돌하르방과 등대.* KR22 · 한국 현지 × 집합 총괄 × 주의. v1.1.0의 화면은 제주 섬입니다. 가운데 한라산 원추와 분화구가 서고, 둘레 해안 타원을 따라 여행 도구 스무 가지가 돌하르방과 등대가 번갈아 서는 핀으로 놓입니다. 고른 핀은 빛나며 분화구에서 빛줄기가 닿고, 끝낸 도구의 핀은 밝게 켜진 채 남습니다. 전체 진행은 아래 해안 도로를 달리는 표시의 위치로 보여 줍니다. 각 도구 페이지에서는 구석에 작은 섬과 자기 핀을 남기고, 그 땅의 작은 풍경(비행기, 렌터카, 시장 가판, 감귤 나무…) 안에 진행 상태를 그려 넣습니다. 기록 페이지(t20)는 섬 완성도를 보여 줍니다.

## 왜 만드는가 — 여행의 손은 짐으로 차 있다

제주 여행에서 확인이 필요한 순간은 공항에 내렸을 때, 렌터카를 받을 때, 버스 정류장에서 막차를 가늠할 때, 시장에서 현금을 찾을 때입니다. 그때마다 휴대전화를 꺼내 수첩 앱을 여는 일은 짐과 표로 찬 손에 일 하나를 더 얹는 일입니다.

이 수첩은 확인을 시선 안에 둡니다. 도착·렌터카·버스·한라산·해변·시장·카페·박물관·감귤·숙박·사진·기념품·환전·날씨·분실물·긴급 전화·인사·음식·환승·기록, 스무 가지 도구를 섬 해안의 핀으로 한눈에 보고, 고개 끄덕임과 스와이프만으로 하나씩 끝냅니다. 끝낸 핀은 켜진 채 남으므로 여행의 진행 자체가 지도가 됩니다.

## 왜 안경인가 — 휴대전화·시계·이어폰과의 차이

- **휴대전화**: 수첩으로는 훌륭하지만 열 때마다 한 손과 내려다보는 시선이 필요합니다. 정류장 끝이나 시장 통로에서는 그 한순간이 아깝습니다.
- **시계**: 손목을 들면 보이지만 도구 스무 가지의 전체 그림과 각 항목의 문장은 작은 화면에 담기지 않습니다.
- **이어폰**: 읽어 줄 수는 있어도 어디까지 끝냈는지의 전체 그림은 소리만으로 잡히지 않습니다.
- **안경**: 섬과 핀이 시선의 축에 있고, 확인은 고개 끄덕임, 선택은 안경다리 스와이프입니다. 얼굴을 든 채 풍경을 보면서 수첩이 나아갑니다.

## 기능

제주를 여행하는 사람이 수첩 한 권으로 여행 도구 스무 가지를 끝까지 사용합니다. 목록에서 도구를 고르고 각 페이지에서 체크·퀴즈·대신 말하기·세기를 하며, 진행과 여행 기록이 기기에 남습니다. 진입→과정→결과의 닫힌 고리를 여행 내내 몇 번이고 돌릴 수 있습니다.

## 장면

제주를 여행하는 사람이 공항·렌터카·정류장·시장·숙소 같은 현장에서 짐을 든 채 확인과 기록을 끝내는 장면입니다.

## 방향 구성

한국 현지 × 집합 총괄 × 주의. 한국 현지는 공항 도착, 렌터카, 버스 노선, 한라산 등산, 해변 산책, 시장, 카페 주문, 박물관, 감귤 따기, 숙박 체크, 사진 명소, 기념품 목록, 환전 계산, 날씨 옷차림, 분실물 체크, 긴급 전화, 한국어 인사, 음식 주문, 환승 시간이라는 제주 여행의 장면만을 다루고 화면 문장은 모두 한국어입니다. 집합 총괄은 여행 도구 스무 가지를 한 권에 모아 목록이 각 도구의 완료 수와 전체 진행을 보여 줍니다. 주의는 체크리스트로 잊어버림을 막고, 세기로 산책과 환승 확인을 끝까지 지켜보며, 기록 페이지로 여행의 발자취를 돌아봅니다.

## 안경만이 할 수 있는 능력

첫 번째 시점에서 두 손을 비우는 확인의 닫힌 고리입니다. 연결은 정직하게 적습니다. 권한은 없습니다(`app.json`의 `permissions`는 빈 배열). 카메라·GPS·마이크는 부르지 않습니다. 쓰는 것은 호스트의 음성 읽어 주기(`speechSynthesis`, 실패는 `E3005`)와 고개 끄덕임 감지(`onHeadGesture`의 `nod`가 주 확인과 동등), 안경다리 터치패드의 키(Enter / ArrowUp / ArrowDown / Backspace)뿐입니다. 휴대전화 수첩 앱으로 바꾸면 현장에서 한 손과 시선을 빼앗는 점에서 뒤집니다. 독점성은 자세에 있고 알고리즘에 있지 않습니다.

## 페이지

21개 페이지 모두 canvas 그림(480×352, 녹색 계열만)이며 선택 상자나 항목 줄의 틀 얼굴은 없습니다. 도구 페이지는 구석의 작은 섬에서 자기 핀을 켜고 그 땅의 작은 풍경에 상태를 그립니다. 체크 항목은 현무암 돌담 칸으로, 세기는 발자국·감귤·돌담 칸으로, 대신 말하기 문장은 말풍선으로, 퀴즈 선택지는 동전 세 개로 그립니다.

| 페이지 | 화면 |
|---|---|
| pages/index | 섬 전경: 한라산 원추와 분화구, 해안 타원의 돌하르방·등대 핀 스무 개, 고른 핀이 빛나고 분화구에서 빛줄기가 닿는다. 진행은 해안 도로 표시 위치 |
| pages/t01 공항 도착 | 해안 위로 들어오는 비행기와 활주로, 여행 가방. 확인 항목은 현무암 돌담 칸 |
| pages/t02 렌터카 | 렌터카 옆모습과 차 키, 연료 계기. 항목은 돌담 칸 |
| pages/t03 버스 노선 | 버스 옆모습과 정류장 표지, 머리 위 노선 점. 항목은 돌담 칸 |
| pages/t04 한라산 등산 | 한라산 원추와 분화구, 굽이치는 탐방로와 정상 깃발, 배낭. 항목은 돌담 칸 |
| pages/t05 해변 산책 | 파라솔과 해안선, 모래 위 발자국이 센 수만큼 밝아진다 |
| pages/t06 시장 | 차양 아래 가판, 생선과 감귤, 매달린 저울. 항목은 돌담 칸 |
| pages/t07 카페 주문 | 김 오르는 잔과 감귤 주스 잔. 고른 말은 말풍선, 말한 수는 핀 |
| pages/t08 박물관 | 기와지붕과 기둥, 아치 문 안의 돌하르방 전시. 항목은 돌담 칸 |
| pages/t09 감귤 따기 | 감귤 나무와 사다리, 딴 감귤이 밝아지고 바구니가 찬다 |
| pages/t10 숙박 체크 | 달 아래 숙소와 켜진 창, 큰 방 열쇠. 항목은 돌담 칸 |
| pages/t11 사진 명소 | 성산 원추와 일출을 담은 뷰파인더 네 모서리와 카메라. 항목은 돌담 칸 |
| pages/t12 기념품 목록 | 돌하르방이 찍힌 선물 가방, 엽서, 열쇠고리, 감귤 초콜릿. 항목은 돌담 칸 |
| pages/t13 환전 계산 | 지폐와 동전 더미. 선택지는 동전 세 개 |
| pages/t14 날씨 옷차림 | 바람 소용돌이와 야자수, 바람막이, 우산과 비. 선택지는 동전 세 개 |
| pages/t15 분실물 체크 | 돋보기 아래 배낭, 지갑·휴대전화·열쇠. 항목은 돌담 칸 |
| pages/t16 긴급 전화 | 수화기와 신호 물결, 경광등과 십자 표시. 고른 말은 말풍선, 말한 수는 핀 |
| pages/t17 한국어 인사 | 마주 보고 고개 숙이는 두 사람과 사이의 돌하르방. 고른 말은 말풍선, 말한 수는 핀 |
| pages/t18 음식 주문 | 김 오르는 흑돼지 불판과 집게, 곁들임 그릇. 고른 말은 말풍선, 말한 수는 핀 |
| pages/t19 환승 시간 | 시계와 버스·공항 표지 사이의 환승 화살표. 센 수가 크게 나온다 |
| pages/t20 여행 기록 | 섬 전경과 켜진 핀 수, 섬 완성도, 최근 기록은 현무암 도장 줄 |

## 내용 집합

여행 도구 스무 가지. 확인 체크리스트 10개 페이지 46항목, 선택형 퀴즈 2개 페이지 6문항(각 3지선다), 대신 말하기 문구 4개 페이지 16문장, 세기 3개 페이지(목표 해변 5곳·감귤 10개·환승 4번), 여행 기록 1개 페이지(최근 6건과 전체 건수). 전체 진행 분모 93은 체크리스트 46 + 퀴즈 6 + 문구 16 + 세기 19 + 여행 기록 6의 합이며, 여행 기록 페이지는 최근 6건을 보여 주는 것을 목표로 삼아 6으로 셉니다. 기록은 실제 건수대로 셉니다. 각 도구 페이지의 기능과 내용 집합은 서로 다르고 상태 변형을 페이지 수로 세지 않습니다.

## 세션을 넘는 저장

저장 키 `jejuTripHubV1`(고른 도구 `selected`, 체크 상태 `checked`, 도구별 완료 수 `tools`, 완료 기록 배열 `records`, 완료 표시 `completed`, 이미 읽은 문구 `spoken`, 세기 값 `counts`, 퀴즈 상태 `quiz`, `lastError`). 목록은 들어가기 전에 `selected`를 저장하고 돌아오면 그 값을 중심으로 다시 그립니다. 체크리스트와 퀴즈와 세기는 완료될 때 한 번만 기록을 쌓고, 대신 말하기는 말을 읽을 때마다 쌓습니다.

## 권한

없음. 음성 안내와 머리 움직임 감지에 매니페스트 권한이 필요 없고 카메라는 부르지 않습니다.

## 제스처 매핑

| 제스처 (안경다리 터치패드) | 키 이벤트 | 이 Agent에서의 역할 |
|---|---|---|
| 한 번 탭 | Enter | 지금 초점이 있는 그림 라벨 실행(열기/확인하기/결정하기/세기 등) |
| 위로 / 아래로 스와이프 | ArrowUp / ArrowDown | 그려진 라벨 사이에서 초점만 옮긴다. 스와이프로는 실행하지 않는다 |
| 고개 끄덕임 (머리가 안정됐을 때) | `onHeadGesture('nod')` | 주 확인과 동등 |
| 두 번 탭 | Backspace | 이전 페이지로 돌아가기(도구 페이지) |

라벨은 canvas에 그려진 것이며 버튼이 아닙니다. 시뮬레이터 스와이프(keyup만)에서는 초점만 옮겨져 잘못 실행되지 않고, 길게 눌렀다 놓아도 두 번 실행되지 않습니다. 실행은 탭과 끄덕임뿐입니다. 세기 페이지의 빼기는 초점을 맞춰 탭으로 실행합니다.

## 오류 코드

실패하면 안경 화면에 코드만 표시되고, 가장 최근 오류는 지속 데이터의 `lastError`에 기록됩니다(코드, 이 기기의 slug, 버전, 원문 포함). 이 기기에서 나타날 수 있는 코드:

- `E5001` 기록 저장 실패(스토리지 쓰기 중 예외 발생)
- `E5002` 기록 읽기 실패(읽기/파싱 중 예외 발생)
- `E3005` 음성 안내 실패(TTS speak 중 예외 발생)
- `E8001` 페이지 전환 실패(navigateTo/navigateBack 중 예외 발생)

## 판정 설명

집합 총괄의 무거운 허브로서 도구 스무 가지의 내용 집합이 항목 단위로 셀 수 있는 것, 전체 진행 분모 93이 내용 집합의 합과 일치하는 것, 여행 기록의 완료 수를 최근 6건 기준으로 세는 것을 판정의 핵으로 삼습니다. 각 도구 페이지의 동작과 내용 집합은 서로 다르고 상태의 변화를 페이지 수에 세지 않습니다.

## 정직한 경계

- 각 도구의 안내와 문장은 수록된 정형 내용입니다. 실제 교통과 가게와 기관의 안내가 기준입니다.
- 실시간 시간표와 재고 정보는 없습니다. 버스 막차와 반납 시간 같은 항목은 사용자가 직접 확인하는 체크 항목입니다.
- 대신 말하기는 본인이 고른 정형 문장만을 읽습니다. 현장에서 새로 만든 말이 아닙니다.
- 퀴즈의 해설은 수록된 설명이며 현지의 최신 정보를 대신하지 않습니다.
- 섬과 핀은 진행을 그린 것이며 실제 지리 위치나 GPS와 묶이지 않습니다. 핀의 위치는 도구의 배정이며 현지 장소를 가리키지 않습니다.
- 미리보기에서는 음성 읽어 주기와 고개 끄덕임이 실기기처럼 재현되지 않습니다. 실기기 검증은 아직입니다.

## 미리보기 스크린샷

v1.1.0의 그림으로 다시 찍은 이미지입니다(480×352 안경 화면, 2배 출력).

![preview-jeju-trip-hub-index.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-index.png)
![preview-jeju-trip-hub-t01.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t01.png)
![preview-jeju-trip-hub-t02.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t02.png)
![preview-jeju-trip-hub-t03.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t03.png)
![preview-jeju-trip-hub-t04.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t04.png)
![preview-jeju-trip-hub-t05.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t05.png)
![preview-jeju-trip-hub-t06.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t06.png)
![preview-jeju-trip-hub-t07.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t07.png)
![preview-jeju-trip-hub-t08.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t08.png)
![preview-jeju-trip-hub-t09.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t09.png)
![preview-jeju-trip-hub-t10.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t10.png)
![preview-jeju-trip-hub-t11.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t11.png)
![preview-jeju-trip-hub-t12.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t12.png)
![preview-jeju-trip-hub-t13.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t13.png)
![preview-jeju-trip-hub-t14.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t14.png)
![preview-jeju-trip-hub-t15.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t15.png)
![preview-jeju-trip-hub-t16.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t16.png)
![preview-jeju-trip-hub-t17.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t17.png)
![preview-jeju-trip-hub-t18.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t18.png)
![preview-jeju-trip-hub-t19.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t19.png)
![preview-jeju-trip-hub-t20.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t20.png)
![preview-jeju-trip-hub-t01-s2.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t01-s2.png)

## 심사 자료 (Review Submission)

### Feature Description

제주 여행 수첩: 제주를 여행하는 사람을 위한 수첩 한 권. 공항 도착부터 렌터카, 한라산, 감귤 따기, 환승 시간까지 여행 도구 스무 가지를 섬 해안의 돌하르방과 등대 핀으로 그리고, 체크리스트·퀴즈·대신 말하기 문구·세기로 진행과 기록을 기기에 저장합니다. 고개 끄덕임과 스와이프만으로 나아가고, 끝낸 도구의 핀은 켜진 채 남습니다.

### Opening Message

제주 여행을 떠나시나요. 여행 도구 스무 가지를 섬 해안의 핀으로 모았습니다. 도착도 렌터카도 감귤도, 여기서 하나씩 켜 나가 봅시다.

### Preview Media

[preview-jeju-trip-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/jeju-trip-hub/preview-jeju-trip-hub-video.mp4)
![preview-jeju-trip-hub-index.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-index.png)
![preview-jeju-trip-hub-t01.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t01.png)
![preview-jeju-trip-hub-t20.png](../../screenshots/jeju-trip-hub/preview-jeju-trip-hub-t20.png)

### Change Log

#### Build 1.1.0

- Features added: 그림판 섬 화면(21개 페이지 canvas: 한라산과 해안 핀의 목록, 각 도구의 땅 작은 풍경, 섬 완성도의 기록 페이지); 그림 도면 proposal-jeju-trip-hub-drawn.png; 15초 미리보기 동영상 다시 촬영; keyup 짝짓기 장부로 시뮬레이터 스와이프는 초점 이동만, 길게 눌렀다 놓아도 두 번 실행하지 않음
- Improvements: 각 페이지 def에 navigationBarTitleText 병기(aix check 진단 0); 그림 원본을 lib.js에 모음; 버튼이 아닌 canvas 라벨로 조작; README를 해설 서사로 다시 만듦
- Fixes: 없음(동작 방식, 내용 집합, 저장 키, 오류 코드, 권한은 v1.0.0과 동일)

#### Build 1.0.0

- Features added: 첫 버전. 제주 여행 수첩 목록(도구 스무 가지, 완료 수와 전체 진행과 기록 건수 표시), 확인 체크리스트 10개 페이지, 선택형 퀴즈 2개 페이지, 대신 말하기 문구 4개 페이지, 세기 3개 페이지, 여행 기록 페이지, 저장 키 `jejuTripHubV1`로 세션을 넘는 저장.

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 기입 예정 |
| Version / Build | 1.1.0 |
| App Category | 기입 예정 |
| Intent Description | 기입 예정 |
| Agent ID | 기입 예정 |
| 상태 | 실기기 검증 전 |
