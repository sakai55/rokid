# 부산 여행 수첩

**Studio 가져오기 주소**(Global AIUI Studio의 Import Project 입력란에 붙여 넣으세요):

```
https://github.com/sakai55/rokid/tree/agent-busan-trip-hub
```

**AIX 직접 다운로드**(최신 v1.1.0): [busan-trip-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/busan-trip-hub.aix)

![그림: 광안대교 현수교가 바다를 건너고 해안선이 그 아래로 휘며, 여행 도구 스무 개가 케이블과 해안 위의 노드로 빛나고 등대 빛줄기가 고른 노드를 비춘다](../../screenshots/busan-trip-hub/proposal-busan-trip-hub-drawn.png)

> *해안선이 곧 목차다.* KR20 · 한국 현지 × 집합 총괄 × 주의 × 지향성. v1.1.0 화면은 부산 해안 그 자체다. 광안대교 현수교가 바다를 건너고 해안선이 그 아래로 휘며, 여행 도구 스무 개는 다리 케이블과 해안 위의 노드다. 고른 노드는 등대 빛줄기가 비추고, 한 번이라도 쓴 도구의 노드는 계속 빛난다. 도구마다 자기 그림이 있다. 지하철은 열차 정면, 해운대는 파라솔, 자갈치는 활어 수조, 환전은 동전 탑, 집합 장소 안내는 해안 완성도와 방향 빛줄기다.

## 왜 만들었나 — 여행 수첩은 손이 비어 있을 때만 펼쳐진다

부산 여행에서 수첩이 필요한 순간은 책상 앞이 아니다. 지하철에서 갈아탈 역을 확인할 때, 시장에서 가격을 물어볼 때, 일행과 떨어져 집합 장소로 돌아갈 때다. 그때마다 휴대폰을 꺼내 잠금을 풀고 앱을 찾는 일은, 짐을 든 손과 낯선 거리에 쏠린 주의를 모두 요구한다.

이 수첩은 도구 스무 개를 한 권에 묶어 눈앞에 둔다. 체크리스트는 확인한 항목에 불이 들어오고, 문구는 음성으로 대신 말해 주고, 환전은 동전 탑으로 보여 주고, 집합 장소는 등록한 자리에서 방향과 거리로 안내한다. 손은 짐과 난간에 그대로 둔다.

## 왜 안경인가 — 휴대폰·시계·이어버드와의 차이

- **휴대폰**: 지도와 번역 앱은 정확하지만 한 손과 잠금 해제와 고개 숙이기가 필요하다. 시장 골목과 지하철 승강장에서는 그 셋이 모두 비싸다.
- **시계**: 손목을 들어 작은 글자를 읽어야 하고, 고르려면 반대쪽 손이 필요하다.
- **이어버드**: 문장을 대신 말해 줄 수는 있어도, 어느 항목까지 확인했는지와 집합 장소가 어느 방향인지는 보여 주지 못한다.
- **안경**: 해안선과 노드가 시선 한가운데 있고, 스와이프로 초점을 옮기고 탭이나 고개 끄덕임으로 확인한다. 방향 정보는 방향이 있는 자리에 빛줄기로 그려진다.

지향성의 철학도 여기 있다. **방향은 읽는 숫자가 아니라 보는 빛줄기다.** 등록하지 않은 장소는 안내하지 않고, 위치를 못 잡으면 오류 코드를 그대로 보여 준다. 지어낸 위치로 안심시키지 않는다.

## 기능

부산 여행 도구 스무 가지(확인 체크리스트 12개, 단계 목록 2개, 대신 말하기 문구 2개, 환전 계산, 날씨 복장 선택, 긴급 전화 기록, 집합 장소 안내)를 한 권의 수첩으로 쓰고, 각 도구의 사용 기록과 집합 장소 등록 위치가 세션을 넘어 남는다.

## 장면

부산을 여행하는 방문객이 수첩 한 권으로 여행 도구 20가지를 끝까지 사용하고, 등록한 장소에서 일행과 만납니다.

## 방향 구성

한국 현지 × 집합 총괄 × 주의 × 지향성. 한국 현지는 부산의 실제 장소와 생활 장면을, 집합 총괄은 도구 20개를 한 권의 수첩으로 묶는 허브를, 주의는 체크하고 챙기는 머무름을, 지향성은 집합 장소 안내의 방향과 거리 안내를 맡습니다.

## 안경 독점 능력

집합 장소의 방향·거리 안내와 대신 말하기가 핵심이다. 집합 장소를 등록할 때 지금 위치를 저장하고, 길 안내 때 여덟 방위(북·북동·동·남동·남·남서·서·북서)와 거리를 환산해 등대 빛줄기로 그린다. 연결: `app.json`에 `GEOLOCATION` 선언, `pages/t20/index.ink`의 `saveTap`·`guideTap`이 `navigator.geolocation.getCurrentPosition`을 존재 여부 확인 뒤 호출하고, `_calc`가 하버사인 거리(10미터 단위 반올림)와 방위를 구한다. 권한 거부는 `E7003`, 그 밖의 위치 실패는 `E7002`. 등록된 장소가 없으면 `미등록`을 표시하고 위치를 지어내지 않는다. 문구 페이지는 고른 정형 문장을 음성으로 대신 말해, 손이 바쁜 시장과 식당에서 그대로 쓸 수 있다.

