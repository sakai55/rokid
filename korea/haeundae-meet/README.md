# 해운대 만남

**Studio 가져오기 주소**（Global AIUI Studio Import Project 입력란에 복사）：

```
https://github.com/sakai55/rokid/tree/agent-haeundae-meet
```

AIX 다운로드（v1.1.0）：[haeundae-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/haeundae-meet.aix)

![그림](../../screenshots/haeundae-meet/proposal-haeundae-meet-drawn.png)

해운대 해변 곡선이 화면을 가로지르고 파라솔과 파도가 늘어서며, 여섯 만남 지점은 해안 소경이고 선택 지점에 빛줄기가 닿는다. KR34, v1.1.0 리팩터: 화면은 직접 그리고 선택 상자나 행 목록을 쓰지 않는다. 메커니즘·내용·저장 키·오류 코드는 v1.0.0과 같다.

## 왜 만드는가

이 장면의 모든 단계를 눈앞 한 장의 그림에 담는다. 휴대폰을 꺼내지 않고, 목록을 넘기지 않고, 보고 고르고 확인하고 기록을 남긴다.

## 왜 안경인가

휴대폰은 고개를 숙여야 하고, 시계는 화면이 작아 장면 전체가 들어가지 않으며, 이어폰은 방향과 진행을 보여주지 못한다. 안경은 시선 정면에 장면을 그리고 두 손이 비어 있다.

## 기능

해운대해수욕장 입구、동백섬 입구、달맞이길 입구、마린시티 더베이101 앞、해운대역 3번 출구、해운대구청 앞

## 장면

해운대 해변 곡선이 화면을 가로지르고 파라솔과 파도가 늘어서며, 여섯 만남 지점은 해안 소경이고 선택 지점에 빛줄기가 닿는다

## 방향 구성

해운대 해변 곡선이 화면을 가로지르고 파라솔과 파도가 늘어서며, 여섯 만남 지점은 해안 소경이고 선택 지점에 빛줄기가 닿는다

## 안경 독점 능력

1인칭 양손 자유: 머리 방향과 끄덕임 확인, 스와이프는 초점 이동만, 탭이나 끄덕임으로 실행. 센서 배선은 아래와 같고 실패는맨 코드로 보고하며 침묵하지 않는다.

## 페이지

| page | scene |
|---|---|
| guide | guide |
| index | 해운대 해변 곡선이 화면을 가로지르고 파라솔과 파도가 늘어서며, 여섯 만남 지점은 해안 소경이고 선택 지점에 빛줄기가 닿는다 |
| record | record |

## 내용 집합

해운대해수욕장 입구、동백섬 입구、달맞이길 입구、마린시티 더베이101 앞、해운대역 3번 출구、해운대구청 앞

## 세션 간 저장

`haeundaeMeetV1`

## 권한

GEOLOCATION

## 제스처 대응

| gesture | action |
|---|---|
| 스와이프 | 초점 이동만, 실행하지 않음 |
| 탭 | 초점 실행 |
| 더블탭 | 한 단계만 뒤로 |
| 끄덕임 | 주 확인 |

## 오류 코드

E3005、E5001、E5002、E7002、E7003、E8001

## 판정 설명

판정은 기기 내 기록과 센서 값만 사용한다. 위치·시간·결과를 지어내지 않는다. 미리보기에서 닿을 수 없는 상태(위치·방향·실기기 제스처)는 그대로 표시한다.

## 솔직한 한계

미리보기 이미지는 시뮬레이터 화면이다. 위치·방향 센서와 실기기 제스처는 아직 검증되지 않았다. 단색 녹색, 480×352 설계.

## 미리보기 이미지

![preview-haeundae-meet-guide.png](../../screenshots/haeundae-meet/preview-haeundae-meet-guide.png)
![preview-haeundae-meet-index.png](../../screenshots/haeundae-meet/preview-haeundae-meet-index.png)
![preview-haeundae-meet-record.png](../../screenshots/haeundae-meet/preview-haeundae-meet-record.png)

## 심사 제출 자료

Feature Description: 해운대 해변 곡선이 화면을 가로지르고 파라솔과 파도가 늘어서며, 여섯 만남 지점은 해안 소경이고 선택 지점에 빛줄기가 닿는다。이 장면의 모든 단계를 눈앞 한 장의 그림에 담는다. 휴대폰을 꺼내지 않고, 목록을 넘기지 않고, 보고 고르고 확인하고 기록을 남긴다.

Opening Message: 해운대 만남 — 해운대 해변 곡선이 화면을 가로지르고 파라솔과 파도가 늘어서며, 여섯 만남 지점은 해안 소경이고 선택 지점에 빛줄기가 닿는다

Preview Media: [preview-haeundae-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/haeundae-meet/preview-haeundae-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 실기기 테스트 정보

| item | value |
|---|---|
| Studio name | 해운대 만남 |
| 버전 | 1.1.0 |
| App Category | 미기입 |
| Agent ID | KR34 |
| 상태 | 실기기 미검증 |
