# 경복궁 관람

**Studio 가져오기 주소**(Global AIUI Studio의 Import Project 입력란에 붙여 넣으세요):

```
https://github.com/sakai55/rokid/tree/agent-gyeongbok-palace
```

**AIX 직접 다운로드**(최신 v1.1.0): [gyeongbok-palace.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/gyeongbok-palace.aix)

![메커니즘 그림: 북악산 능선 아래 광화문 이층 지붕이 층층이 겹치고, 여섯 관람 장소가 처마 끝 광점으로 빛나며 선택한 처마가 밝아진다](../../screenshots/gyeongbok-palace/proposal-gyeongbok-palace-drawn.png)

> *처마 끝 광점을 따라 궁궐을 한 바퀴.* KR25 · 한국 현지 × 주의 × 길잡이. 경복궁을 처음 찾는 관람객이 여섯 곳을 차례로 확인하며 관람을 마친다. v1.1.0 화면은 광화문 그 자체다: 북악산 능선 뒤로 이층 기와지붕이 층층이 겹치고, 여섯 장소는 처마 끝 광점이며 선택한 처마가 빛난다. 체크 페이지는 처마를 확대해 다섯 항목을 지붕 기와로 채우고, 기록 페이지는 완료할 때마다 처마 아래 등불이 하나씩 걸린다.

## 왜 만들었나 — 처음 가는 궁궐에서 빠뜨리지 않으려고

경복궁은 넓고, 처음 찾은 사람은 광화문에서 근정전, 경회루까지 차례를 놓치기 쉽다. 안내 책자를 펴고 휴대폰을 꺼내는 동안 시선은 궁궐에서 떨어진다. 이 에이전트는 여섯 장소를 처마 끝 광점으로 눈앞에 두고, 한 곳마다 다섯 항목을 확인해 관람을 마치는 흐름만 남긴다.

## 왜 안경인가 — 휴대폰, 시계, 이어폰과의 차이

- **휴대폰**: 장소를 확인할 때마다 꺼내서 잠금을 풀고 고개를 숙여야 한다.
- **시계**: 화면이 작아 여섯 장소와 다섯 항목을 한눈에 보기 어렵다.
- **이어폰**: 장소 이름을 읽어 줄 수는 있어도 지금 어디를 보고 있는지와 이어지지 않는다.
- **안경**: 처마 광점이 시선 축 위에 있고, 스와이프로 초점을 옮기고 탭이나 고개 끄덕임으로 확인한다. 궁궐을 보면서 확인이 끝나므로 시선이 대상에서 떨어지지 않는다.

## 기능

관람 장소 여섯 곳을 차례로 고르고, 체크 페이지에서 다섯 항목을 하나씩 확인한다. 다섯 개가 모이면 음성으로 알리고 완료 기록이 남으며, 기록 페이지에서 최근 여섯 건과 합계를 본다. 장소 선택, 확인, 기록의 흐름을 반복할 수 있다.

## 장면

경복궁을 처음 찾는 관람객이 여섯 곳을 차례로 확인하며 관람을 마친다.

## 방향 구성

한국 현지 × 주의 × 길잡이. 주의가 여섯 장소와 다섯 확인 항목의 차례를 붙들고, 길잡이가 처음 찾은 관람객의 관람 마무리를 돕는다.

## 안경 전용 능력

눈앞 단계 안내와 고개 끄덕임 확인: 장소와 항목이 시선 안에 그려지고, `onHeadGesture('nod')`가 주 확인과 같게 동작해 손을 쓰지 않고 확인을 마친다. 확인 상태와 완료 기록은 세션을 넘어 저장되며, 음성 안내가 현재 장소와 항목을 읽어 준다. 휴대폰 앱으로 같은 흐름을 만들면 한 손과 고개 숙임이 필요하므로, 전용성은 알고리즘이 아니라 자세에 있다.

## 페이지

세 페이지 모두 캔버스 그림이다(480×352, 단색 녹색 계조). 페이지마다 구도가 다르고 선택 상자나 항목 줄이 없다:

| 페이지 | 화면 |
|---|---|
| pages/index | 북악산 능선과 광화문 이층 지붕, 여섯 장소가 처마 끝 광점, 선택한 처마가 빛나고 아래에 장소 이름 |
| pages/check | 처마 확대 화면, 현판에 현재 장소, 다섯 확인 항목이 지붕 기와로 그려져 확인하면 채워진다 |
| pages/record | 광화문 전경, 완료 기록마다 처마 아래 등불이 하나씩 걸리고 장소 이름이 붙는다 |

## 내용집

장소 여섯 곳: 광화문 보기, 근정전 보기, 경회루 보기, 향원정 보기, 고궁박물관 보기, 민속박물관 보기. 확인 항목 다섯 개: 입장 확인하기, 관람 순서 확인하기, 설명 읽기, 사진 찍기, 소감 적기. 기록은 실제 건수대로 센다.

## 세션을 넘는 지속성

