# 전주 여행 수첩

**Studio 가져오기 주소** (Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-jeonju-trip-hub
```

**AIX 직접 내려받기** (최신 v1.1.0): [jeonju-trip-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/jeonju-trip-hub.aix)

![그림: 한옥마을 기와지붕을 위에서 본 모습, 지붕 사이 골목 갈림길 스무 곳, 고른 골목 입구에 등불이 켜져 있다](../../screenshots/jeonju-trip-hub/proposal-roof-lantern.png)

> *지붕이 곧 지도다.* KR46 · 한국 현지 x 여행 수첩 x 주의력 x 방향성. v1.1.0 화면은 한옥마을 기와지붕을 위에서 내려다본 그림이다. 도구 스무 가지는 지붕 사이 골목 갈림길에 서 있고, 고른 골목 입구에만 등불이 켜진다. 도구 페이지마다 자기 그림이 하나씩 있다 -- 경기전은 솟을대문, 비빔밥 주문은 그릇, 풍남문은 성문, 전주화폐 계산은 동전.

## 왜 만들었나 -- 전주는 골목으로 읽는 도시다

전주 한옥마을은 큰길이 아니라 골목으로 읽힌다. 경기전 담을 끼고 돌다 향교로 빠지고, 남부시장에서 장을 보고 전주천으로 내려간다. 여행 수첩이 필요한 순간은 손이 가득할 때다. 시장 짐과 카메라를 들고, 휴대전화를 꺼내 잠금을 풀고 목록을 넘기는 일은 골목 한가운데서 제일 하기 싫은 일이다.

이 수첩은 스무 가지 도구를 지붕 그림 위에 올려 두었다. 머리를 돌려 골목을 고르고, 끄덕이며 단계를 넘긴다. 끝낸 기록과 도구별 최고는 다음 여행에도 남는다.

## 왜 안경인가 -- 휴대전화, 손목시계, 이어폰과 무엇이 다른가

- **휴대전화**: 목록은 정확하지만 손이 필요하다. 짐을 내려놓고 잠금을 푸는 사이 골목의 흐름이 끊긴다.
- **손목시계**: 손목을 들어 한 줄은 볼 수 있어도, 스무 가지 도구를 고르고 단계를 넘기려면 다른 손이 필요하다.
- **이어폰**: 다음 단계를 읽어 줄 수는 있어도, 지금 어느 골목에 서 있는지는 보여 주지 못한다.
- **안경**: 지붕 그림이 시선 위에 있고, 고른 골목 입구의 등불이 켜진다. 머리를 돌려 고르고 끄덕여 넘기니 손은 짐과 카메라에 그대로 있다. 방향 정보가 방향이 있는 자리에 나타나는 것, 그것이 이 기기의 논점이다.

## 기능

전주를 여행하는 사람이 한 권의 수첩으로 스무 가지 여행 도구를 끝까지 돌린다. 머리를 돌려 고르고 끄덕이며 진행하고, 끝낸 기록은 다음에도 남는다.

## 장면

한옥마을 골목과 남부시장, 전주천을 오가는 여행자가 손 가득한 채로 도구를 고르고 단계를 확인한다.

## 방향 구성

한국 현지 x 여행 수첩 x 주의력 x 방향성. 수첩이 스무 가지 도구를 모으고, 방향성이 머리 방향으로 고르는 일을, 주의력이 단계 확인을 맡는다.

## 안경 전용 능력

끄덕임으로 단계를 넘기는 것과 눈앞의 실제 장소를 보고 확인하는 것이다. 손에 시장 짐과 카메라가 가득해도 머리를 돌려 도구를 고르고 끄덕이기만 하면 진행할 수 있다. 접선: 모든 도구 페이지의 onHeadGesture('nod')가 주 확인으로 단계를 넘기고, 한옥마을 산책(t01)은 눈앞의 마을을 직접 보고 끄덕여 확인하는 다섯 단계이며, 방향 페이지 t10, t12, t16은 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인) 더하기 _onYaw로 방향을 고른다. 센서가 안 될 때는 이름표로 방향을 고른다. 휴대전화로 같은 일을 하려면 손과 내려다보는 시선이 필요하니, 전용성은 자세에 있다.

## 페이지

스물한 페이지 모두 캔버스 그림이다(480x352, 단색 초록 단계). 고르는 상자도 줄 목록도 없다.

| 페이지 | 그림 |
|---|---|
| pages/index | 기와지붕을 위에서 본 그림, 골목 갈림길 스무 곳, 고른 입구에 등불 |
| pages/t01 | 한옥마을 산책 -- 기와지붕 그림 |
| pages/t02 | 경기전 -- 솟을대문 그림 |
| pages/t03 | 오목대 -- 언덕 위 정자 그림 |
| pages/t04 | 전주향교 -- 책 펼친 향교 문 그림 |
| pages/t05 | 한지박물관 -- 한지 한 장 그림 |
| pages/t06 | 비빔밥 주문 -- 비빔밥 그릇 그림 |
| pages/t07 | 한옥스테이 체크 -- 한옥 대문 그림 |
| pages/t08 | 남부시장 -- 시장 차양 그림 |
| pages/t09 | 전주천 산책 -- 전주천 물결 그림 |
| pages/t10 | 덕진공원 -- 연꽃 그림 |
| pages/t11 | 국립무형유산원 -- 매듭 그림 |
| pages/t12 | 풍남문 -- 성문 그림 |
| pages/t13 | 전동성당 -- 성당 첨탑 그림 |
| pages/t14 | 막걸리 체험 -- 막걸리 주전자 그림 |
| pages/t15 | 전주 기념품 목록 -- 부채 그림 |
| pages/t16 | 전주 사진 명소 -- 사진기 그림 |
| pages/t17 | 전주화폐 계산 -- 동전 그림 |
| pages/t18 | 전주 날씨 옷차림 -- 해와 구름 그림 |
| pages/t19 | 전주 분실물 체크 -- 우산 그림 |
| pages/t20 | 전주 여행 기록 -- 여행 기록 책 그림 |

## 내용 집합

스무 가지 도구: 한옥마을 산책(직접 보고 확인 다섯 단계) 더하기 경기전, 전주향교, 한옥스테이 체크, 전주천 산책(다섯 단계씩) 더하기 퀴즈 여섯 가지(오목대, 한지박물관, 비빔밥 주문, 국립무형유산원, 전동성당, 전주 날씨 옷차림) 더하기 방향 맞히기 세 가지(덕진공원, 풍남문, 전주 사진 명소, 한 번에 여섯 차례) 더하기 수 세기 세 가지(남부시장, 전주 기념품 목록, 전주 분실물 체크) 더하기 돈 계산 두 가지(막걸리 체험, 전주화폐 계산) 더하기 전주 여행 기록 한 가지.

## 세션 간 저장

저장 키 `jeonjuTripHubV1` (고른 도구, 도구별 최고, 끝낸 기록, lastError).

## 권한

선언한 권한 없음. 음성 읽기는 숙주 관리이며 선언이 필요 없다. 카메라와 위치 정보는 쓰지 않는다.

## 제스처 대응

| 몸짓 (안경 다리 터치판) | 키 사건 | 이 수첩에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 지금 이름표 실행 (열기, 진행, 다음) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 이름표 사이에서 초점만 이동, 밀기는 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인 (단계 넘기기) |
| 두 번 누르기 | Backspace | 한 페이지 돌아가기 |

이름표는 캔버스에 그려져 있고 단추가 아니다. 시뮬레이터 밀기(키를 떼는 사건만 온다)는 초점만 옮기고, 길게 눌렀다 떼어도 두 번 실행되지 않으며, 실행은 누르기와 끄덕임뿐이다.

## 오류 코드

실패하면 안경에는 맨 코드만 보이고, 가장 최근 오류는 저장 자료의 `lastError`에 남는다(코드, 이 수첩의 이름, 판, 원래 글). 이 수첩이 보일 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패

## 정직한 경계

- 점수는 실제 끄덕임과 누르기로만 정하며, 지어낸 점수는 없다.
- 한옥마을 산책의 확인은 눈으로 직접 보고 끄덕이는 것이며, 사진을 찍어 알아보는 것이 아니다.
- 센서가 안 될 때는 이름표로 방향을 고른다. 방향 맞히기 판정은 달라지지 않는다. 미리 보기에는 센서가 없어 E7001을 정직하게 남긴다.
- 등불과 지붕 그림은 고른 도구를 보여 주는 그림이지, 실제 골목 지도가 아니다.

## 미리 보기 이미지

v1.1.0 현지 미리 보기 그림(480x352 안경 화면, 두 배 출력 960x704). 골목 고르기부터 스무 도구 첫 화면까지 차례로 찍었다.

![preview-jeonju-trip-hub-index.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-index.png)
![preview-jeonju-trip-hub-t01.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t01.png)
![preview-jeonju-trip-hub-t02.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t02.png)
![preview-jeonju-trip-hub-t03.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t03.png)
![preview-jeonju-trip-hub-t04.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t04.png)
![preview-jeonju-trip-hub-t05.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t05.png)
![preview-jeonju-trip-hub-t06.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t06.png)
![preview-jeonju-trip-hub-t07.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t07.png)
![preview-jeonju-trip-hub-t08.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t08.png)
![preview-jeonju-trip-hub-t09.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t09.png)
![preview-jeonju-trip-hub-t10.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t10.png)
![preview-jeonju-trip-hub-t11.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t11.png)
![preview-jeonju-trip-hub-t12.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t12.png)
![preview-jeonju-trip-hub-t13.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t13.png)
![preview-jeonju-trip-hub-t14.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t14.png)
![preview-jeonju-trip-hub-t15.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t15.png)
![preview-jeonju-trip-hub-t16.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t16.png)
![preview-jeonju-trip-hub-t17.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t17.png)
![preview-jeonju-trip-hub-t18.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t18.png)
![preview-jeonju-trip-hub-t19.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t19.png)
![preview-jeonju-trip-hub-t20.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t20.png)
![preview-jeonju-trip-hub-t01-s2.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t01-s2.png)

## 심사 자료

### Feature Description

전주 여행 수첩은 한옥마을 기와지붕을 위에서 본 그림 위에 스무 가지 여행 도구를 골목 갈림길로 올려 두었다. 머리를 돌려 골목을 고르면 입구에 등불이 켜지고, 끄덕이며 단계를 넘긴다. 한옥마을 산책, 경기전, 비빔밥 주문, 남부시장, 전주화폐 계산까지 도구마다 자기 그림이 있으며, 끝낸 기록과 도구별 최고는 다음 여행에도 남는다. 밀기는 초점만 옮기고, 실행은 누르기와 끄덕임뿐이다.

### Opening Message

전주 여행 수첩에 오신 것을 환영합니다. 골목을 골라 등불을 켜고, 끄덕이며 끝까지 돌려 보세요.

### Preview Media

[preview-jeonju-trip-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-video.mp4)
![preview-jeonju-trip-hub-index.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-index.png)
![preview-jeonju-trip-hub-t01.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t01.png)
![preview-jeonju-trip-hub-t06.png](../../screenshots/jeonju-trip-hub/preview-jeonju-trip-hub-t06.png)

### Change Log

#### Build 1.1.0

- Features added: 그려진 지붕 화면(스물한 페이지 캔버스, 골목 등불 고르기, 도구마다 그림 하나씩), 그림 proposal-roof-lantern.png, 열다섯 초 미리 보기 영상 다시 찍음, 키 떼기 짝 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않음
- Improvements: 모든 페이지에 navigationBarTitleText(aix check 깨끗함), 그리기 재료는 lib.js로 모음, 이름표는 단추 대신 캔버스에 그림, 설명글은 이야기 흐름으로 다시 씀
- Fixes: 없음 (방식, 내용, 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 첫 판. 스무 가지 전주 여행 도구, 끄덕이며 진행, 도구별 최고와 끝낸 기록이 세션을 넘어 남음

## 기기 시험 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 기기 검증 전 |
