![JavaScript](https://img.shields.io/badge/JavaScript-Used-yellow) ![jsPsych](https://img.shields.io/badge/jsPsych-6.3.1-blue) ![WebGazer](https://img.shields.io/badge/WebGazer-eye--tracking-green)

# KoGazeComprehension

KoGazeComprehension는 웹캠 기반 시선추적(eye-tracking)으로 아동의 청각언어 이해를 측정하는 웹 실험 시스템입니다. [jsPsych 6.3.1](https://www.jspsych.org/)과 [WebGazer](https://webgazer.cs.brown.edu/)를 기반으로 하며, 별도 장비 없이 노트북 웹캠만으로 실행할 수 있습니다.

아동은 화면 좌/우에 제시된 두 그림을 보면서 문장(청각자극)을 듣고, 문장에 맞는 그림을 키보드로 선택합니다. 실험이 끝나면 시선 데이터와 버튼 응답을 바탕으로 한 **결과 분석 화면**이 바로 나타납니다.

#### 실험 구성
- `materials/` 안의 `trial_N` 폴더 개수만큼 trial이 자동으로 생성됩니다.
- 각 trial = 그림 2개 + 오디오 1개
- **`image1.png`는 항상 정답(타겟) 그림**이며, 좌/우 위치는 trial마다 무작위로 정해집니다.
- trial 순서도 매 실행마다 무작위입니다.
- 진행 순서: 안내 → 카메라 권한/전체화면 → 캘리브레이션(12점) → 검증 → 본실험 trial → 결과 분석 화면

#### 결과 분석 화면
- **AOI(Area of Interest)**: 화면을 좌/우 50%로 나누고, 각 절반에서 바깥 10% 테두리를 제외한 중앙 영역
- **타겟 응시 비율** = 타겟 AOI 시선 ÷ (타겟 AOI + 비타겟 AOI 시선)
  - 50% 이상 → `인지함`, 50% 미만 → `인지 못함`
- **버튼 응답**: 선택한 그림이 `image1`(타겟)이면 `정답`, 아니면 `오답`
- **Trial별 상세**: 실제 사용된 그림 위에 겹친 시선 히트맵 + 시간(x축)에 따른 시선 정확도(y축, 100ms 구간별 타겟 AOI 응시 비율) 라인 그래프
- 원자료(JSON·웹캠 영상)는 결과 화면의 **"원자료(JSON·영상) 다운로드"** 버튼을 눌렀을 때만 ZIP으로 저장됩니다.

## Requirements
- Chrome (권장) 또는 최신 웹브라우저
- 웹캠, 스피커/이어폰
- 로컬 웹서버 실행용: python >= 3 (또는 PHP — 서버 업로드 기능 사용 시)

## Installation
```
git clone https://github.com/seongmin-mun/MB-MW-KR_GE.git
cd MB-MW-KR_GE
```

## How to use

#### 1. 실험 자극 준비
`materials/` 아래에 `trial_1`부터 번호를 **빠짐없이** 이어서 폴더를 만들고, 각 폴더에 아래 3개 파일을 넣습니다.
```
materials/
├── trial_1/
│   ├── image1.png   ← 정답(타겟) 그림
│   ├── image2.png   ← 비타겟 그림
│   └── sound.mp3    ← 청각자극(문장)
├── trial_2/
│   └── ...
└── trial_3/
    └── ...
```
- 번호가 중간에 비면(예: `trial_1`, `trial_3`) 그 앞까지만 실험에 사용됩니다.
- 폴더를 추가/삭제하면 코드 수정 없이 자동으로 반영됩니다.

#### 2. 로컬 서버 실행
```
python3 -m http.server 8000
```
서버 업로드(`write_data.php` → `data/` 폴더 저장)까지 사용하려면 PHP 서버로 실행합니다.
```
php -S localhost:8000
```

#### 3. 실험 시작
브라우저에서 아래 주소로 접속합니다. `id`에 참가자 번호를 넣으면 결과 파일 이름에 사용됩니다.
```
http://localhost:8000/index.html?id=child01
```

| URL 옵션 | 설명 |
|---|---|
| `id=child01` | 참가자 ID (없으면 임의 ID 생성) |
| `prevent_upload=1` | 서버 업로드를 하지 않음 |
| `show_aoi=1` | 실험 중 AOI 영역을 화면에 표시 (디버그용) |
| `print_data=1` | 실험 종료 시 원자료를 화면에 출력 (디버그용) |

#### 4. 응답 키
| 키 | 의미 |
|---|---|
| `q` | 왼쪽 그림 선택 |
| `p` | 오른쪽 그림 선택 |

오디오 재생이 끝난 뒤에만 응답할 수 있습니다.

#### 5. 결과 확인
마지막 trial이 끝나면 결과 분석 화면이 자동으로 나타납니다. 원자료가 필요하면 **"원자료(JSON·영상) 다운로드"** 버튼을 눌러 저장하세요. 버튼을 누르지 않고 창을 닫으면 (서버 업로드를 하지 않은 경우) 데이터가 남지 않습니다.

저장되는 ZIP 구성:
```
experiment.zip
├── child01_data.json        ← 전체 trial 데이터 (시선 좌표, 응답, 제시 그림 등)
└── child01_*.webm           ← 단계별 웹캠 영상
```

## Project structure
```
├── index.html          ← 실험 + 결과 분석 (단일 파일)
├── materials/          ← 실험 자극 (trial_N 폴더)
├── media/              ← 안내 캐릭터 이미지, 캘리브레이션 GIF, 효과음
├── lang/               ← 안내 문구 (lang_child_ko.js)
├── jspsych-6.3.1/      ← jsPsych 라이브러리 + WebGazer 확장
├── write_data.php      ← 서버 업로드 저장 스크립트
├── data/               ← 서버 업로드 저장 위치
├── jszip.min.js        ← 결과 ZIP 생성
└── manykeys.js         ← (선택) 데이터 암호화
```

## Reference
본 시스템은 [jsPsych](https://www.jspsych.org/)(de Leeuw, 2015)와 [WebGazer](https://webgazer.cs.brown.edu/)(Papoutsaki et al., 2016)를 사용합니다.
```
@article{deLeeuw2015,
  author  = {de Leeuw, Joshua R.},
  title   = {jsPsych: A JavaScript library for creating behavioral experiments in a Web browser},
  journal = {Behavior Research Methods},
  volume  = {47},
  number  = {1},
  pages   = {1--12},
  year    = {2015}
}

@inproceedings{Papoutsaki2016,
  author    = {Papoutsaki, Alexandra and Sangkloy, Patsorn and Laskey, James and Daskalova, Nediyana and Huang, Jeff and Hays, James},
  title     = {WebGazer: Scalable Webcam Eye Tracking Using User Interactions},
  booktitle = {Proceedings of the 25th International Joint Conference on Artificial Intelligence (IJCAI)},
  pages     = {3839--3845},
  year      = {2016}
}
```