## 페이지

스물한 페이지 모두 캔버스에 직접 그린 화면이다(480×352, 단색 녹색). 선택 상자도 항목 줄도 없다.

| 페이지 | 화면 |
|---|---|
| pages/index | 광안대교 현수교와 해안선이 화면을 가로지르고, 여행 도구 스무 개가 다리 케이블과 해안 위의 노드이며, 등대 빛줄기가 고른 노드를 비춘다 |
| pages/t01 | 지하철 열차 정면과 노선 위 여섯 역 노드, 확인한 역에 불이 들어온다 |
| pages/t02 | 버스 측면과 도로 위 다섯 정류장 노드 |
| pages/t03 | 해수욕장 파라솔과 태양, 파도 |
| pages/t04 | 감천문화마을 언덕 위 집들과 계단 길, 고른 집이 밝아진다 |
| pages/t05 | 자갈치시장 활어 수조와 저울 |
| pages/t06 | 음식 그릇과 젓가락, 말풍선 |
| pages/t07 | 외화와 환율의 동전 탑 두 개와 교환 화살표, 금액과 환율에 따라 탑 높이가 바뀐다 |
| pages/t08 | 맑음·비·바람·추움 네 날씨 그림, 고른 복장에 표시가 붙는다 |
| pages/t09 | 숙박 건물 창문과 열쇠 |
| pages/t10 | 카메라 프레임 안의 해안 명소와 등대 |
| pages/t11 | 박물관 삼각 지붕과 다섯 기둥 |
| pages/t12 | 부산타워와 네 단계 계단, 끝낸 단계에 불이 들어온다 |
| pages/t13 | 용두산공원 나무와 산책길, 벤치 |
| pages/t14 | 범어사 기와지붕과 네 등롱, 끝낸 단계의 등롱이 밝아진다 |
| pages/t15 | 영도 해안 도로 곡선과 그 위의 자동차, 등대 |
| pages/t16 | 기념품 진열대 위 선물 상자·엽서·열쇠고리·찻잔 |
| pages/t17 | 분실물 가방과 지갑·휴대폰·여권·열쇠 |
| pages/t18 | 긴급 전화 수화기와 울리는 신호 파동, 고른 번호가 크게 뜬다 |
| pages/t19 | 인사하는 사람과 말풍선 |
| pages/t20 | 해안 전체와 도구 사용 완성도, 등록한 집합 장소 방향으로 등대 빛줄기가 뻗는다 |

## 콘텐츠 집합

여행 도구 20개, 지하철 노선 6항목, 버스 노선 5항목, 해운대 해수욕장 6항목, 감천문화마을 6항목, 자갈치시장 8항목, 음식 주문 문구 6문장, 환전 계산 1개(금액·환율 조절), 날씨 복장 4가지 선택, 숙박 체크 5항목, 사진 명소 6곳, 박물관 5곳, 부산타워 4단계, 용두산공원 5곳, 범어사 4단계, 영도 드라이브 5곳, 기념품 목록 8항목, 분실물 체크 6항목, 긴급 전화 5개 번호, 한국어 인사 6문장, 집합 장소 안내 1개(등록·길 안내). 사용 기록은 실제 건수대로 센다.

## 세션을 넘는 저장

저장 키 `busanTripHubV1`(선택 도구, 체크·단계·기록 상태, 완료 기록 배열, 집합 장소 등록 위치, `lastError`).

## 권한

`GEOLOCATION`만 선언한다. 집합 장소 등록과 길 안내에만 쓰이며, 다른 페이지에서는 위치를 부르지 않는다. 음성 안내는 매니페스트 권한이 필요 없고, 카메라는 호출하지 않는다.

## 제스처 매핑

| 제스처 (안경다리 터치패드) | 키 이벤트 | 이 Agent에서의 역할 |
|---|---|---|
| 한 번 탭 | Enter | 그려진 라벨 중 지금 초점인 것을 실행(열기·확인·다음·음성 등) |
| 위로 / 아래로 스와이프 | ArrowUp / ArrowDown | 라벨 사이에서 초점만 이동, 스와이프는 실행하지 않는다 |
| 고개 끄덕임 | `onHeadGesture('nod')` | 주 확인과 동등 |
| 두 번 탭 | Backspace | 이전 페이지로 돌아가기 |

