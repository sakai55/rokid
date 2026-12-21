# 서울 생활 수첩

**Studio 가져오기 주소**(Global AIUI Studio의 Import Project 입력란에 붙여 넣으세요):

```
https://github.com/sakai55/rokid/tree/agent-seoul-life-hub
```

**AIX 직접 다운로드**(최신 v1.1.0): [seoul-life-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/seoul-life-hub.aix)

![그림: 한옥 기와지붕이 골목 양쪽에 겹치고, 구불구불한 골목길 위에 가게 간판 스무 개가 놓이며, 고른 간판이 켜진다](../../screenshots/seoul-life-hub/proposal-seoul-life-hub-drawn.png)

> *골목이 곧 화면이고, 켜진 간판이 고른 도구다.* KR19 · 한국 현지 × 집합 총괄 × 주의. v1.1.0 화면은 서울 골목을 위에서 내려다본 그림이다: 한옥 기와지붕이 골목 양쪽에 겹치고, 구불구불한 골목길 위에 생활 도구 20가지가 가게 간판 노드로 놓이며, 고른 간판이 켜지고 이름이 뜬다. 도구 페이지는 그 가게의 작은 풍경이다. 확인 도구는 항목이 가게에 매달린 이름표로 걸려 확인한 표에 도장이 찍히고, 문답은 선택지가 매달린 간판으로 걸리며, 대신 말하기는 고른 문장이 말풍선으로 커지고, 공원 산책은 징검돌을 세어 건넌다. t20 한국어 인사 아래에는 기록만큼 밝아지는 골목 점이 있어 골목 완성도가 보인다.

## 왜 만드는가 — 일주일을 사는 방문객의 하루

서울에서 일주일을 사는 방문객의 하루는 작은 일의 연속이다. 지하철 환승을 확인하고, 시장에서 장을 보고, 약국에서 문장을 대신 말하게 하고, 우산을 챙겼는지 떠올린다. 휴대폰을 꺼내 앱을 오가는 사이, 손에는 장바구니와 교통카드가 들려 있다.

이 수첩은 생활 도구 20가지를 한 권으로 묶는다. 골목에서 간판을 고르듯 도구를 열고, 고개 끄덕임으로 항목을 확인하고, 문장은 음성으로 대신 말하게 하며, 사용 기록은 세션을 넘어 남는다.

## 왜 안경인가 — 휴대폰·시계·이어폰과의 차이

- **휴대폰**: 도구는 많지만, 장바구니를 든 손으로 꺼내 잠금을 풀고 앱을 오가야 한다.
- **시계**: 작은 화면을 다른 손으로 눌러야 하고, 확인 항목 네 개를 한눈에 보기 어렵다.
- **이어폰**: 문장은 읽어줄 수 있어도, 어느 항목까지 확인했는지 눈으로 붙잡을 자리가 없다.
- **안경**: 골목과 간판이 시선 안에 있고, 스와이프로 초점을 옮기고 탭과 끄덕임으로 확인한다. 대신 말하기 문장은 말풍선으로 커져 상대에게 보여줄 수도 있다.

집합 총괄의 핵심은 스무 도구를 한 골목에 놓는 것이다: **어디쯤 왔는지가 골목의 밝기로 보인다.**

## 기능

서울에서 일주일을 사는 방문객이 수첩 한 권으로 일상 도구 20가지를 끝까지 사용합니다. 확인 체크리스트, 선택형 문답, 대신 말하기 문구, 세기가 각자의 집합을 갖추고 사용 기록이 저장됩니다.

## 장면

서울에서 일주일을 사는 방문객이, 손에 짐을 든 채 골목 간판을 고르듯 생활 도구를 열어 확인하고 대신 말하게 합니다.

## 방향 구성

한국 현지 × 집합 총괄 × 주의. 각 방향은 장면 안에서 대체할 수 없는 한 고리를 맡으며, 기능 짜깁기가 아닙니다. (기획 당시에는 지향성도 올렸으나, 완성 후 재검토에서 도구 페이지 20개 모두 방향 메커니즘을 담지 않아 세 방향으로 정정했고, 부풀려 표시하지 않습니다.)

## 안경만의 능력

시선 안의 골목 총괄과 끄덕임 확인: 도구 선택부터 항목 확인, 문장 대신 말하기까지 손을 쓰지 않는 흐름이 핵심이다. 배선: 전 페이지 onHeadGesture('nod')가 주 확인과 같고, 대신 말하기 페이지는 주 확인 즉시 speechSynthesis로 고른 문장을 읽으며, 확인 페이지는 항목마다 marks를 저장 키에 남긴다. 센서와 카메라는 호출하지 않으며, 방향 메커니즘을 담지 않았다는 점은 위 방향 구성에 정직하게 적었다. 휴대폰 앱으로 바꾸면 같은 흐름에 손과 고개 숙임이 필요해진다.

