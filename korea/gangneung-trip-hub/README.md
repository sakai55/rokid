# 강릉 여행 수첩

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-gangneung-trip-hub
```

**AIX 직접 내려받기**(최신 v1.1.0): [gangneung-trip-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/gangneung-trip-hub.aix)

![메커니즘 그림: 강릉 해안선이 지도이고 스무 도구가 해안과 철길을 따라 늘어선 역이며, 여행자에서 경포해변 역으로 빛줄기가 닿는다](../../screenshots/gangneung-trip-hub/proposal-coast-stations.png)

> *해안선이 지도이고, 도구는 역이다.* KR48 · 한국 현지 × 집합 총괄 × 주의력. v1.1.0에서 첫 화면은 강릉 해안선 그 자체가 되었다. 스무 도구는 해안과 철길을 따라 늘어선 스무 역이고, 고른 역에 빛줄기가 닿는다. 도구 페이지마다 그 장소의 그림으로 열린다 — 경포해변은 파라솔과 소나무, 오죽헌은 검은 대나무, 정동진은 바다 위 일출과 역, 대관령은 굽은 고갯길. 같은 얼굴은 하나도 없다.

## 왜 만들었나 — 강릉은 해안을 따라 늘어선 도시다

강릉 여행은 목록이 아니라 해안선이다. 경포해변에서 안목 커피거리로, 정동진역에서 주문진항으로, 바다가 오른쪽에 붙어 있는 동안 도시는 한 줄로 이어진다. 그런데 여행 앱은 이 줄을 잘게 잘라 목록으로 만든다. 짐을 든 손으로 휴대전화를 꺼내 스크롤하고, 장소를 누르고, 다시 목록으로 돌아오는 일을 스무 번 반복한다.

이 수첩은 줄을 줄로 둔다. 해안과 철길 위에 스무 역이 서 있고, 밀기로 역을 고르고 끄덕여 내린다. 각 역에서는 그 장소의 일을 끝까지 한다 — 사진으로 네 곳을 확인하고, 다섯 단계를 밟고, 퀴즈에 답하고, 눈앞의 양을 세고, 머리를 돌려 방향을 맞추고, 정동진에서는 GPS 방위로 역까지 걸어간다. 끝낸 기록은 도장처럼 남는다.

## 왜 안경인가 — 휴대전화, 손목시계, 이어폰과 무엇이 다른가

- **휴대전화**: 지도도 목록도 정확하지만 짐 든 손을 비우고 고개를 숙여야 한다. 해안을 걷는 동안 화면을 보는 자세가 곧 여행을 놓치는 자세다.
- **손목시계**: 한 번에 한 도구만 보여 줄 뿐, 스무 역이 해안을 따라 어떻게 이어지는지는 보여 주지 못한다.
- **이어폰**: 다음 장소를 읽어 줄 수는 있지만, 사진 확인도 방향 맞추기도 그림이 있어야 성립한다.
- **안경**: 해안선 지도가 시선 위에 떠 있고, 사진은 바라보는 곳을 그대로 찍으며, 방향은 머리를 돌려 맞추고, 단계는 끄덕여 넘긴다. 두 손은 짐을 든 채로 여행이 진행된다.

이 작품의 철학은 단순하다. **집합 총괄은 목록이 아니라 지형이어야 한다.** 스무 도구를 묶는 것은 메뉴가 아니라 강릉의 해안선이며, 각 도구는 그 지형 위의 한 역이다. 배타성도 분명하다. 사진이 없으면 사진 도구는 끝나지 않고, 등록하지 않은 위치는 지어내지 않으며, 세기 도구의 수는 카메라가 아니라 여행자가 직접 센 수다.

## 기능

강릉을 여행하는 사람이 한 권의 수첩으로 20가지 여행 도구를 끝까지 돌린다. 경포해변 사진 확인, 안목해변 커피거리, 오죽헌, 강릉중앙시장, 정동진 방위 안내 등 강릉의 진짜 장소를 머리 움직임과 끄덕임, 사진으로 확인하며 쓰고, 끝낸 기록은 다음에도 남는다.

## 장면

강릉을 여행하는 사람이 한 권의 수첩으로 20가지 여행 도구를 끝까지 돌린다.

## 방향 구성

한국 현지 × 집합 총괄 × 주의력. 한국 현지가 강릉이라는 장소를, 집합 총괄이 20가지 여행 도구를 해안선 위 스무 역으로 묶는 일을, 주의력이 사진 확인과 순서, 퀴즈, 세기로 각 장소를 가려내는 일을 맡는다.

## 안경 전용 능력

안경 전용 능력으로 수첩의 중심 고리를 묶는다. 두 손이 짐으로 바쁠 때는 끄덕임으로 단계를 넘기고, 바라보는 것으로 도구를 고르고, 사진 페이지에서는 눈앞의 장소를 직접 찍어 확인해야 끝낼 수 있으며, 정동진 페이지에서는 GPS 방위와 거리로 역까지 안내한다. 접선: 사진 페이지 t01／t04／t17의 photoTap(ImageCapture.takePhoto, blob.arrayBuffer()와 나눈 btoa로 바꾼다)과 confirmTap(사진이 없으면 끝낼 수 없다), 방향 페이지 t08／t13의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인)＋_onYaw(왼쪽／가운데／오른쪽 세 구역, 가운데로 돌아와 다시 무장), 정동진 페이지 t06의 navigator.geolocation.getCurrentPosition＋8방향 방위 계산(_calc)＋거리 계산, 전 페이지의 onHeadGesture('nod')가 primaryTap과 같은 주 확인으로 진행한다. 사진은 본인 확인에만 쓰고, 위치를 쓸 수 없거나 등록하지 않았을 때는 지어내지 않는다.

## 페이지

21페이지 모두 캔버스 그림이다(480×352, 단색 녹색 계조). 허브는 해안선 지도이고, 도구 페이지는 각 장소의 그림으로 열리며 상태가 그림 위에 얹힌다 — 단계는 발자국, 퀴즈는 돌 위의 선택지, 세기는 점의 줄, 방향은 세 개의 호, 사진은 네 개의 표시등.

| 페이지 | 그림 |
|---|---|
| pages/index | 강릉 해안선 지도: 해안과 철길 위 스무 역, 고른 역에 빛줄기 |
| pages/t01 경포해변 | 파라솔과 소나무, 바다와 해 |
| pages/t02 안목해변 커피거리 | 김 오르는 큰 커피잔과 바다 |
| pages/t03 오죽헌 | 검은 대나무와 한옥 |
| pages/t04 강릉중앙시장 | 줄무늬 차양 세 가게 |
| pages/t05 초당순두부 | 두부 그릇과 김, 젓가락 |
| pages/t06 정동진 | 역과 바다 위 일출, 철길, 방위 빛줄기 |
| pages/t07 선교장 | 큰 한옥과 연못 |
| pages/t08 경포호 | 호수와 경포대, 소나무 |
| pages/t09 강릉역 환승 | 기차 정면과 플랫폼 |
| pages/t10 대관령 | 굽은 고갯길과 양 |
| pages/t11 강릉단오제 | 탈과 깃발 줄 |
| pages/t12 아르떼뮤지엄 강릉 | 파도 벽과 계산식 |
| pages/t13 하슬라아트월드 | 언덕 위 손 조각 |
| pages/t14 주문진항 | 배들과 방파제 등대 |
| pages/t15 강릉 올림픽파크 | 빙상장 지붕과 오륜 |
| pages/t16 커피박물관 | 원두와 그라인더 |
| pages/t17 강릉 사진 명소 | 겹친 사진 액자 세 장 |
| pages/t18 강릉 기념품 목록 | 쇼핑백 네 개 |
| pages/t19 강릉 날씨 옷차림 | 해와 구름, 옷걸이의 옷 |
| pages/t20 강릉 여행 기록 | 해안 지도 위 도장들 |

## 내용 집합

20가지 여행 도구: 사진 확인 3가지(경포해변／강릉중앙시장／강릉 사진 명소, 네 곳씩 표시)＋순서 5가지(안목해변 커피거리／초당순두부／강릉역 환승／커피박물관／강릉 기념품 목록, 5단계씩)＋퀴즈 5가지(오죽헌／선교장／강릉단오제／강릉 올림픽파크／강릉 날씨 옷차림)＋세기 2가지(대관령 10마리／주문진항 12척)＋방향 맞추기 2가지(경포호／하슬라아트월드, 1회에 6차례)＋방위 안내 1가지(정동진)＋계산 1가지(아르떼뮤지엄 강릉 9＋5)＋강릉 여행 기록 1가지. 퀴즈의 답은 진짜 강릉 사실이다(오죽헌은 신사임당과 율곡 이이의 생가／선교장은 99칸 고택／강릉단오제는 유네스코 인류무형문화유산／강릉 올림픽파크는 2018 평창 동계올림픽 빙상 경기장). 강릉단오제는 단오 시기에만 여는 계절 축제라서 정보만 본다고 적었다.

## 세션 간 저장

저장 키 `gangneungTripHubV1`(고른 도구, 도구별 최고, 끝낸 기록, 정동진역 등록 위치, 사진 기록, lastError).

## 권한

`CAMERA`(사진 페이지에서 눈앞의 장소를 찍어 확인한다), `GEOLOCATION`(정동진 페이지에서 지금 위치를 재어 방위와 거리를 낸다). 음성 읽기는 기기에서 관리하며 선언이 필요 없다.

## 제스처 대응

| 제스처(안경다리 터치패드) | 키 사건 | 이 도구에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 초점이 놓인 이름표 실행(열기／다음／진행／촬영 …) |
| 위아래 밀기 | ArrowUp / ArrowDown | 이름표 사이로 초점만 이동 — 밀기로는 실행되지 않는다 |
| 머리 돌리기 | AbsoluteOrientationSensor yaw | 방향 페이지에서 왼쪽／가운데／오른쪽 구역 전환 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(도구 열기, 단계 진행, 촬영) |
| 두 번 누르기 | Backspace | 한 페이지 돌아가기 |

이름표는 버튼이 아니라 캔버스에 그려져 있다. 시뮬레이터의 밀기(keyup만 온다)는 초점만 옮기고 아무것도 실행하지 않으며, 실행은 누르기와 끄덕임만의 일이다.

## 오류 코드

실패하면 안경 화면에 맨 코드가 뜨고, 가장 최근 오류가 저장 데이터의 `lastError`에 남는다(코드, 이 도구의 slug, 버전, 원문). 나올 수 있는 코드:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패
- `E7002` 위치 측정 실패
- `E7003` 위치 권한을 주지 않음
- `E1001` 카메라 열기 실패
- `E1009` 촬영 실패
- `E2013` 사진 부호 바꾸기 실패
- `E8004` 카메라 기능 없음

## 정직한 경계

- 점수와 기록은 실제 끄덕임과 누르기, 사진으로만 정하며, 지어낸 기록은 없다.
- 세기 도구의 수는 눈앞에 보이는 것을 직접 세어 넣은 수이며, 카메라가 세는 것이 아니다.
- 사진은 본인 확인에만 쓰며, 찍지 않았거나 네 곳에 표시가 없으면 끝낼 수 없다.
- 방위와 거리는 추정치이며, 등록하지 않았거나 위치를 쓸 수 없을 때는 지어내지 않는다. 정동진역 위치는 사용자가 도착해 직접 등록한 위치이다.
- 강릉단오제는 계절 축제라서 정보만 본다고 적었으며, 지금 열린다고 말하지 않는다.
- 한 번 돌릴 때 한 구역만 바뀌며, 가운데로 돌아오지 않으면 다시 바꿀 수 없고, 빙글빙글 돌지 않는다.
- 센서가 안 될 때는 이름표로 고른다. 판정은 달라지지 않는다. 센서 실패는 E7001을 남긴다.
- 미리 보기에는 카메라와 위치와 머리 센서가 없어 사진·방위·방향 상태 일부에 닿을 수 없으며, 그 상태를 지어내지 않는다. 기기 시험은 아직 남아 있다.

## 미리 보기 이미지

v1.1.0 현지 미리 보기 그림(480×352 안경 캔버스, 2배 출력 960×704). 허브와 스무 도구 페이지를 차례로 열어 찍었다:

![preview-gangneung-trip-hub-index.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-index.png)
![preview-gangneung-trip-hub-t01.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t01.png)
![preview-gangneung-trip-hub-t01-s2.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t01-s2.png)
![preview-gangneung-trip-hub-t02.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t02.png)
![preview-gangneung-trip-hub-t03.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t03.png)
![preview-gangneung-trip-hub-t04.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t04.png)
![preview-gangneung-trip-hub-t05.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t05.png)
![preview-gangneung-trip-hub-t06.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t06.png)
![preview-gangneung-trip-hub-t07.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t07.png)
![preview-gangneung-trip-hub-t08.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t08.png)
![preview-gangneung-trip-hub-t09.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t09.png)
![preview-gangneung-trip-hub-t10.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t10.png)
![preview-gangneung-trip-hub-t11.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t11.png)
![preview-gangneung-trip-hub-t12.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t12.png)
![preview-gangneung-trip-hub-t13.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t13.png)
![preview-gangneung-trip-hub-t14.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t14.png)
![preview-gangneung-trip-hub-t15.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t15.png)
![preview-gangneung-trip-hub-t16.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t16.png)
![preview-gangneung-trip-hub-t17.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t17.png)
![preview-gangneung-trip-hub-t18.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t18.png)
![preview-gangneung-trip-hub-t19.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t19.png)
![preview-gangneung-trip-hub-t20.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t20.png)

## 심사 자료

### Feature Description

강릉 해안선이 지도인 여행 수첩. 스무 도구가 해안과 철길을 따라 늘어선 역으로 서 있고, 각 역은 그 장소의 그림으로 열린다. 경포해변 사진 확인, 안목 커피거리 다섯 단계, 오죽헌 퀴즈, 대관령 세기, 경포호 방향 맞추기, 정동진 GPS 방위 안내까지, 끄덕임과 머리 움직임과 사진으로 끝까지 돌리며 끝낸 기록은 도장처럼 남는다. 사진이 없으면 끝나지 않고, 등록하지 않은 위치는 지어내지 않는다.

### Opening Message

강릉 여행 수첩에 오신 것을 환영합니다. 해안선 위 스무 역을 밀기로 고르고 끄덕이며 끝까지 돌려 보세요.

### Preview Media

[preview-gangneung-trip-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-video.mp4)
![preview-gangneung-trip-hub-index.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-index.png)
![preview-gangneung-trip-hub-t01.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t01.png)
![preview-gangneung-trip-hub-t06.png](../../screenshots/gangneung-trip-hub/preview-gangneung-trip-hub-t06.png)

### Change Log

#### Build 1.1.0

- Features added: 해안선 지도 허브와 장소별 그림 스무 페이지(캔버스 그림 21페이지), 메커니즘 그림 proposal-coast-stations.png, 15초 미리 보기 영상 다시 찍기, keyup 짝 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않는다
- Improvements: 모든 페이지 def에 navigationBarTitleText(aix check 깨끗함), 그리기 원시 도형을 lib.js로 모음, 이름표를 버튼이 아닌 캔버스 그림으로, README를 이야기 형식으로 다시 씀
- Fixes: 없음(메커니즘, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 첫판 — 강릉 여행 도구 20가지, 사진 확인·순서·퀴즈·세기·방향·방위 안내, 끝낸 기록 세션 간 저장

## 기기 시험 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 아직 기기 시험 안 함 |