저장 키 `gyeongbokPalaceV1`(선택 장소, 체크 상태, 기록 배열, `lastError`).

## 권한

없음. 음성 안내와 센서는 매니페스트 권한이 필요 없고, 카메라는 호출하지 않는다.

## 제스처 매핑

| 제스처(안경다리 터치패드) | 키 이벤트 | 이 에이전트에서의 역할 |
|---|---|---|
| 한 번 탭 | Enter | 현재 초점 라벨 실행(관람 체크, 다음, 확인하기 등) |
| 위로 / 아래로 스와이프 | ArrowUp / ArrowDown | 그려진 라벨 사이로 초점 이동, 스와이프는 실행하지 않음 |
| 고개 끄덕임 | `onHeadGesture('nod')` | 주 확인(체크 열기, 항목 확인)과 동등 |
| 두 번 탭 | Backspace | 이전 페이지로 돌아가기 |

라벨은 캔버스에 그려지며 버튼이 아니다. 시뮬레이터 스와이프(키업만 전송)는 초점만 옮기고, 길게 눌렀다 떼어도 두 번 실행되지 않으며, 실행은 탭과 고개 끄덕임만 인정한다.

## 오류 코드

실패하면 안경 화면에 코드만 표시되고, 가장 최근 오류는 지속 데이터의 `lastError`에 기록된다(코드, 이 기기의 slug, 버전, 원문 포함). 이 기기에서 나타날 수 있는 코드:

- `E5001` 기록 저장 실패(스토리지 쓰기 중 예외 발생)
- `E5002` 기록 읽기 실패(읽기/파싱 중 예외 발생)
- `E3005` 음성 안내 실패(TTS speak 중 예외 발생)
- `E8001` 페이지 전환 실패(navigateTo/navigateBack 중 예외 발생)

## 판정 설명

여섯 장소와 다섯 확인 항목이 이 기기의 내용집이며, 처마 광점과 기와 채우기는 그 확인 흐름을 그린 것이다. 체크 상태는 장소별로 나뉘지 않고 다섯 항목 전체로 저장되는 원본 로직을 그대로 유지한다(v1.1.0에서 메커니즘을 바꾸지 않음).

## 정직한 경계

- 개관 시간과 입장 여부는 에이전트가 알지 못한다. 현장 안내가 정확하다.
- 완료 기록은 본인 확인으로만 남는다. 관람을 대신하지 않는다.
- 미리보기 호스트에는 고개 끄덕임 입력이 없어 탭으로 대신 확인한다. 실기기 검증은 아직 마치지 않았다.

## 미리보기 스크린샷

v1.1.0 로컬 미리보기 렌더링(480×352 안경 캔버스, 2배 출력 960×704):

![preview-gyeongbok-palace-index.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-index.png)
![preview-gyeongbok-palace-check.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-check.png)
![preview-gyeongbok-palace-check-s2.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-check-s2.png)
![preview-gyeongbok-palace-record.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-record.png)

## 심사 제출 자료

### Feature Description

경복궁을 처음 찾는 사람을 위한 안내다. 북악산 능선 아래 광화문 이층 지붕을 그리고, 여섯 장소(광화문, 근정전, 경회루, 향원정, 고궁박물관, 민속박물관)를 처마 끝 광점으로 보여 준다. 한 곳마다 다섯 항목(입장, 순서, 설명, 사진, 소감)을 지붕 기와 채우듯 확인하면 완료 기록이 등불로 걸린다. 개관 시간과 입장 여부는 알지 못하며 현장 안내가 정확하다.

### Opening Message

경복궁 관람을 확인합시다. 장소와 확인 항목을 하나씩, 빠짐없이 챙깁니다.

### Preview Media

[preview-gyeongbok-palace-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/gyeongbok-palace/preview-gyeongbok-palace-video.mp4)
![preview-gyeongbok-palace-index.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-index.png)
![preview-gyeongbok-palace-check.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-check.png)
![preview-gyeongbok-palace-record.png](../../screenshots/gyeongbok-palace/preview-gyeongbok-palace-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그림판 경복궁 화면(세 페이지 캔버스: 광화문 처마 광점, 처마 확대와 기와 체크, 등불 기록); 메커니즘 그림 proposal-gyeongbok-palace-drawn.png; 15초 미리보기 동영상 재녹화; 키업 페어링 장부, 시뮬레이터 스와이프는 초점만 이동하고 길게 눌러도 두 번 실행되지 않음
- Improvements: 페이지마다 def에 navigationBarTitleText 포함(aix check 깨끗함); 그리기 원시 함수를 lib.js로 모음; 버튼 대신 캔버스 라벨; README를 해설 서사로 다시 씀
- Fixes: 없음(메커니즘, 내용집, API 연결, 저장 키, 오류 코드, 권한이 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 초판; 장소 여섯 곳과 확인 항목 다섯 개, 다섯 개가 모이면 완료 기록을 세션을 넘어 저장

## 기기 테스트 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실기기 미검증 |
