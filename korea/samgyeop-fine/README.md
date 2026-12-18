# 삼겹살 정밀 굽기

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-samgyeop-fine
```

[samgyeop-fine.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/samgyeop-fine.aix)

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

두 손이 집게로 묶여 있어도 고개를 돌려 도감에서 고기를 고르고 불판의 점을 고르며, 끄덕임으로 뒤집기를 확정하는 것: 휴대전화 화면을 눌러야 하는 타이머로는 두 손이 비지 않아 쓸 수 없다. 접선: 전 페이지 onHeadGesture('nod')가 주 확인과 같고, 도감·설정·불판 페이지의 attachYaw(머리 방향 센서, 존재 여부 확인)가 왼쪽／가운데／오른쪽 세 구역으로 선택을 한 칸씩 옮기며 가운데로 돌아와 다시 무장한다. 센서가 안 될 때는 버튼과 밀기로 고른다. 판정은 달라지지 않는다. 센서 실패는 E7001을 남긴다.

## 페이지

| 페이지 | 페이지 |
|---|---|
| pages/index | 고기 도감 - 고기 7종을 그린 그림 격자, 고른 고기의 기준 시간 |
| pages/setup | 두께와 익힘 설정 - 단면 그림으로 고르는 두 단계, 시간 공식 표시 |
| pages/grill | 불판 - 위에서 본 둥근 불판 그림, 점마다 호 모양 진행과 남은 초 |
| pages/flip | 뒤집기·레싱 - 큰 무대에 뒤집을 점을, 레싱 도마에 쉬는 점을 그림 |
| pages/record | 기록·지난 설정 - 낸 상 tally와 고기별 지난 설정 칩 |

다섯 페이지 모두 캔버스에 그린 화면이며, 페이지마다 그림 구성이 다르다. 도감은 격자 그림, 설정은 단면 그림, 불판은 평면 그림, 뒤집기는 무대와 도마, 기록은 상과 칩이다.

## 내용 집합

고기 7종(삼겹살 면당 50초·2면·레싱 60초／우설 25초·2면·30초／안심 70초·2면·120초／스테이크 90초·2면·180초／닭다리 120초·4면·120초／소시지 40초·4면·30초／야채 45초·2면·0초). 시간 공식: 면당 초 = 기준 초 × 두께 계수(얇음 0.7／보통 1.0／두꺼움 1.4) × 익힘 계수(반숙 0.8／완숙 1.0／바삭 1.25), 소수 첫째 자리에서 반올림, 최소 5초. 레싱 초 = 레싱 기준 × 두께 계수. 불판에는 점 6개까지 한꺼번에 올리고 점마다 따로 센다.

## 세션 간 저장

저장 키 `samgyeopFineV1`(고른 고기, 마지막 설정, 고기별 지난 설정과 굽은 횟수, 불판의 점들, 굽기 기록, 낸 점 수, lastError). 점의 단계는 시각만으로 계산하므로, 닫았다가 열어도 지난 단계로 맞춰진다.

## 권한

권한 선언 없음. 음성 읽기는 기기에서 관리하며 선언이 필요 없다. 카메라와 위치 정보는 쓰지 않는다.

## 제스처 대응

| 한 번 누르기 | Enter | 주 확인 |
| 위아래 밀기 | ArrowUp / ArrowDown | 선택 전환 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 동일 |
| 두 번 누르기 | Backspace | 돌아가기 |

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

### Preview Media

[preview-samgyeop-fine-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/samgyeop-fine/preview-samgyeop-fine-video.mp4)
![preview-samgyeop-fine-index.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-index.png)
![preview-samgyeop-fine-grill.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-grill.png)
![preview-samgyeop-fine-flip.png](../../screenshots/samgyeop-fine/preview-samgyeop-fine-flip.png)

### Change Log

- Features：초판 기능은 위와 같다.
- Improvements：없음.
- Fixes：없음.

## 기기 시험 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 미기입 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 미기입 |
