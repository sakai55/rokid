# 삼겹살 정밀 굽기

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-samgyeop-fine
```

[samgyeop-fine.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/samgyeop-fine.aix)

가져온 Draft는 저장소 이름인 `sakai55/rokid`로 표시되어 다른 작품과 구분되지 않는다. 가져온 뒤 Studio 안에서 이름을 **Samgyeop Fine**으로 바꾼다(패키징 전에 바꿔야 휴대전화에 그 이름으로 내려간다).

![불판을 내려다본 그림: 여섯 점이 여섯 단계로 익어 가고, 시선 원뿔이 지금 뒤집을 점을 골라낸다](../../screenshots/samgyeop-fine/proposal-grill-hero.png)

> *Precision grilling, timed by looking.* Spatial Joy 2026 출품작 — 다섯 작품을 관통하는 명제는 하나다: **방향 자체가 입력이다.** 이 작품에서 방향은 선택이다(LOOK AT).

## 왜 이 작품인가

고깃집에서 굽는 사람은 여가처럼 보이지만 일처럼 굽는다. 한 손에 집게, 한 손에 가위, 연기 속에서 여섯 점이 여섯 단계로 익어 가고, 익힘은 경험으로만 판단한다. 숙련자는 그 시계를 머릿속에 갖고 있지만, 처음 굽는 사람 — 특히 K-BBQ가 아직 새로운 해외에서는 — 불안만 갖고 있다. 일찍 뒤집으면 속이 날것이고, 망설이면 탄다. 두 사람 모두 같은 것에서 실패한다: 가진 타이머가 전부, 손이 비어 있지 않은 바로 그 순간에 빈 손과 내려다보는 시선을 요구한다는 것.

## 왜 안경인가 — 휴대전화·시계·이어버드와의 차이

- **휴대전화**: 손으로 들고 내려다봐야 한다. 집게를 놓고, 시선은 불판에서 떠나고, 화면에 기름이 묻는다. 여섯 점의 문제에 카운트다운 하나.
- **시계**: 연기 속에서 작은 화면을 읽으려면 손목을 들어야 하고, 누르려면 다른 손이 필요하다. 진동은 할 수 있어도 어느 점이 됐는지는 보여 주지 못한다.
- **이어버드**: 음성에는 공간 기준이 없다. 「지금 뒤집으세요」 — 어느 점을? 소리는 순간을 알릴 수 있어도 불판 위의 자리를 가리키지는 못한다.
- **안경**: 시선이 곧 포인터다. 화면이 눈과 같은 축 위에, 실제 불판 위에 겹쳐 있다. 고개를 돌려 점을 향하면 그 점이 판단 대상이 되고, 끄덕이면 뒤집기가 확정된다. 드는 것도, 내려다보는 것도 없다.

![고개 방향 선택: 왼쪽/오른쪽을 보면 한 칸 이동, 가운데로 돌아오면 다시 무장, 끄덕이면 확정](../../screenshots/samgyeop-fine/proposal-head-zones.png)

솔직히 적는다: 이것은 눈동자 추적이 아니라 고개 방향 가리키기다. 안경에 시선 추적기는 없고, 이 설계는 있는 척하지 않는다. 머리 센서가 안 되면 관자놀이 밀기와 누르기가 같은 판정으로 대신하고, 실패는 숨기지 않고 E7001로 남긴다.

![한 점의 단면이 불판 위에서 살아가는 모습 — 두께와 익힘을 설정 목록이 아니라 단면 그림으로 고른다](../../screenshots/samgyeop-fine/proposal-doneness-cross.png)


## 기능

한국 고깃집에서 두 손에 집게를 든 굽는 사람을 위해, 고기 7종마다 두께와 익힘 정도를 넣은 시간 공식으로 면마다 굽는 시간을 셉니다. 불판에 올린 점마다 따로 세어 뒤집는 순간을 음성으로 알리고, 다 구운 점은 레싱 시간을 거쳐 냅니다. 고기별 지난 설정을 기억해 다음에 같은 고기를 고르면 지난번 두께와 익힘을 먼저 보여 줍니다.

## 장면

한국 고깃집에서 굽는 사람이 집게를 든 두 손을 비울 수 없을 때, 휴대전화를 꺼내지 않고 모든 점의 모든 면을 끝까지 굽는다.

## 방향 구성

한국 현지 × 주의력 × 방향성. 주의력이 점마다 면별 시간을 지키는 일을, 방향성이 고개 방향으로 고기와 점을 고르고 끄덕임으로 뒤집기를 확정하는 일을 맡는다.

## 안경 전용 능력

두 손이 집게로 묶여 있어도 고개를 돌려 도감에서 고기를 고르고 불판의 점을 고르며, 끄덕임으로 뒤집기를 확정하는 것: 휴대전화 화면을 눌러야 하는 타이머로는 두 손이 비지 않아 쓸 수 없다. 접선: 전 페이지 onHeadGesture('nod')가 주 확인과 같고, 도감·설정·불판·뒤집기 페이지의 attachYaw(머리 방향 센서, 존재 여부 확인)가 왼쪽／가운데／오른쪽 세 구역으로 선택을 한 칸씩 옮기며 가운데로 돌아와 다시 무장한다. 불판에서는 시선 원뿔이 뒤집을 점을 가리키고, 끄덕임은 언제나 뒤집기 대기 점부터 뒤집는다. 면이 다 구워지는 순간의 음성 알림은 어느 페이지에 있어도 울린다. 센서가 안 될 때는 버튼과 밀기로 고른다. 판정은 달라지지 않는다. 센서 실패는 E7001을 남긴다.

## 페이지

| 페이지 | 페이지 |
|---|---|
| pages/index | 고기 도감 - 고기 7종을 그린 그림 격자, 고른 고기의 기준 시간 |
| pages/setup | 두께와 익힘 설정 - 단면 그림으로 고르는 두 단계, 시간 공식 표시 |
| pages/grill | 불판 - 위에서 본 둥근 불판 그림, 점마다 호 모양 진행과 남은 초 |
| pages/flip | 뒤집기·레싱 - 큰 무대에 뒤집을 점을, 레싱 도마에 쉬는 점을 그림 |
| pages/record | 기록·지난 설정 - 낸 상 쟁반의 종류별 tally(7종 전부)와 고기별 지난 설정(7종 전부) |

다섯 페이지 모두 480×352 전 화면을 캔버스에 그린 화면이며(v1.1.0), 제목·상태·정보도 상자가 아니라 그림 위에 직접 쓴다. 페이지마다 그림 구성이 다르다. 도감은 시선 원뿔이 고른 고기를 가리키는 그림 격자, 설정은 단면 그림, 불판은 시선 원뿔과 화살표가 뒤집을 점을 가리키는 평면 그림, 뒤집기는 석쇠 무대와 레싱 도마, 기록은 낸 상 쟁반이다. 아래 버튼 줄만 오버레이로 남는다.

## 내용 집합

고기 7종(삼겹살 면당 50초·2면·레싱 60초／우설 25초·2면·30초／안심 70초·2면·120초／스테이크 90초·2면·180초／닭다리 120초·4면·120초／소시지 40초·4면·30초／야채 45초·2면·0초). 시간 공식: 면당 초 = 기준 초 × 두께 계수(얇음 0.7／보통 1.0／두꺼움 1.4) × 익힘 계수(반숙 0.8／완숙 1.0／바삭 1.25), 정수 초로 반올림, 최소 5초. 레싱 초 = 레싱 기준 × 두께 계수. 불판에는 점 6개까지 한꺼번에 올리고 점마다 따로 센다.

## 세션 간 저장

저장 키 `samgyeopFineV1`(고른 고기, 마지막 설정, 고기별 지난 설정과 굽은 횟수, 불판의 점들, 굽기 기록, 낸 점 수, lastError). 점의 단계는 시각만으로 계산하므로, 닫았다가 열어도 지난 단계로 맞춰진다.

## 권한

권한 선언 없음. 음성 읽기는 기기에서 관리하며 선언이 필요 없다. 카메라와 위치 정보는 쓰지 않는다.

## 제스처 대응

| 한 번 누르기 | Enter | 주 확인 |
| 위아래 밀기 | ArrowUp / ArrowDown | 선택 전환 |
| 머리 돌리기 | attachYaw(왼쪽／가운데／오른쪽) | 선택 한 칸 이동, 가운데에서 다시 무장 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 동일 |
| 두 번 누르기 | Backspace | 돌아가기 |

키 처리는 keydown과 keyup을 모두 받되 짝 keyup은 누른 시간과 무관하게 삼킨다. key-probe 실측(2026-12-20, Global Studio Simulator): 모든 관자놀이 제스처 앞에 호스트가 GlobalHook keydown/keyup 쌍을 먼저 보낸다 — 밀기=GlobalHook 쌍+Arrow 쌍, 한 번 누르기=GlobalHook 쌍+Enter 쌍, 두 번 누르기=GlobalHook 쌍+Backspace 쌍. GlobalHook은 확인이 아니라 호스트 접두라 명시적으로 무시하고(장부에도 안 남김), 모르는 코드는 전부 무시한다. v1.1.2까지 GlobalHook을 Enter로 정규화해 밀기 때마다 주 동작이 먼저 실행됐다. 실기기에서 한 번의 입력에 keydown과 keyup이 함께 와도 중복 실행되지 않는다. 시뮬레이터에는 끄덕임·머리 방향 시뮬레이션이 없어 E7001이 표시되는 것이 정상이다.

## 오류 코드

- `E7001` 머리 센서 사용 불가 또는 읽기 실패
- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E2002` 캔버스 만들기 실패

