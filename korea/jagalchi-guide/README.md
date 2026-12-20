# 자갈치 안내

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-jagalchi-guide
```

**AIX 바로 내려받기**(최신 v1.1.0): [jagalchi-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/jagalchi-guide.aix)

![그림: 자갈치 활어 수조 여섯 칸 단면, 고른 칸의 물고기가 물 밖으로 뛰어오른다](../../screenshots/jagalchi-guide/proposal-jagalchi-guide-drawn.png)

> *수조가 곧 화면이고, 고른 코너의 물고기가 뛰어오른다.* KR29 · 한국 현지 × 방향성(머리 방향 코너 선택) × 주의력(확인 항목 지킴). v1.1.0 화면은 자갈치시장 활어 수조 그 자체이다. 여섯 코너는 유리 수조 여섯 칸이고, 고개를 돌려 고른 칸에서는 물고기가 물보라와 함께 뛰어오른다. 상세 화면은 저울 접시에 물고기를 올려 네 가지 확인을 도장으로 찍고, 기록 화면은 긴 수조 하나의 수위와 도장이 마친 코너만큼 늘어난다.

## 왜 만들었나 — 양손에 짐이 있을 때 꺼낼 손이 없다

부산 자갈치시장에서 장을 보는 사람의 손은 비어 있지 않다. 한 손에는 회 포장, 다른 손에는 건어물 봉지가 들려 있고, 계산과 포장 확인은 코너마다 되풀이된다. 활어회 코너만 해도 오늘 회, 손님 수, 포장 여부, 계산까지 네 가지 확인이 있고, 여섯 코너면 스물네 가지이다. 하나를 빠뜨리면 포장을 잊거나 계산이 어긋난다.

이 에이전트는 확인을 눈앞으로 옮긴다. 짐을 든 채 고개를 돌린 코너가 선택되고, 끄덕이면 확인 항목이 하나씩 도장으로 찍히며 음성으로 읽어준다. 네 가지를 모두 마쳐야 기록이 남는다. 손을 놓을 필요도, 시선을 코너에서 뗄 필요도 없다.

## 왜 안경인가 — 휴대전화, 시계, 이어폰과의 차이

- **휴대전화**: 목록 앱이 아무리 좋아도 한 손으로 잠금을 풀고 눌러야 한다. 짐을 든 사람에게는 그 손이 없다.
- **시계**: 손목을 들면 다음 항목은 보이지만 코너 선택은 다른 손이 필요하고, 결국 짐을 내려놓게 된다.
- **이어폰**: 확인 항목은 읽어주지만 어느 코너를 골랐는지, 몇 번째까지 마쳤는지는 보이지 않아 빠뜨림을 알아채기 어렵다.
- **안경**: 수조 여섯 칸이 시선 안에 있고 머리 방향 자체가 선택 도구이다. 고개를 돌려 고르고 끄덕여 확인하면 도장이 하나씩 찍힌다. 방향 정보가 방향이 있는 자리에 나타난다.

## 기능

부산 자갈치시장에서 장을 보는 사람이 양손으로 짐을 든 채 머리 방향으로 코너를 고르고 끄덕임으로 확인 항목을 마친다. 코너 선택, 확인 네 가지, 기록까지 한 바퀴를 시장을 도는 동안 되풀이해 쓸 수 있다.

## 장면

부산 자갈치시장에서 장을 보는 사람이 양손으로 짐을 든 채 머리 방향으로 코너를 고르고 확인을 마친다.

## 방향 구성

한국 현지 × 방향성(머리 방향 코너 선택) × 주의력(확인 항목 지킴). 방향성은 머리 방향으로 코너를 고르는 일을, 주의력은 코너마다 네 가지 확인을 빠뜨리지 않는 일을 맡는다.

## 안경 전용 능력

시선과 머리 방향 조정: 짐을 든 손으로는 휴대전화를 꺼낼 수 없을 때, 고개를 돌린 코너가 선택된다. 접선은 pages/index/index.ink의 _startSensor(AbsoluteOrientationSensor, 30Hz)와 _onYaw(yaw가 ±0.35 라디안을 넘으면 코너가 한 칸 바뀌고, 정면을 보면 다시 무장된다)이며, 끄덕임은 primaryTap이다. 센서 읽기가 실패하면 E7001을 그대로 보여준다. 휴대전화 앱으로 같은 흐름을 만들면 한 손과 고개 숙임이 필요하므로, 전용성은 알고리즘이 아니라 자세에 있다.

## 페이지

세 페이지 모두 canvas로 그린다(480×352, 단색 녹색 단계). 페이지마다 구도가 다르고 선택 상자나 항목 줄은 없다.

| 페이지 | 화면 |
|---|---|
| pages/index | 유리 수조 여섯 칸 단면, 칸마다 물고기 그림자와 물방울, 고른 칸의 물고기가 물 밖으로 뛰어오른다 |
| pages/detail | 저울 화면: 접시에 오른 물고기, 눈금판 바늘이 확인 수만큼 돌고, 네 가지 확인 도장이 오른쪽에 찍힌다 |
| pages/record | 긴 수조 하나, 마친 코너만큼 수위가 오르고 도장과 물고기가 늘어난다 |

## 내용 집합

코너 6곳(활어회, 건어물, 젓갈, 조개구이, 포장마차, 기념품) × 확인 항목 4개 = 24개 확인 항목. 코너마다 오늘 상태, 수량이나 자리, 포장 여부, 계산 확인으로 이어진다.

## 세션 간 저장

저장 키 `jagalchiGuideV1`(선택 코너, 마친 코너 기록, lastError).

## 권한

권한 선언 없음. 음성 읽기는 호스트 관리로 선언이 필요 없고, 카메라와 위치는 쓰지 않는다.

## 제스처 대응

| 동작(안경 다리 터치판) | 키 이벤트 | 이 기기에서의 역할 |
|---|---|---|
| 고개 돌리기(선택 화면) | AbsoluteOrientationSensor yaw | 좌우로 돌리면 코너가 한 칸 바뀐다 |
| 한 번 누르기 | Enter | 지금 초점인 이름표 실행(코너 열기, 다음, 다음 확인, 마침 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 이름표 사이에서 초점만 옮긴다, 밀기는 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(선택 화면에서는 코너 열기, 상세 화면에서는 다음 확인) |
| 두 번 누르기 | Backspace | 돌아가기 |

이름표는 버튼이 아니라 canvas에 그려진다. 시뮬레이터 밀기(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 떼어도 두 번 실행되지 않으며, 실행은 누르기와 끄덕임만 인정한다.

## 오류 코드

실패하면 안경에는 맨 코드만 보이고, 최신 오류는 저장소의 `lastError`(맨 코드, 이 기기의 slug, 버전, 원문)에 남는다. 이 기기가 보여줄 수 있는 코드는 다음과 같다.

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패

## 판정 설명

방식은 머리 방향으로 코너를 고르고 확인 항목을 마친 뒤 기록을 남기는 것이며, 내용 집합은 이 기기의 여섯 코너 스물네 가지 확인이다. 다른 시장 안내 기기와 방식은 같은 계열이고 코너와 확인 항목이 다르므로, 지역별 시장 공존 선례에 따라 만들었다.

## 정직한 경계

- 가격과 재고는 현장 간판이 기준이며, 내장 목록은 예시이다.
- 센서가 없을 때는 이름표로 코너를 고를 수 있다. 미리 보기 호스트에는 머리 방향 센서가 없어 고개로 고르기는 미리 보기에서 닿을 수 없고, 다음 이름표로 바꾼다. 센서 읽기가 실패하면 E7001을 그대로 보여준다.
- 확인은 끄덕임으로 하나씩 넘기는 것이며, 물고기 상태를 자동으로 판정하지 않는다. 판정은 여전히 사람이 한다.

## 미리 보기 이미지

v1.1.0 로컬 미리 보기 그림(480×352 안경 화면, 2배 출력 960×704). 코너 선택, 상세 확인, 기록까지 차례로 지난다.

![preview-jagalchi-guide-index.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-index.png)
![preview-jagalchi-guide-detail.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-detail.png)
![preview-jagalchi-guide-detail-s2.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-detail-s2.png)
![preview-jagalchi-guide-record.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-record.png)

## 심사 자료

### Feature Description

부산 자갈치시장에서 장을 보는 사람이 양손으로 짐을 든 채 머리 방향으로 코너를 고르고 끄덕임으로 확인 항목을 마친다. 여섯 코너는 활어 수조 여섯 칸으로 그려지고 고른 칸의 물고기가 뛰어오른다. 코너마다 네 가지 확인을 저울과 도장으로 찍으며 음성으로 읽어주고, 모두 마쳐야 기록이 남는다. 센서가 없을 때는 이름표로 고른다.

### Opening Message

자갈치 안내가 준비됐다. 짐을 든 채 고개를 돌려 코너를 고르고, 끄덕여 확인을 마쳐라.

### Preview Media

[preview-jagalchi-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/jagalchi-guide/preview-jagalchi-guide-video.mp4)
![preview-jagalchi-guide-index.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-index.png)
![preview-jagalchi-guide-detail.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-detail.png)
![preview-jagalchi-guide-record.png](../../screenshots/jagalchi-guide/preview-jagalchi-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그린 활어 수조 화면(세 페이지 canvas: 수조 코너 선택, 저울과 도장 확인, 수위 기록), 방식 그림 proposal-jagalchi-guide-drawn.png, 15초 미리 보기 영상 다시 찍기, keyup 짝 장부로 시뮬레이터 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않는다
- Improvements: 페이지마다 def에 navigationBarTitleText를 넣어 aix check가 깨끗하다. 그리기 도구를 lib.js로 모으고, 버튼 대신 canvas 이름표를 쓰며, README를 해설 이야기로 다시 썼다
- Fixes: 없음(방식, 내용 집합, API 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같다)

#### Build 1.0.0

- Features added: 첫판. 여섯 코너를 머리 방향으로 고르고, 코너마다 네 가지 확인을 끄덕임으로 마치고, 마친 기록을 세션 간에 저장한다

## 기기 시험 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실제 기기 미검증 |