## 페이지

전 21페이지 canvas 그림(480×352, 단색 녹색 계조), 페이지마다 구도가 다르고 선택 상자와 항목 줄이 없습니다:

| 페이지 | 화면 |
|---|---|
| pages/index | 한옥 지붕 사이 구불구불한 골목, 간판 노드 스무 개, 고른 간판이 켜진다 |
| pages/t01 | 지하철 환승: 확인 체크 4항목이 가게에 매달린 이름표로 걸리고, 확인한 표에 도장이 찍힌다 |
| pages/t02 | 버스 번호: 질문 아래 선택지 세 개가 매달린 간판으로 걸린다 |
| pages/t03 | 시장 장보기: 떡·김·계란·두부 확인 이름표 네 장 |
| pages/t04 | 약국: 고른 문장이 말풍선으로 커지고, 나머지는 아래에 줄지어 있다 |
| pages/t05 | 날씨 옷차림: 날씨 질문과 선택지 간판 세 개 |
| pages/t06 | 편의점: 물·김밥·휴지·충전기 확인 이름표 네 장 |
| pages/t07 | 카페 주문: 주문 문장이 말풍선으로 커진다 |
| pages/t08 | 환전 계산: 거스름돈 질문과 선택지 간판 세 개 |
| pages/t09 | 관광지: 경복궁·인사동·남산·한강 확인 이름표 네 장 |
| pages/t10 | 박물관: 표 사기부터 관람 순서까지 확인 이름표 네 장 |
| pages/t11 | 공원 산책: 공원 징검돌 다섯 개를 세어 건너고, 나무가 하나씩 밝아진다 |
| pages/t12 | 한강 피크닉: 돗자리·물·김밥·쓰레기봉투 확인 이름표 네 장 |
| pages/t13 | 도서관: 회원증부터 반납까지 확인 이름표 네 장 |
| pages/t14 | 우체국: 소포 무게부터 영수증까지 확인 이름표 네 장 |
| pages/t15 | 은행 자동화기기: 카드 넣기부터 카드 챙기기까지 확인 이름표 네 장 |
| pages/t16 | 휴대폰 충전: 충전 장소부터 충전 확인까지 확인 이름표 네 장 |
| pages/t17 | 우산: 날씨 확인부터 우산 두기까지 확인 이름표 네 장 |
| pages/t18 | 분실물: 잃어버린 물건 적기부터 찾은 물건 확인까지 이름표 네 장 |
| pages/t19 | 긴급 전화: 긴급 문장이 말풍선으로 커진다 |
| pages/t20 | 한국어 인사: 인사 문장이 말풍선으로 커지고, 아래 골목 점이 기록만큼 밝아진다 |

## 콘텐츠 집합

생활 도구 20개: 확인 체크리스트 12개 페이지(각 4항목), 선택형 문답 3개 페이지(각 3문항 3지선다, 정오 음성 안내와 해설), 대신 말하기 문구 4개 페이지(각 고정 문구 4개), 세기 1개 페이지(산책 목표 5곳). 사용 기록은 실제 건수대로 셉니다.

## 세션을 넘는 저장

저장 키 `seoulLifeHubV1`(선택 항목, 확인 표시, 문답 진행, 완료 기록 배열, `lastError`).

## 권한

없음. 음성 안내와 센서는 매니페스트 권한이 필요 없고, 카메라는 호출하지 않습니다.

## 제스처 매핑

| 제스처 (안경다리 터치패드) | 키 이벤트 | 이 Agent에서의 역할 |
|---|---|---|
| 한 번 탭 | Enter | 현재 초점 라벨 실행(열기/확인하기/결정하기/대신말하기 등) |
| 위로 / 아래로 스와이프 | ArrowUp / ArrowDown | 그려진 라벨 사이 초점 이동, 스와이프로는 실행하지 않음 |
| 고개 끄덕임 | `onHeadGesture('nod')` | 주 확인과 동등(목록에서는 열기, 도구에서는 확인·결정·대신 말하기) |
| 두 번 탭 | Backspace | 이전 페이지로 돌아가기(하위 페이지) |

라벨은 canvas에 그려진 것이며 버튼이 아닙니다. 시뮬레이터 스와이프는 초점 이동만 하고, 길게 눌렀다 떼어도 두 번 실행하지 않습니다. 실행은 탭과 끄덕임뿐입니다.

## 오류 코드

실패하면 안경 화면에 코드만 표시되고, 가장 최근 오류는 저장 데이터의 `lastError`(코드, 이 기기의 slug, 버전, 원문)에 기록됩니다. 이 기기에서 나타날 수 있는 코드:

- `E5001` 기록 저장 실패(스토리지 쓰기 중 예외 발생)
- `E3005` 음성 안내 실패(음성 합성 중 예외 발생)
- `E8001` 페이지 전환 실패(페이지 이동/돌아가기 중 예외 발생)