- 시간은 가정용 기준값이며, 온도를 재거나 익힘 정도를 판단하지 않는다. 불 세기와 실제 두께에 따라 달라진다.
- 뒤집기 알림은 시간만으로 울리며, 고기를 알아보는 것이 아니다.
- 센서가 안 될 때는 버튼과 밀기로 고른다. 판정은 달라지지 않는다. 센서 실패는 E7001을 남긴다.

## 미리 보기 이미지

![preview-samgyeop-fine-index.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-index.png)
![preview-samgyeop-fine-index-s2.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-index-s2.png)
![preview-samgyeop-fine-setup.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-setup.png)
![preview-samgyeop-fine-setup-s2.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-setup-s2.png)
![preview-samgyeop-fine-grill.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-grill.png)
![preview-samgyeop-fine-grill-s2.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-grill-s2.png)
![preview-samgyeop-fine-grill-s3.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-grill-s3.png)
![preview-samgyeop-fine-flip.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-flip.png)
![preview-samgyeop-fine-record.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-record.png)

## 심사 자료

### Feature Description

한국 고깃집에서 두 손에 집게를 든 굽는 사람을 위해, 고기 7종마다 두께와 익힘 정도를 넣은 시간 공식으로 면마다 굽는 시간을 셉니다. 불판에 올린 점마다 따로 세어 뒤집는 순간을 음성으로 알리고, 다 구운 점은 레싱 시간을 거쳐 냅니다. 고기별 지난 설정을 기억해 다음에 같은 고기를 고르면 지난번 두께와 익힘을 먼저 보여 줍니다. 시간은 가정용 기준값이며 온도를 재는 것은 아닙니다.

