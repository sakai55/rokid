# 동대문 안내

**Studio 가져오기 주소**(Global AIUI Studio Import Project 입력란에 복사):

```
https://github.com/sakai55/rokid/tree/agent-dongdaemun-guide
```

**AIX 직접 다운로드(최신판):** [dongdaemun-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/dongdaemun-guide.aix)

![동대문 가게 앞에 세워 둔 원단 롤의 벽. 여섯 코너는 무늬가 다른 롤로 서 있고, 고른 롤만 한 폭이 풀린다](../../screenshots/dongdaemun-guide/proposal-dongdaemun-guide-drawn.png)

> 가게 목록은 표가 아니다. 세워 둔 원단 롤의 벽이다. 코너마다 천의 결이 다르고, 고른 롤만 키가 커지며 한 폭이 풀려 이름표가 된다. 확인은 펼쳐진 천 위에 바느질 자국으로 남는다.

## 왜 이 작품인가

동대문시장에서 천과 옷을 사는 사람은 양손에 짐이 가득하다. 가게는 여섯 코너로 나뉘어 있고, 코너마다 가격과 색상과 수량을 확인하고 포장까지 받아야 장보기가 끝난다. 짐을 내려놓고 휴대전화를 꺼내는 일은 좁은 골목에서 번거롭다. 이 안내는 롤의 벽을 눈앞에 세워 고개 방향으로 코너를 고르고, 끄덕임으로 확인을 하나씩 마친 뒤, 장보기가 끝나면 기록을 남긴다.

## 왜 안경인가 — 휴대전화·시계·이어버드와의 차이

- **휴대전화**: 양손에 짐을 든 채 꺼낼 수 없고, 좁은 골목에서 내려다볼 여유도 없다.
- **시계**: 손목을 들어 작은 화면을 읽어야 하고, 고르려면 반대쪽 손이 필요하다.
- **이어버드**: 소리만으로는 어느 코너의 롤이 골라졌는지, 확인이 몇 개 남았는지 보여 줄 수 없다.
- **안경**: 롤의 벽이 시선 한가운데에 있다. 고개를 돌리면 롤이 바뀌고, 끄덕이면 바느질 자국이 하나 늘어난다.

솔직히 적는다. 이것은 눈동자 추적이 아니라 머리 방향이다. 코너 선택은 AbsoluteOrientationSensor의 yaw를 읽고(±0.35에서 전환, 정면으로 돌아오면 다시 준비), 끄덕임은 onHeadGesture('nod')이다. 센서를 쓸 수 없을 때는 밀기로 고르고, 센서 읽기 실패는 E7001을 남긴다. 가격과 재고는 현장 가게 간판이 기준이며, 안에 있는 목록은 보기이다.

## 방향과 배제의 철학

이 작품에서 방향은 롤의 벽을 따라 걷는 일이다. 코너는 벽에 세워진 순서대로 서 있고, 고른 롤만 앞으로 나와 한 폭을 펼친다. 배제성은 양손이 짐에 묶인 시장 골목, 그 몇 분에 있다. 손이 비어 있으면 간판을 보고 직접 걸어가면 되고, 손이 묶여 있을 때 고개 방향과 끄덕임은 다른 어떤 입력도 대신할 수 없는 장보기 수단이 된다.

## 기능

여섯 코너(원단·의류·액세서리·침구·부자재·가방)가 무늬가 다른 롤로 서 있다. 원단은 세로 줄무늬, 의류는 옷걸이, 액세서리는 구슬 점, 침구는 누빔 격자, 부자재는 단추, 가방은 가방 윤곽이다. 고른 롤은 키가 커지고 아래로 한 폭이 풀린다. 마친 확인은 롤 아래쪽 바느질 자국으로 남고, 기록 두루마리도 선택의 끝에 걸려 있다. 확인 화면에서는 왼쪽 롤에서 천이 오른쪽으로 펼쳐지며, 펼친 길이가 진행이 되고, 네 가지 확인이 천 위 바느질 줄로 하나씩 굵어진다. 기록 화면에서는 접어 쌓은 천 꾸러미가 끈으로 묶여 남는다.

## 페이지

| 페이지 | 역할 |
|---|---|
| pages/index | 원단 롤의 벽에서 코너 고르기, 고른 롤이 커지고 한 폭이 풀린다 |
| pages/detail | 펼쳐진 천 위 바느질 줄로 확인 4가지를 하나씩 마친다 |
| pages/record | 접어 쌓은 천 꾸러미로 남는 장보기 기록 |

세 페이지 모두 480×352 캔버스에 직접 그린 화면이다.

## 내용 집합

가게 6곳(원단 코너／의류 코너／액세서리 코너／침구 코너／부자재 코너／가방 코너) × 확인 4가지(가격을 확인했다／색상을 확인했다／수량을 확인했다／포장을 받았다), 모두 24가지 확인 항목이다. 기록은 건수로 센다.

