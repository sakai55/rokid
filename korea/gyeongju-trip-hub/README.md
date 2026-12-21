# 경주 여행 수첩

**Studio 가져오기 주소**（Global AIUI Studio Import Project 입력란에 복사）：

```
https://github.com/sakai55/rokid/tree/agent-gyeongju-trip-hub
```

AIX 다운로드（v1.1.0）：[gyeongju-trip-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/gyeongju-trip-hub.aix)

![그림](../../screenshots/gyeongju-trip-hub/proposal-gyeongju-trip-hub-drawn.png)

첨성대 돌탑이 가운데 서고 고분 언덕이 물결치며, 20개 여행 도구는 탑을 둘러싼 석등과 기와지붕 소경이고 선택한 자리가 빛난다. KR23, v1.1.0 리팩터: 화면은 직접 그리고 선택 상자나 행 목록을 쓰지 않는다. 메커니즘·내용·저장 키·오류 코드는 v1.0.0과 같다.

## 왜 만드는가

이 장면의 모든 단계를 눈앞 한 장의 그림에 담는다. 휴대폰을 꺼내지 않고, 목록을 넘기지 않고, 보고 고르고 확인하고 기록을 남긴다.

## 왜 안경인가

휴대폰은 고개를 숙여야 하고, 시계는 화면이 작아 장면 전체가 들어가지 않으며, 이어폰은 방향과 진행을 보여주지 못한다. 안경은 시선 정면에 장면을 그리고 두 손이 비어 있다.

## 기능

경주역 도착、버스 노선、불국사、석굴암、첨성대、동궁과 월지、황리단길 카페、한옥 숙박、시장 먹거리、박물관、자전거 대여、사진 명소、기념품 목록、환전 계산、날씨 옷차림、분실물 체크、긴급 전화、한국어 인사、음식 주문、여행 기록

## 장면

첨성대 돌탑이 가운데 서고 고분 언덕이 물결치며, 20개 여행 도구는 탑을 둘러싼 석등과 기와지붕 소경이고 선택한 자리가 빛난다

## 방향 구성

첨성대 돌탑이 가운데 서고 고분 언덕이 물결치며, 20개 여행 도구는 탑을 둘러싼 석등과 기와지붕 소경이고 선택한 자리가 빛난다

## 안경 독점 능력

1인칭 양손 자유: 머리 방향과 끄덕임 확인, 스와이프는 초점 이동만, 탭이나 끄덕임으로 실행. 센서 배선은 아래와 같고 실패는맨 코드로 보고하며 침묵하지 않는다.

## 페이지

| page | scene |
|---|---|
| index | 첨성대 돌탑이 가운데 서고 고분 언덕이 물결치며, 20개 여행 도구는 탑을 둘러싼 석등과 기와지붕 소경이고 선택한 자리가 빛난다 |
| t01 | t01 |
| t02 | t02 |
| t03 | t03 |
| t04 | t04 |
| t05 | t05 |
| t06 | t06 |
| t07 | t07 |
| t08 | t08 |
| t09 | t09 |
| t10 | t10 |
| t11 | t11 |
| t12 | t12 |
| t13 | t13 |
| t14 | t14 |
| t15 | t15 |
| t16 | t16 |
| t17 | t17 |
| t18 | t18 |
| t19 | t19 |
| t20 | t20 |

## 내용 집합

경주역 도착、버스 노선、불국사、석굴암、첨성대、동궁과 월지、황리단길 카페、한옥 숙박、시장 먹거리、박물관、자전거 대여、사진 명소、기념품 목록、환전 계산、날씨 옷차림、분실물 체크、긴급 전화、한국어 인사、음식 주문、여행 기록

## 세션 간 저장

`gyeongjuTripHubV1`

## 권한

없음

## 제스처 대응

| gesture | action |
|---|---|
| 스와이프 | 초점 이동만, 실행하지 않음 |
| 탭 | 초점 실행 |
| 더블탭 | 한 단계만 뒤로 |
| 끄덕임 | 주 확인 |

## 오류 코드

E3005、E5001、E5002、E8001

## 판정 설명

판정은 기기 내 기록과 센서 값만 사용한다. 위치·시간·결과를 지어내지 않는다. 미리보기에서 닿을 수 없는 상태(위치·방향·실기기 제스처)는 그대로 표시한다.

## 솔직한 한계

미리보기 이미지는 시뮬레이터 화면이다. 위치·방향 센서와 실기기 제스처는 아직 검증되지 않았다. 단색 녹색, 480×352 설계.

## 미리보기 이미지

![preview-gyeongju-trip-hub-index.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-index.png)
![preview-gyeongju-trip-hub-t01-s2.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t01-s2.png)
![preview-gyeongju-trip-hub-t01.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t01.png)
![preview-gyeongju-trip-hub-t02.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t02.png)
![preview-gyeongju-trip-hub-t03.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t03.png)
![preview-gyeongju-trip-hub-t04.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t04.png)
![preview-gyeongju-trip-hub-t05.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t05.png)
![preview-gyeongju-trip-hub-t06.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t06.png)
![preview-gyeongju-trip-hub-t07.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t07.png)
![preview-gyeongju-trip-hub-t08.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t08.png)
![preview-gyeongju-trip-hub-t09.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t09.png)
![preview-gyeongju-trip-hub-t10.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t10.png)
![preview-gyeongju-trip-hub-t11.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t11.png)
![preview-gyeongju-trip-hub-t12.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t12.png)
![preview-gyeongju-trip-hub-t13.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t13.png)
![preview-gyeongju-trip-hub-t14.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t14.png)
![preview-gyeongju-trip-hub-t15.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t15.png)
![preview-gyeongju-trip-hub-t16.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t16.png)
![preview-gyeongju-trip-hub-t17.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t17.png)
![preview-gyeongju-trip-hub-t18.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t18.png)
![preview-gyeongju-trip-hub-t19.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t19.png)
![preview-gyeongju-trip-hub-t20.png](../../screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-t20.png)

## 심사 제출 자료

Feature Description: 첨성대 돌탑이 가운데 서고 고분 언덕이 물결치며, 20개 여행 도구는 탑을 둘러싼 석등과 기와지붕 소경이고 선택한 자리가 빛난다。이 장면의 모든 단계를 눈앞 한 장의 그림에 담는다. 휴대폰을 꺼내지 않고, 목록을 넘기지 않고, 보고 고르고 확인하고 기록을 남긴다.

Opening Message: 경주 여행 수첩 — 첨성대 돌탑이 가운데 서고 고분 언덕이 물결치며, 20개 여행 도구는 탑을 둘러싼 석등과 기와지붕 소경이고 선택한 자리가 빛난다

Preview Media: [preview-gyeongju-trip-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/gyeongju-trip-hub/preview-gyeongju-trip-hub-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 실기기 테스트 정보

| item | value |
|---|---|
| Studio name | 경주 여행 수첩 |
| 버전 | 1.1.0 |
| App Category | 미기입 |
| Agent ID | KR23 |
| 상태 | 실기기 미검증 |