## 판정 설명

기본 능력과의 구별은 총괄의 자리다. 음성 비서는 문장 하나를 읽어줄 수 있어도, 스무 도구를 한 골목에 놓고 확인 표시와 사용 기록을 세션 너머로 남기는 닫힌 흐름은 이 수첩의 몫이다. 내용은 수록된 정형 안내이며 실시간 가게 정보라고 주장하지 않는다.

## 정직한 경계

- 각 도구의 안내와 문장은 수록된 정형 내용입니다. 실제 가게와 기관의 안내가 기준입니다.
- 대신 말하기는 본인이 고른 정형 문장만을 읽습니다. 현장에서 새로 만든 말이 아닙니다.
- 방향 메커니즘은 담지 않았습니다. 골목 그림은 총괄의 자리 표시이지 실제 길 안내가 아닙니다.
- 미리보기에서는 음성 합성이 실제로 들리는지 확인할 수 없어, 대신 말하기의 소리는 실기기 검증이 필요합니다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 그림(480×352 안경 캔버스, 2배 출력 960×704):

![preview-seoul-life-hub-index.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-index.png)
![preview-seoul-life-hub-t01-s2.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t01-s2.png)
![preview-seoul-life-hub-t01.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t01.png)
![preview-seoul-life-hub-t02.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t02.png)
![preview-seoul-life-hub-t03.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t03.png)
![preview-seoul-life-hub-t04.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t04.png)
![preview-seoul-life-hub-t05.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t05.png)
![preview-seoul-life-hub-t06.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t06.png)
![preview-seoul-life-hub-t07.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t07.png)
![preview-seoul-life-hub-t08.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t08.png)
![preview-seoul-life-hub-t09.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t09.png)
![preview-seoul-life-hub-t10.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t10.png)
![preview-seoul-life-hub-t11.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t11.png)
![preview-seoul-life-hub-t12.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t12.png)
![preview-seoul-life-hub-t13.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t13.png)
![preview-seoul-life-hub-t14.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t14.png)
![preview-seoul-life-hub-t15.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t15.png)
![preview-seoul-life-hub-t16.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t16.png)
![preview-seoul-life-hub-t17.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t17.png)
![preview-seoul-life-hub-t18.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t18.png)
![preview-seoul-life-hub-t19.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t19.png)
![preview-seoul-life-hub-t20.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t20.png)

## 심사 자료 (Review Submission)

### Feature Description

서울에서 일주일을 위한 수첩 한 권: 한옥 지붕 사이 구불구불한 골목 위에 생활 도구 스무 가지가 가게 간판으로 놓이고, 고른 간판이 켜집니다. 확인 체크리스트 열두 가지, 선택형 문답 세 가지, 대신 말하기 문구 네 가지, 공원 산책 세기 하나가 각자의 집합을 갖추고, 확인한 이름표에는 도장이 찍히며, 고른 문장은 말풍선으로 커져 음성으로 대신 말합니다. 사용 기록은 세션을 넘어 저장되고, 실패하면 코드만 표시됩니다.

### Opening Message

서울에서 일주일을 보내시나요. 골목 간판을 고르듯 생활 도구 스무 개를 한 권의 수첩으로 써 보세요.

### Preview Media

[preview-seoul-life-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/seoul-life-hub/preview-seoul-life-hub-video.mp4)
![preview-seoul-life-hub-index.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-index.png)
![preview-seoul-life-hub-t01.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t01.png)
![preview-seoul-life-hub-t01-s2.png](../../screenshots/seoul-life-hub/preview-seoul-life-hub-t01-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 그림판 골목 화면(전 21페이지 canvas: 한옥 지붕과 골목 간판 노드 목록, 매달린 이름표 확인, 간판 문답, 말풍선 대신 말하기, 징검돌 세기); 그림 파일 proposal-seoul-life-hub-drawn.png; 15초 미리보기 영상 다시 녹화; keyup 대응 장부, 시뮬레이터 스와이프는 초점 이동만, 길게 눌러도 두 번 실행 없음, GlobalHook 호스트 접두사는 명시적으로 무시
- Improvements: 각 페이지 def에 navigationBarTitleText(aix check 깨끗함); 그림 원리를 lib.js로 모음; 라벨을 canvas에 그려 버튼을 대신함; README를 해설 서사로 다시 씀
- Fixes: 없음(메커니즘, 콘텐츠 집합, API 배선, 저장 키, 오류 코드, 권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 첫 버전. 서울에서 일주일을 사는 방문객이 수첩 한 권으로 일상 도구 20가지를 끝까지 사용합니다

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 기입 예정 |
| Version / Build | 1.1.0 |
| App Category | 기입 예정 |
| Intent Description | 기입 예정 |
| Agent ID | 기입 예정 |
| 상태 | 실기기 검증 전 |
