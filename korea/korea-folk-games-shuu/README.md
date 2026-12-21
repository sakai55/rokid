# 한국민속놀이집

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-korea-folk-games-shuu
```

**AIX 직접 다운로드**(최신 v1.1.0): [korea-folk-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/korea-folk-games-shuu.aix)

![그림: 기와지붕 아래 넓은 흙마당에 스무 가지 민속놀이 도구가 흩어져 있고 고른 팽이가 빛기둥 속에서 크게 떠오른 모습](../../screenshots/korea-folk-games-shuu/proposal-korea-folk-games-shuu-drawn.png)

> *마당이 곧 화면이다.* KR43 · 한국 현지 × 게임 × 방향성 × 주의력. v1.1.0 화면은 명절 마당 그 자체로 그렸다: 스무 가지 놀이가 윷·제기·팽이·연 같은 도구 그림으로 흙마당에 흩어져 있고, 고른 도구가 빛기둥 속에서 크게 떠오른다. 놀이 페이지에서는 그 도구가 크게 보이고 진행이 그릇에 담긴 공기, 발자국, 방향 깃발로 그려지며, 기록 페이지에서는 최고 기록이 있는 놀이부터 마당이 하나씩 밝아진다.

## 왜 만들었나 — 명절 기다리는 시간은 손이 바쁘다

명절에 온 가족이 모이면 기다리는 시간이 길다. 음식 나르고, 상 차리고, 아이들 챙기느라 손은 늘 바쁘고, 휴대폰을 꺼내 게임을 여는 순간 다 같이 노는 분위기는 깨진다. 민속놀이는 원래 마당에서 몸으로 노는 것이었다.

그래서 이 놀이집은 마당을 눈앞에 펼친다. 놀이를 고르면 그 놀이의 도구가 마당에서 떠오르고, 끄덕임으로 세고, 고개를 돌려 방향을 맞히고, 순서를 밟아 나간다. 점수는 놀이마다 정해져 다음 명절에도 남는다. 손은 그대로 상을 차려도 된다.

## 왜 안경인가 — 휴대폰·시계·이어폰과의 차이

- **휴대폰**: 화면을 눌러야 놀 수 있다. 손이 바쁜 명절에는 그 한 손이 아쉽고, 각자 화면을 보면 같이 노는 맛이 사라진다.
- **시계**: 손목을 들어야 하고, 스무 가지 놀이를 펼칠 자리가 없다.
- **이어폰**: 숫자를 읽어 줄 수는 있지만, 고른 놀이가 마당 어디에서 떠오르는지는 보여 주지 못한다.
- **안경**: 마당이 시선 안에 펼쳐지고, 끄덕임이 곧 확인이며, 방향 놀이에서는 고개를 돌리는 것 자체가 입력이다. 놀이의 몸짓과 입력의 몸짓이 같다.

## 기능

명절 기다리는 시간, 온 가족이 안경 한 대로 한국 민속놀이 20가지로 놀고, 놀이마다 점수를 정해 다음에도 남깁니다. 고르기, 놀기, 점수 정하기, 기록 남기기가 한 바퀴로 이어집니다.

## 장면

명절 기다리는 시간, 온 가족이 안경 한 대로 한국 민속놀이로 놀고 점수를 정합니다.

## 방향 구성

한국 현지 × 게임 × 방향성 × 주의력. 방향성은 고개 방향으로 맞히는 놀이 네 가지가 맡고, 주의력은 세기와 순서와 퀴즈가 맡습니다.

## 안경 전용 능력

머리 방향 맞추기와 끄덕임이 주 확인입니다: 양손이 바빠도 고개를 돌려 방향을 고르고 끄덕임만으로 놀 수 있습니다. 접선: 모든 놀이 페이지의 onHeadGesture('nod')가 주 확인과 같고, 방향 놀이 페이지 t05／t08／t13／t18의 _startSensor(AbsoluteOrientationSensor, 존재 여부 확인) + _onYaw. 센서를 쓸 수 없을 때는 그려진 이름표로 방향을 고를 수 있고, 센서 읽기 실패는 E7001을 남깁니다. 화면의 이름표는 버튼이 아니라 그림이라, 밀기는 초점만 옮기고 실행은 누르기와 끄덕임만 합니다.

## 페이지

21쪽 모두 그림으로 그렸습니다(480×352, 단색 녹색). 쪽마다 구도가 다르고 선택 상자나 줄 목록은 없습니다:

| 페이지 | 화면 |
|---|---|
| pages/index | 기와지붕 아래 흙마당에 스무 가지 도구가 흩어져 있고 고른 도구가 빛기둥 속에서 떠오른다 |
| pages/t01 | 공기 돌 다섯 개가 크게 보이고 센 개수가 그릇에 하나씩 담긴다 |
| pages/t02 | 구슬이 크게 보이고 센 개수가 그릇에 담긴다 |
| pages/t03 | 연이 크게 뜨고 다섯 단계가 발자국으로 마당을 오른다 |
| pages/t04 | 물음표 말풍선과 보기 세 가지 그림, 고른 보기가 떠오른다 |
| pages/t05 | 팽이가 크게 돌고 왼쪽·가운데·오른쪽 깃발 중 지금 방향이 밝다 |
| pages/t06 | 연이 크게 뜨고 센 개수가 그릇에 담긴다 |
| pages/t07 | 둥글게 손잡은 강강술래 원과 다섯 단계 발자국 |
| pages/t08 | 눈가린 술래와 방향 깃발 세 개 |
| pages/t09 | 널판과 뛰는 사람, 다섯 단계 발자국 |
| pages/t10 | 연 그림과 보기 세 가지 |
| pages/t11 | 공기 돌과 보기 세 가지 |
| pages/t12 | 팽이와 보기 세 가지 |
| pages/t13 | 그네와 방향 깃발 세 개 |
| pages/t14 | 공기 돌과 계산 보기 세 가지 |
| pages/t15 | 모래판 씨름과 다섯 단계 발자국 |
| pages/t16 | 구슬과 계산 보기 세 가지 |
| pages/t17 | 비석 돌줄과 센 개수가 담기는 그릇 |
| pages/t18 | 연과 방향 깃발 세 개 |
| pages/t19 | 연과 계산 보기 세 가지 |
| pages/t20 | 마당 전체가 다시 펼쳐지고 최고 기록이 있는 놀이부터 밝아지며 세기 진행이 함께 보인다 |

## 내용 집합

20가지: 놀이 19가지(세기 4, 퀴즈 4, 방향 4, 순서 4, 계산 3) + 기록 1가지. 세기 목표 10／12／8／15, 방향은 한 판 6번, 순서는 한 판 5단계.

## 세션 간 저장

저장 키 `koreaFolkGamesV1`(고른 놀이, 놀이마다 최고 기록, 마친 기록, lastError).

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처 대응

| 제스처(안경다리 터치판) | 키 사건 | 이 놀이집에서의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 지금 초점의 이름표 실행(열기·확인하기·다음 등) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 이름표 사이에서 초점만 옮기기, 밀기는 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 동일 |
| 두 번 누르기 | Backspace | 돌아가기 |

이름표는 그림 위에 그려져 있어 시뮬레이터 밀기(놓을 때만 오는 사건)로는 초점만 옮겨지고, 길게 눌렀다 놓아도 두 번 실행되지 않습니다.

## 오류 코드

실패하면 화면에는 맨 코드만 보이고, 마지막 오류는 저장소의 `lastError`(맨 코드, 이 놀이집 이름, 버전, 원문)에 남습니다:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서 사용 불가 또는 읽기 실패

## 판정 설명

놀이 19가지와 기록 1가지는 한 마당에 모인 한 벌이며, 세기·퀴즈·방향·순서·계산 다섯 갈래가 각자 다른 몸짓(끄덕임 세기, 보기 고르기, 고개 방향, 단계 밟기)으로 갈립니다. 점수는 진짜 끄덕임과 누르기로만 정하며, 만든 점수는 없습니다.

## 솔직한 경계

- 센서를 쓸 수 없을 때는 이름표로 방향을 고를 수 있고, 방향 놀이의 노는 법은 그대로입니다.
- 미리 보기 환경에는 머리 센서가 없어 방향 놀이의 고개 입력은 닿지 않습니다. 이름표로 방향을 바꾸는 길은 미리 보기에서도 됩니다.
- 기록 페이지는 세기 놀이의 셈법 그대로이며, 마당 완성도는 저장된 최고 기록으로 그립니다.
- 실기기 검증은 아직입니다.

## 미리 보기 이미지

![preview-korea-folk-games-shuu-index.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-index.png)
![preview-korea-folk-games-shuu-t01.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t01.png)
![preview-korea-folk-games-shuu-t02.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t02.png)
![preview-korea-folk-games-shuu-t03.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t03.png)
![preview-korea-folk-games-shuu-t04.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t04.png)
![preview-korea-folk-games-shuu-t05.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t05.png)
![preview-korea-folk-games-shuu-t06.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t06.png)
![preview-korea-folk-games-shuu-t07.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t07.png)
![preview-korea-folk-games-shuu-t08.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t08.png)
![preview-korea-folk-games-shuu-t09.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t09.png)
![preview-korea-folk-games-shuu-t10.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t10.png)
![preview-korea-folk-games-shuu-t11.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t11.png)
![preview-korea-folk-games-shuu-t12.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t12.png)
![preview-korea-folk-games-shuu-t13.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t13.png)
![preview-korea-folk-games-shuu-t14.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t14.png)
![preview-korea-folk-games-shuu-t15.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t15.png)
![preview-korea-folk-games-shuu-t16.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t16.png)
![preview-korea-folk-games-shuu-t17.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t17.png)
![preview-korea-folk-games-shuu-t18.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t18.png)
![preview-korea-folk-games-shuu-t19.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t19.png)
![preview-korea-folk-games-shuu-t20.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t20.png)
![preview-korea-folk-games-shuu-t01-s2.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t01-s2.png)

## 심사 자료

### Feature Description

명절 기다리는 시간, 온 가족이 안경 한 대로 한국 민속놀이 20가지로 놀고, 놀이마다 점수를 정해 다음에도 남깁니다. 화면은 흙마당 그 자체로, 스무 가지 도구가 흩어져 있고 고른 도구가 떠오릅니다. 끄덕임으로 세고, 고개를 돌려 방향을 맞히고, 단계를 밟아 나가며, 최고 기록과 마친 기록은 세션을 넘어 남습니다.

### Opening Message

한국 민속놀이에 오신 것을 환영합니다. 놀이를 골라 끄덕이며 놀아요. 점수는 잘 남습니다.

### Preview Media

[preview-korea-folk-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-video.mp4)
![preview-korea-folk-games-shuu-index.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-index.png)
![preview-korea-folk-games-shuu-t01.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t01.png)
![preview-korea-folk-games-shuu-t02.png](../../screenshots/korea-folk-games-shuu/preview-korea-folk-games-shuu-t02.png)

### Change Log

#### Build 1.1.0

- Features added: 마당 그림 화면(21쪽 그림: 도구 흩어진 마당, 놀이마다 큰 도구와 진행 그림, 마당 완성도 기록); 메커니즘 그림 한 장; 15초 미리 보기 영상 다시 찍기; 밀기는 초점만 옮기고 길게 눌러도 두 번 실행되지 않는 키 장부
- Improvements: 쪽마다 제목 선언을 갖춰 검사가 깨끗해짐; 그림 도구를 한 파일로 모음; 이름표를 버튼 대신 그림 위에 그림; 설명 글을 이야기 흐름으로 다시 씀
- Fixes: 없음(메커니즘, 내용 집합, 접선, 저장 키, 오류 코드, 권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 초판; 민속놀이 20가지, 놀이마다 점수와 최고 기록을 세션을 넘어 저장

## 기기 시험 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실기기 미검증 |
