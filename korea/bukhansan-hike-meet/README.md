# 북한산 만남

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-bukhansan-hike-meet
```

**AIX 직접 다운로드**(최신 v1.1.0): [bukhansan-hike-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/bukhansan-hike-meet.aix)

![그림: 인수봉 바위 능선이 화면을 가로지르고 여섯 만남 장소가 능선 위 깃발로 서 있으며 선택한 깃발에서 광선이 뻗는다](../../screenshots/bukhansan-hike-meet/proposal-bukhansan-hike-meet-drawn.png)

> *능선이 곧 화면이고, 깃발이 만남 장소다.* KR44 · 한국 현지 × 방향성(GPS 방위 거리) × 커브컷(두 손에 지팡이를 쥔 등산객). v1.1.0 화면은 북한산 인수봉 능선 그 자체로 그렸다: 여섯 만남 장소는 능선 마루에 꽂힌 깃발, 고른 깃발이 밝아지고 등산객에게서 광선이 뻗는다. 안내 페이지에서 위치를 재면 광선이 실제 8방위로 나가고 거리 고리가 둘린다. 도착 기록은 앞쪽 오솔길에 꽂힌 깃발로 쌓인다.

## 왜 만드는가 — 헤어지는 순간은 두 손이 바쁠 때다

북한산에서 동행과 헤어지는 순간은 평지에 서서 손이 비어 있을 때가 아니다. 백운대 오르는 바위 구간에서 두 손으로 난간을 잡고 있을 때, 인수봉 아래 인파에 밀려 떨어졌을 때다. 그때 휴대전화를 꺼내 잠금을 풀고 지도를 확대하는 일은, 없는 손과 없는 주의력을 요구한다.

이 에이전트는 순서를 뒤집는다. 만남 장소는 헤어진 뒤 지도에서 찾는 것이 아니라, 출발 전에 그 자리에 서서 GPS로 등록해 두는 것이다. 이후 어디로 밀려나든 한 번 위치를 재면 8방위(북/북동/동/남동/남/남서/서/북서)와 거리가 음성으로 나오고, 광선이 눈앞 능선 위에 그려진다. 두 손은 계속 지팡이를 쥔다.

## 왜 안경인가 — 휴대전화, 손목시계, 이어폰과의 차이

- **휴대전화**: 지도가 아무리 정확해도 한 손과 잠금 해제와 고개 숙임이 필요하다. 바위 구간에서는 셋 다 위험하다.
- **손목시계**: 손목을 들면 거리는 보이지만 방향을 가리키지 못하고, 작은 화살표는 다른 손의 조작을 부른다.
- **이어폰**: "북동쪽 약 240 m"라고 읽어 줄 수는 있지만, 읽어 준 방위에는 기준이 없어 북동이 어디인지 다시 스스로 찾아야 한다.
- **안경**: 표시가 시선 축 위에 있고, 방위 광선이 지금 보고 있는 방향 위에 그려진다. 등록과 위치 측정은 안경다리 밀기, 누르기, 끄덕임으로 끝난다. 방향 정보가 방향 그 자체가 있는 자리에 나타난다.

독점성도 솔직하다. 등록하지 않았으면 광선도 없고, GPS를 재지 못하면 맨 오류 코드를 보여줄 뿐 위치를 지어내지 않는다.

## 기능

북한산 등산객이 두 손에 지팡이를 쥔 채 동행과 헤어졌을 때, GPS 8방위와 거리로 등록한 만남 장소까지 돌아가 도착을 기록한다. 장소 고르기, 등록, 위치 측정, 도착 기록의 네 단계가 하루 종일 반복되는 닫힌 흐름이다.

## 장면

북한산에서 등산하는 사람이 동행과 헤어졌을 때, 두 손에 지팡이를 쥔 채 GPS 방위와 거리로 만남 장소까지 돌아간다.

## 방향 구성

한국 현지 × 방향성(GPS 방위 거리) × 커브컷(두 손에 지팡이를 쥔 등산객이 동행과 헤어졌을 때 휴대전화를 꺼내지 않고 돌아간다). 방향성은 방위 거리 안내를 맡고, 커브컷은 손에 들고 있지 않아도 되는 등록과 도착 과정을 맡는다.

## 안경 전용 능력

만남 장소에 고정된 방향(GPS 방위 + 거리로 돌아가기): 등록과 안내는 눈앞에서 끝나고, 두 손에 지팡이를 쥔 채로는 휴대전화를 꺼내 만남 장소까지 걸어갈 수 없다. 접선: app.json에 GEOLOCATION 선언, pages/guide/index.ink의 saveTap이 navigator.geolocation.getCurrentPosition(존재 여부 확인 포함)으로 등록하고, 같은 페이지의 primaryTap이 다시 위치를 재서 _calc(위경도 차이 → 방위각 → 8방향 변환 + haversine 거리, R=6371000, 10 m 단위)로 방위와 거리를 낸다. 등록하지 않았거나 위치를 쓸 수 없을 때는 솔직히 낮춰서 알리고 지어내지 않는다. 휴대전화 앱으로 같은 흐름을 옮기면 한 손과 고개 숙임이 따라온다. 독점성은 알고리즘이 아니라 자세에 있다.

## 페이지

세 페이지 모두 canvas로 그렸다(480×352, 단색 녹색 단계). 페이지마다 구도가 다르고 선택 상자도 항목 줄도 없다:

| 페이지 | 화면 |
|---|---|
| pages/index | 인수봉 돔과 능선 단면: 여섯 만남 장소는 능선 위 깃발, 고른 깃발이 밝아지고 광선이 닿는다 |
| pages/guide | 같은 능선에 거리 고리. 등록 전에는 깃발만, 위치를 재면 광선이 실제 8방위로 나가고 방위와 m가 표시된다 |
| pages/record | 능선 앞 오솔길에 도착할 때마다 깃발이 하나씩 꽂힌다 |

## 내용 집합

만남 장소 6곳: 백운대, 인수봉, 만경대, 대성문, 북한산성, 우이동 — 모두 북한산 실제 장소(백운대는 최고봉 836 m, 대성문은 북한산성 성문, 우이동은 등산로 들머리).

## 세션 간 저장

저장 키 `bukhansanHikeMeetV1`(고른 만남 장소, 등록한 위치, 도착 기록, lastError).

## 권한

GEOLOCATION(만남 장소 등록과 위치 측정). 음성 읽기는 목록 권한이 필요 없고, 카메라는 쓰지 않는다.

## 제스처 대응

| 제스처(안경다리 터치패드) | 키 이벤트 | 이 기기의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 지금 초점 이름표 실행(안내로/다음/장소 등록/위치 측정 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 이름표 사이에서 초점만 이동, 밀기는 절대 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(고르기 페이지에서는 안내로, 안내 페이지에서는 위치 측정) |
| 두 번 누르기 | Backspace | 돌아가기 |

이름표는 canvas 위에 그린 것이지 버튼이 아니다. 시뮬레이터 밀기(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 떼어도 두 번 실행되지 않는다. 실행은 누르기와 끄덕임만 인정한다.

## 오류 코드

실패하면 안경에는 맨 코드만 보이고, 가장 최근 오류는 저장소의 `lastError`(맨 코드, 이 기기의 slug, 버전, 원문)에 남는다. 이 기기가 보여줄 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7002` 위치 정보를 가져올 수 없음
- `E7003` 위치 정보 이용이 거부됨