### Opening Message

삼겹살 정밀 굽기에 오신 것을 환영합니다. 도감에서 고기를 고르고 두께와 익힘을 정하면, 점마다 면마다 시간을 세어 뒤집는 순간을 알려 드립니다.

### Icon

[icons/samgyeop-fine.png](https://raw.githubusercontent.com/sakai55/rokid/main/icons/samgyeop-fine.png) (1024×1024, Spatial Joy 진채판, Basic Information 업로드용)

### Preview Media

아래 5건(동영상 1건 + 이미지 4건)을 제출한다. 동영상은 15초 웹 미리 보기 스크립트 주행 기록이다.

[preview-samgyeop-fine-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/samgyeop-fine/preview-samgyeop-fine-video.mp4) (15초, 960×704)
[preview-samgyeop-fine-video-hd.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/samgyeop-fine/preview-samgyeop-fine-video-hd.mp4) (HD판, 1920×1408)
![preview-samgyeop-fine-index.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-index.png)
![preview-samgyeop-fine-setup-s2.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-setup-s2.png)
![preview-samgyeop-fine-grill-s3.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-grill-s3.png)
![preview-samgyeop-fine-flip.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-flip.png)

### Permissions

권한 선언 없음. 카메라·위치 정보·마이크를 쓰지 않는다. 음성 읽기는 기기에서 관리하며 선언이 필요 없고, 머리 방향 센서는 권한 선언 없이 존재 여부만 확인한다(없으면 E7001을 남기고 밀기·누르기로 대신한다). 상태는 기기 로컬 저장소에만 남는다.

### Studio 가져오기 주의

GitHub 가져오기로 만든 Draft는 전부 `sakai55/rokid`라는 같은 이름으로 표시되어 서로 구분되지 않는다. 이 작품을 가져온 뒤에는 Studio 안에서 이름을 **Samgyeop Fine**으로 바꾼 뒤 패키징한다.

### Change Log

- Features：고기 7종 × 두께·익힘 시간 공식, 점 6개까지 면별 병행 타이머, 머리 방향 선택과 끄덕임 확정, 뒤집기·레싱 음성 알림, 고기별 지난 설정 기억, 기록 tally.
- Improvements：v1.1.0 — 다섯 페이지 전 화면 캔버스 그림으로 다시 그림(시선 원뿔이 고른 고기와 뒤집을 점을 가리킴), 어느 페이지에서든 뒤집기·레싱 완료 음성 알림, 뒤집기 페이지 머리 방향 선택 연결, 기록 페이지 7종 전부 표시, 키 keydown/keyup 중복 방지(시뮬레이터 밀기 대응).
- Fixes：v1.1.3 — key-probe Studio 실측으로 정정: 밀기=GlobalHook 쌍+Arrow 쌍인데 GlobalHook을 Enter로 정규화해 밀기가 주 동작을 실행하던 문제(v1.1.2의 button 가설은 반증됨). GlobalHook 명시 무시, 모르는 코드 전부 무시, 실행은 Enter 한 번 누르기와 끄덕임뿐.
- Fixes：v1.1.2 — Simulator에서 밀기(ArrowUp/ArrowDown keyup)가 선택 이동과 함께 포커스된 버튼의 주 동작까지 실행해 설정·불판으로 들어가 버리던 문제. 다섯 페이지의 버튼을 포커스·활성화되지 않는 view로 바꾸고 bindtap을 없앴다. 밀기는 선택 이동만 하고, 실행은 Enter 한 번 누르기와 끄덕임으로만 한다.
- Fixes：v1.1.1 — Enter를 길게 눌렀다 떼면 keyup이 새 확인으로 처리되어 두께 확인 단계를 건너뛰던 문제(2026-12-20 기능 감사 실측 재현). 키 중복 방지를 페이지 공용 장부 방식으로 바꿔, 짝 keyup은 누른 시간과 무관하게 삼키고 길게 누를 때의 반복 keydown은 실행하지 않는다. 시뮬레이터 keyup-only 밀기와 빠른 연속 밀기는 영향 없음.
- Fixes：v1.1.0 — 센서가 없을 때 E7001을 기록하지 않던 문제, 뒤집기 페이지가 머리 방향 선택을 안내만 하고 연결하지 않던 문제.

## 기기 시험 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 (가져온 뒤 Samgyeop Fine으로 변경) |
| Version / Build | 1.1.3 (로컬 패키지, Studio Build 미기입) |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 패키지 완료, 실기기 검증 전 |
