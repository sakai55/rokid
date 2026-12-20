# 템플스테이 안내

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-templestay-guide
```

**AIX 직접 내려받기**(최신 v1.1.0): [templestay-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/templestay-guide.aix)

![그림으로 그린 구조: 기와지붕 처마 아래 여섯 단계 등이 걸리고 고른 등이 밝아진다](../../screenshots/templestay-guide/proposal-templestay-guide-drawn.png)

> *처마 아래 등이 곧 단계다.* KR41 · 한국 현지 × 커브컷 × 주의력. v1.1.0 화면은 절 마당이다. 기와지붕 처마 아래 여섯 단계 등이 걸리고 고른 등이 밝아지며, 마친 단계의 등은 계속 켜져 있다. 마당 한쪽에는 목탁, 다른 쪽에는 범종이 놓인다. 안내 화면에서는 지금 단계의 등이 크게 켜지고 네 걸음이 마당의 징검돌로 이어지며, 기록 화면에서는 밝아진 등이 줄지어 선다.

## 왜 만드는가 — 양손에 짐을 든 첫 방문자

템플스테이에 처음 온 사람은 산문 앞에서 양손에 짐을 들고 서 있다. 어디로 가야 하는지, 절에서는 어떻게 인사하는지, 발우는 어떻게 받는지 모르는 채로 휴대전화를 꺼내 검색하는 것은 그 자리에서 가장 어울리지 않는 행동이다. 이 안내는 눈앞에 지금 한 걸음만 크게 보여 주고, 끄덕이면 다음 걸음으로 넘어간다. 짐은 내려놓지 않아도 되고, 시선은 절 마당에 머문다.

## 왜 안경인가 — 휴대전화·시계·이어폰과의 차이

- **휴대전화**: 양손이 차 있으면 꺼낼 수 없고, 꺼내도 화면을 보는 동안 절의 흐름에서 빠져나온다.
- **시계**: 손목을 들어야 하고, 여섯 단계와 스물네 걸음을 한눈에 보여 주기에는 작다.
- **이어폰**: 소리로 들을 수는 있지만 지금 어느 단계의 몇 번째 걸음인지 눈으로 확인할 수 없다.
- **안경**: 처마 아래 여섯 등이 눈앞에 걸려 있고 고른 등이 밝다. 끄덕임 하나로 다음 걸음으로 나아가며, 다음 걸음은 음성으로도 들을 수 있다. 손은 짐을 든 채, 눈은 마당을 본 채로 체험이 이어진다.

## 기능

템플스테이에 처음 온 사람이 양손에 짐을 든 채 휴대전화를 꺼내지 않고, 끄덕임으로 6단계 24걸음의 체험 과정을 하나씩 나아가며, 단계를 마치면 체험을 기록한다. 단계 고르기 → 네 걸음 나아가기 → 마치면 기록, 이 흐름을 단계마다 반복할 수 있다.

## 장면

템플스테이에 처음 온 사람이 양손에 짐을 든 채 휴대전화를 꺼내지 않고, 끄덕임으로 체험 과정을 나아가며, 마치면 기록을 남긴다.

## 방향 구성

한국 현지 × 커브컷(양손이 찬 처음 방문자) × 주의력(6단계 24걸음을 하나씩 지키기). 커브컷은 양손이 찬 상태에서의 이용을 맡고, 주의력은 걸음을 하나씩 나아가는 일을 맡는다.

## 안경 전용 기능

눈앞 단계별 안내와 양손이 바쁠 때 끄덕임으로 나아가기: 양손에 짐을 들고 있을 때는 휴대전화를 꺼낼 수 없지만, 눈앞에 지금 단계의 한 걸음이 크게 나오고, 끄덕이기만 하면 다음 걸음으로 나아가며, 다음 걸음은 음성으로 들을 수 있다. 접선: pages/guide/index.ink의 onHeadGesture('nod')가 primaryTap과 같은 한 걸음 나아가기이며, primaryTap은 다음 걸음을 음성으로 읽어준다. 끄덕임을 쓸 수 없을 때는 그려진 이름표를 눌러 나아갈 수 있다. 권한 선언은 없고 카메라와 위치 정보는 쓰지 않는다.

## 페이지

세 페이지 모두 canvas로 그린다(480×352, 한 가지 초록의 농담). 고르는 상자와 줄 목록은 없고 페이지마다 구도가 다르다:

| 페이지 | 화면 |
|---|---|
| pages/index | 기와지붕 처마 아래 여섯 등. 고른 등이 밝아지고 단계마다 마친 걸음이 점으로 남으며, 마당에 목탁과 범종 |
| pages/guide | 지금 단계의 등이 크게 켜지고, 네 걸음이 마당의 징검돌로 이어진다 |
| pages/record | 여섯 등이 마친 단계만큼 밝아져 줄지어 서고, 체험 기록 건수가 위에 뜬다 |

## 내용 집합

체험 6단계 × 각 4걸음, 모두 24걸음이다.

- 산문 맞이: 산문에 들어서며 인사하기 / 사찰 예절 안내 듣기 / 숙소 배정 확인하기 / 짐 정리하고 옷 갈아입기
- 선방 예절: 선방에 조용히 들어서기 / 방석에 바르게 앉기 / 합장하고 인사하기 / 좌선 호흡 가다듬기
- 다례: 다실에 들어서기 / 찻잔 데우기 / 차 우리고 따르기 / 차를 마시며 고요히 있기
- 발우공양: 발우 그릇 받기 / 공양 게송 함께 읽기 / 음식을 조금씩 덜어 먹기 / 그릇 닦은 물 마시기
- 새벽 종소리 순례: 새벽에 일어나기 / 범종 소리 듣기 / 절 마당 천천히 걷기 / 새벽 예불 참여하기
- 마무리 기록: 체험 되돌아보기 / 느낀 점 한 줄 적기 / 다음 방문 다짐하기 / 산문을 나서며 인사하기

기록은 건수로 센다.

## 세션을 넘어 남는 저장

저장 키 `templestayGuideV1`. 고른 단계, 단계마다 마친 걸음 수, 체험 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 몸짓 대응

| 몸짓(안경다리 터치판) | 키 사건 | 이 기기의 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 지금 초점 이름표 실행(체험하기/다음/나아가기/체험 기록/돌아가기/음성) |
| 위아래 밀기 | ArrowUp / ArrowDown | 그려진 이름표 사이 초점만 옮기기. 밀기만으로는 실행하지 않는다 |
| 끄덕임 | onHeadGesture('nod') | 주 확인(단계 열기·한 걸음 나아가기) |
| 두 번 누르기 | Backspace | 한 단계 돌아가기 |

이름표는 canvas에 그려지며 단추가 아니다. 흉내 화면에서 밀기(keyup만 옴)는 초점만 옮기고, 길게 눌렀다 놓아도 두 번 실행하지 않는다. 실행은 누르기와 끄덕임뿐이다.

## 오류 코드

실패하면 화면에 있는 그대로의 코드를 보여주고, lastError에는 코드와 slug, 버전, 원래 문구를 함께 남긴다. 이 기기에서 나오는 코드는:

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패

## 판정 설명

한 단계의 네 걸음을 모두 마친 뒤에야 체험 기록을 남길 수 있고, 그 단계의 등은 밝아진 채로 남는다. 걸음이 남은 채 기록을 누르면 아직 마치지 않았다고 음성으로 알리고 기록하지 않는다.

## 솔직한 경계

- 체험 과정은 일반적인 템플스테이 흐름이며, 사찰마다 순서가 다를 수 있어 현장 안내가 기준이다.
- 수행 정도를 재지 않으며, 체험은 본인이 마치는 대로 기록한다.
- 4걸음을 마치지 않은 단계는 기록하지 않는다.
- 끄덕임을 쓸 수 없을 때는 그려진 이름표로 나아갈 수 있다. 미리보기에는 끄덕임이 없어 이름표로 확인하는 형태가 되며, 실제 기기 확인은 아직 하지 않았다.

## 미리보기 그림

v1.1.0 미리보기 그림(480×352 안경 화면, 두 배 크기 960×704):

![preview-templestay-guide-index.png](../../screenshots/templestay-guide/preview-templestay-guide-index.png)
![preview-templestay-guide-guide.png](../../screenshots/templestay-guide/preview-templestay-guide-guide.png)
![preview-templestay-guide-guide-s2.png](../../screenshots/templestay-guide/preview-templestay-guide-guide-s2.png)
![preview-templestay-guide-record.png](../../screenshots/templestay-guide/preview-templestay-guide-record.png)

## 제출 자료

### Feature Description

템플스테이에 처음 온 사람이 양손에 짐을 든 채 휴대전화를 꺼내지 않고, 끄덕임으로 6단계 24걸음의 체험 과정을 하나씩 나아가며, 단계를 마치면 체험을 기록한다. 기와지붕 처마 아래 여섯 등이 단계이고 고른 등이 밝아지며, 마친 단계의 등은 계속 켜져 있다.

### Opening Message

템플스테이에서 양손이 차도 괜찮아요. 눈앞의 한 걸음을 보고 끄덕여 나아가요.

### Preview Media

[preview-templestay-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/templestay-guide/preview-templestay-guide-video.mp4)
![preview-templestay-guide-index.png](../../screenshots/templestay-guide/preview-templestay-guide-index.png)
![preview-templestay-guide-guide.png](../../screenshots/templestay-guide/preview-templestay-guide-guide.png)
![preview-templestay-guide-record.png](../../screenshots/templestay-guide/preview-templestay-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 그림으로 그린 절 마당 화면(세 페이지 canvas: 처마 아래 여섯 등, 징검돌 네 걸음, 밝아진 등 줄); 구조 그림 proposal-templestay-guide-drawn.png; 15초 미리보기 영상 다시 찍기; keyup 짝 장부로 흉내 화면 밀기는 초점만 옮기고 길게 눌렀다 놓아도 두 번 실행하지 않음
- Improvements: 페이지마다 def에 navigationBarTitleText(aix check 진단 없음); 그리기 부품을 lib.js로 모음; 단추 대신 canvas 이름표; README를 설명 글 형태로 다시 씀
- Fixes: 없음(구조·내용 집합·접선·저장 키·오류 코드·권한은 v1.0.0과 같음)

#### Build 1.0.0

- Features added: 첫판. 6단계 24걸음 안내, 끄덕임으로 나아가기, 마친 단계 기록을 세션을 넘어 저장

## 기기 시험 정보

| 항목 | 값 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 실제 기기 미확인 |