## 판정 설명

다른 산 만남 기기와 메커니즘(GPS로 돌아가기)은 같고 장소가 다르다. 여섯 만남 장소는 모두 북한산 실제 지명이며, 다른 만남 기기의 장소 이름과 겹치지 않는다.

## 솔직한 경계

- 등록하지 않았을 때는 안내 페이지에 등록하지 않았다고 밝히고 방위 안내를 지어내지 않는다.
- 위치를 거부당하면 E7003, 그 밖의 위치 실패는 E7002를 남긴다. 거리는 추정치이며 10 m 단위로 끊는다.
- 등록한 만남 장소는 이용자 본인의 위치이지, 찾아낸 장소가 아니다.
- 광선은 방위 표시일 뿐 지도가 아니다. 실제 길은 등산로를 따라 걷는다.
- 미리 보기는 실시간 GPS를 보여줄 수 없다: 등록은 솔직히 실패해 E7002를 남기고, 등록됨·측정됨 상태는 미리 보기에서 닿을 수 없어 억지로 만들지 않는다. 심사 영상은 미리 보기가 보여줄 수 있는 흐름만 보여주며 위치를 지어내지 않는다. 실기기 검증은 아직이다.

## 미리 보기 이미지

v1.1.0 로컬 미리 보기 렌더(480×352 안경 화면, 2배 출력 960×704):

![preview-bukhansan-hike-meet-index.png](../../screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-index.png)
![preview-bukhansan-hike-meet-guide.png](../../screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-guide.png)
![preview-bukhansan-hike-meet-record.png](../../screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-record.png)

## 심사 자료

### Feature Description

북한산 등산객이 두 손에 지팡이를 쥔 채 동행과 헤어졌을 때 GPS 8방위와 거리로 등록한 만남 장소까지 돌아갑니다. 여섯 실제 장소(백운대, 인수봉, 만경대, 대성문, 북한산성, 우이동)는 인수봉 능선 위 깃발로 그려지고, 밀어 초점을 옮기고 눌러나 끄덕여 확인합니다. 만남 장소에 서서 등록하고, 헤어진 뒤 위치를 재면 광선이 방위대로 눈앞에 그려지고 거리가 음성으로 나옵니다. 도착은 세션을 넘어 기록됩니다. 등록하지 않으면 안내하지 않고, GPS를 재지 못하면 맨 오류 코드를 보여줄 뿐 위치를 지어내지 않습니다.

### Opening Message

북한산 만남에 오신 것을 환영합니다. 만남 장소를 골라 등록하고, 방위와 거리로 돌아오세요.

### Preview Media

[preview-bukhansan-hike-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-video.mp4)
![preview-bukhansan-hike-meet-index.png](../../screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-index.png)
![preview-bukhansan-hike-meet-guide.png](../../screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-guide.png)
![preview-bukhansan-hike-meet-record.png](../../screenshots/bukhansan-hike-meet/preview-bukhansan-hike-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그려진 인수봉 능선 화면(세 페이지 canvas: 능선 깃발 고르기, 방위 광선과 거리 고리 안내, 오솔길 깃발 도착 기록); 메커니즘 그림 proposal-bukhansan-hike-meet-drawn.png; 15초 미리 보기 영상 다시 녹화; keyup 짝 맞춤 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않음
- Improvements: 페이지마다 def에 navigationBarTitleText(aix check 깨끗함); 그리기 원시 요소를 lib.js로 모음; 버튼 대신 canvas 이름표; README를 해설 서사로 다시 씀
- Fixes: 없음(메커니즘, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 초판; 여섯 북한산 만남 장소, GPS 등록, 8방위와 거리 안내, 도착 기록 세션 간 저장

## 기기 시험 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실기기 미검증 |