라벨은 버튼이 아니라 캔버스에 그려진다. 시뮬레이터 스와이프(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 떼어도 두 번 실행되지 않으며, 실행은 탭과 고개 끄덕임만 인정한다.

## 오류 코드

실패하면 안경 화면에 코드만 표시되고, 가장 최근 오류는 지속 데이터의 `lastError`에 기록된다(코드, 이 기기의 slug, 버전, 원문 포함). 이 기기에서 나타날 수 있는 코드:

- `E5001` 기록 저장 실패(스토리지 쓰기 중 예외 발생)
- `E3005` 음성 안내 실패(TTS speak 중 예외 발생)
- `E8001` 페이지 전환 실패(navigateTo/navigateBack 중 예외 발생)
- `E7002` 위치 찾기 실패(위치 오류 코드 2번·3번 및 위치 기능 없음)
- `E7003` 위치 권한 없음(위치 오류 코드 1번, 권한 거부)

## 판정 설명

도구 하나하나가 아니라 부산 여행 한 장면을 통째로 맡는 집합 총괄형이다. 체크리스트·문구·계산·선택·기록·길 안내가 각자의 콘텐츠 집합을 갖고 사용 기록이 해안 노드에 쌓이므로, 단일 기능 도구와는 층위가 다르다.

## 정직한 경계

- 각 도구의 안내와 문장은 수록된 정형 내용이다. 실제 가게와 기관의 안내가 기준이다.
- 대신 말하기는 본인이 고른 정형 문장만을 읽는다. 현장에서 새로 만든 말이 아니다.
- 집합 장소 안내의 방향과 거리는 대략적인 값이다. 지피에스 신호가 약한 곳에서는 정확도가 떨어지며, 등록된 장소가 없으면 위치를 지어내지 않고 `미등록`을 표시한다.
- 빛줄기는 방향 표시이지 지도가 아니다. 실제 길은 거리를 따라 걷는다.
- 미리보기 환경에는 지피에스가 없어 장소 등록은 `E7002`로 정직하게 실패한다. 등록 후 방향 안내 상태는 미리보기에서 닿을 수 없어 만들지 않는다. 실기기 검증 전이다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더링(480×352 안경 캔버스, 2배 출력 960×704):

![preview-busan-trip-hub-index.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-index.png)
![preview-busan-trip-hub-t01.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t01.png)
![preview-busan-trip-hub-t02.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t02.png)
![preview-busan-trip-hub-t03.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t03.png)
![preview-busan-trip-hub-t04.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t04.png)
![preview-busan-trip-hub-t05.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t05.png)
![preview-busan-trip-hub-t06.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t06.png)
![preview-busan-trip-hub-t07.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t07.png)
![preview-busan-trip-hub-t08.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t08.png)
![preview-busan-trip-hub-t09.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t09.png)
![preview-busan-trip-hub-t10.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t10.png)
![preview-busan-trip-hub-t11.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t11.png)
![preview-busan-trip-hub-t12.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t12.png)
![preview-busan-trip-hub-t13.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t13.png)
![preview-busan-trip-hub-t14.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t14.png)
![preview-busan-trip-hub-t15.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t15.png)
![preview-busan-trip-hub-t16.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t16.png)
![preview-busan-trip-hub-t17.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t17.png)
![preview-busan-trip-hub-t18.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t18.png)
![preview-busan-trip-hub-t19.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t19.png)
![preview-busan-trip-hub-t20.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t20.png)
![preview-busan-trip-hub-t01-s2.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t01-s2.png)

## 심사 자료 (Review Submission)

### Feature Description

부산 여행 수첩: 부산 여행을 위한 수첩 한 권. 여행 도구 스무 가지(체크리스트, 단계 목록, 대신 말하기 문구, 환전 계산, 복장 선택, 긴급 전화 기록)가 각자의 집합을 갖추고 사용 기록이 저장되며, 집합 장소는 방향과 거리로 안내합니다. 화면은 광안대교와 해안선으로 그려지고, 고른 도구는 등대 빛줄기가 비춥니다.

### Opening Message

부산 여행을 떠나시나요. 여행 도구 스무 개를 한 권의 수첩으로 써 보고, 등록한 장소에서 일행과 만나세요.

### Preview Media

[preview-busan-trip-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/busan-trip-hub/preview-busan-trip-hub-video.mp4)
![preview-busan-trip-hub-index.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-index.png)
![preview-busan-trip-hub-t03.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t03.png)
![preview-busan-trip-hub-t20.png](../../screenshots/busan-trip-hub/preview-busan-trip-hub-t20.png)

### Change Log

#### Build 1.1.0

- Features added: 그린 해안선 화면(스물한 페이지 캔버스: 광안대교와 해안 노드, 도구별 그림, 집합 장소 방향 빛줄기); 메커니즘 그림 proposal-busan-trip-hub-drawn.png; 15초 미리보기 동영상 재녹화; keyup 짝짓기 장부로 시뮬레이터 스와이프는 초점만 이동하고 길게 눌러도 두 번 실행되지 않음
- Improvements: 페이지마다 def에 navigationBarTitleText(aix check 깨끗함); 그리기 원시 함수를 lib.js로 모음; 버튼 대신 캔버스 라벨; README를 해설 서사로 다시 씀
- Fixes: 없음(메커니즘·콘텐츠 집합·API 연결·저장 키·오류 코드·권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 첫 버전. 부산을 여행하는 방문객이 수첩 한 권으로 여행 도구 20가지를 끝까지 사용하고, 등록한 장소에서 일행과 만납니다

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 기입 예정 |
| Version / Build | 1.1.0 |
| App Category | 기입 예정 |
| Intent Description | 기입 예정 |
| Agent ID | 기입 예정 |
| 상태 | 실기기 검증 전 |