## 세션을 넘는 저장

저장 키 `dongdaemunGuideV1`. 고른 가게, 가게마다 마친 확인 항목 수, 장보기 기록 배열, lastError를 저장한다.

## 권한

권한 없음. 음성 읽기는 권한이 필요 없고, 카메라와 위치 정보는 사용하지 않는다.

## 제스처 대응

| 제스처 | 키 | 역할 |
|---|---|---|
| 한 번 누르기 | Enter | 주 확인(코너 선택·확인 항목) |
| 위아래 밀기 | ArrowUp / ArrowDown | 초점 이동: 코너 선택, 동작 라벨 사이의 이동 |
| 머리 방향 | 머리 방향 yaw | 코너 전환 |
| 끄덕임 | onHeadGesture('nod') | 주 확인과 동일 |
| 두 번 누르기 | Backspace | 앞 페이지로, 한 층만 돌아간다 |

밀기는 초점만 옮기고, 실행은 한 번 누르기와 끄덕임만 인정한다. 키 입력은 keydown과 keyup의 대응 장부를 쓴다: keydown이 실행하고 장부에 적으며, 대응하는 keyup은 길게 눌렀든 아니든 버린다. 대응 없는 keyup(시뮬레이터의 밀기는 keyup만 보낸다)은 그대로 초점을 옮긴다. 화면의 라벨은 버튼이 아닌 view라서, 밀기가 잘못 실행시키는 일이 없다.

## 오류 코드

- `E5001` 저장 쓰기 실패
- `E5002` 저장 읽기 실패
- `E3005` 음성 읽기 실패
- `E8001` 페이지 이동 실패
- `E7001` 머리 센서를 쓸 수 없거나 읽기 실패

실패하면 화면에 있는 그대로의 코드를 보여주고, lastError에는 코드와 slug, 버전, 원래 문구를 함께 남긴다.

## 솔직한 경계

- 가격과 재고는 현장 가게 간판이 기준이며, 안에 있는 목록은 보기이다.
- 네 가지를 확인하지 않은 가게는 기록하지 않는다.
- 센서를 쓸 수 없을 때는 밀기로 고른다.

## 미리보기 스크린샷

![원단 롤의 벽: 원단 코너가 골라져 한 폭이 풀렸다](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-index.png)
![고개를 돌려 액세서리 코너를 고른 모습](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-index-s2.png)
![확인 화면: 펼쳐진 천 위 첫 바느질 줄](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-detail.png)
![두 가지 확인한 모습: 바느질 줄 두 개가 굵어졌다](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-detail-s2.png)
![기록 화면: 접어 쌓은 천 꾸러미](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-record.png)

## 제출 자료

### Feature Description

동대문시장에서 천과 옷을 사는 사람이 양손에 짐을 든 채 고개 방향으로 가게를 고르고, 끄덕임으로 확인 네 가지를 하나씩 마친 뒤, 장보기가 끝나면 기록을 남깁니다. 화면은 세워 둔 원단 롤의 벽으로, 코너마다 천의 무늬가 다르고, 확인은 펼쳐진 천 위 바느질 자국으로 남습니다.

### Opening Message

동대문 안내입니다. 고개를 돌려 코너를 고르고, 끄덕이면 확인이 하나씩 바느질 자국으로 남습니다. 양손이 바빠도 장보기를 마칠 수 있습니다.

### Preview Media

[preview-dongdaemun-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/dongdaemun-guide/preview-dongdaemun-guide-video.mp4)
![preview-dongdaemun-guide-index.png](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-index.png)
![preview-dongdaemun-guide-detail-s2.png](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-detail-s2.png)
![preview-dongdaemun-guide-record.png](../../screenshots/dongdaemun-guide/preview-dongdaemun-guide-record.png)

모두 4개 파일(영상 1개, 이미지 3장). 영상은 미리보기에서 코너를 고르고 확인을 마치는 실제 흐름의 녹화이다.

### Change Log

- Features: 가게 6곳의 머리 방향 선택, 확인 4가지의 끄덕임 확인, 장보기 기록과 음성 읽기.
- Improvements: 1.1.0에서 세 페이지 모두 캔버스 그리기로 다시 그렸다. 원단 롤의 벽과 펼쳐지는 천, 바느질 줄. 키 입력에 keyup 대응 장부를 넣어, 시뮬레이터의 밀기로 초점이 옮겨지고, 길게 눌렀다 놓아도 두 번 실행되지 않는다.
- Fixes: 없음.

## 기기 테스트 정보

| 항목 | 내용 |
|---|---|
| Studio 이름 | 미기입 |
| Version / Build | 1.1.0 |
| App Category | 미기입 |
| Intent Description | 미기입 |
| Agent ID | 미기입 |
| 상태 | 미기입 |
