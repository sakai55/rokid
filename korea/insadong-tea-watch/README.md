# 인사동 차 지킴이

**Studio 가져오기 주소**（Global AIUI Studio Import Project 입력란에 복사）：

```
https://github.com/sakai55/rokid/tree/agent-insadong-tea-watch
```

AIX 다운로드（v1.1.0）：[insadong-tea-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/insadong-tea-watch.aix)

![그림](../../screenshots/insadong-tea-watch/proposal-insadong-tea-watch-drawn.png)

인사동 찻집 탁자 위에 찻잔 여섯 개와 주전자, 선택한 잔에서 김이 오르고 지킴이 페이지에서는 큰 잔의 김이 남은 시간이다. KR33, v1.1.0 리팩터: 화면은 직접 그리고 선택 상자나 행 목록을 쓰지 않는다. 메커니즘·내용·저장 키·오류 코드는 v1.0.0과 같다.

## 왜 만드는가

이 장면의 모든 단계를 눈앞 한 장의 그림에 담는다. 휴대폰을 꺼내지 않고, 목록을 넘기지 않고, 보고 고르고 확인하고 기록을 남긴다.

## 왜 안경인가

휴대폰은 고개를 숙여야 하고, 시계는 화면이 작아 장면 전체가 들어가지 않으며, 이어폰은 방향과 진행을 보여주지 못한다. 안경은 시선 정면에 장면을 그리고 두 손이 비어 있다.

## 기능

보리차、녹차、유자차、오미자차、국화차、생강차

## 장면

인사동 찻집 탁자 위에 찻잔 여섯 개와 주전자, 선택한 잔에서 김이 오르고 지킴이 페이지에서는 큰 잔의 김이 남은 시간이다

## 방향 구성

인사동 찻집 탁자 위에 찻잔 여섯 개와 주전자, 선택한 잔에서 김이 오르고 지킴이 페이지에서는 큰 잔의 김이 남은 시간이다

## 안경 독점 능력

1인칭 양손 자유: 머리 방향과 끄덕임 확인, 스와이프는 초점 이동만, 탭이나 끄덕임으로 실행. 센서 배선은 아래와 같고 실패는맨 코드로 보고하며 침묵하지 않는다.

## 페이지

| page | scene |
|---|---|
| index | 인사동 찻집 탁자 위에 찻잔 여섯 개와 주전자, 선택한 잔에서 김이 오르고 지킴이 페이지에서는 큰 잔의 김이 남은 시간이다 |
| record | record |
| watch | watch |

## 내용 집합

보리차、녹차、유자차、오미자차、국화차、생강차

## 세션 간 저장

`insadongTeaWatchV1`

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

E3005、E5001、E5002、E7001、E8001

## 판정 설명

판정은 기기 내 기록과 센서 값만 사용한다. 위치·시간·결과를 지어내지 않는다. 미리보기에서 닿을 수 없는 상태(위치·방향·실기기 제스처)는 그대로 표시한다.

## 솔직한 한계

미리보기 이미지는 시뮬레이터 화면이다. 위치·방향 센서와 실기기 제스처는 아직 검증되지 않았다. 단색 녹색, 480×352 설계.

## 미리보기 이미지

![preview-insadong-tea-watch-index.png](../../screenshots/insadong-tea-watch/preview-insadong-tea-watch-index.png)
![preview-insadong-tea-watch-record.png](../../screenshots/insadong-tea-watch/preview-insadong-tea-watch-record.png)
![preview-insadong-tea-watch-watch-s2.png](../../screenshots/insadong-tea-watch/preview-insadong-tea-watch-watch-s2.png)
![preview-insadong-tea-watch-watch.png](../../screenshots/insadong-tea-watch/preview-insadong-tea-watch-watch.png)

## 심사 제출 자료

Feature Description: 인사동 찻집 탁자 위에 찻잔 여섯 개와 주전자, 선택한 잔에서 김이 오르고 지킴이 페이지에서는 큰 잔의 김이 남은 시간이다。이 장면의 모든 단계를 눈앞 한 장의 그림에 담는다. 휴대폰을 꺼내지 않고, 목록을 넘기지 않고, 보고 고르고 확인하고 기록을 남긴다.

Opening Message: 인사동 차 지킴이 — 인사동 찻집 탁자 위에 찻잔 여섯 개와 주전자, 선택한 잔에서 김이 오르고 지킴이 페이지에서는 큰 잔의 김이 남은 시간이다

Preview Media: [preview-insadong-tea-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/insadong-tea-watch/preview-insadong-tea-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 실기기 테스트 정보

| item | value |
|---|---|
| Studio name | 인사동 차 지킴이 |
| 버전 | 1.1.0 |
| App Category | 미기입 |
| Agent ID | KR33 |
| 상태 | 실기기 미검증 |
