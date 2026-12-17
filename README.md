# 전승훈 — 2D 애니메이션 포트폴리오

작품, 담당 작업과 연락처를 중심으로 구성한 Spine 포트폴리오입니다.

**사이트:** https://tmdgnsks-bot.github.io/my-spine-portfolio/

## 구성

- 첫 화면 미리보기 영역에서 Spine 인터랙티브 전투 데모와 반투명 키보드/터치 안내
- 실제 작업 / 샘플을 나눈 갤러리, 형식 필터, 제목·설명·태그 검색
- Spine 4.3 JSON·binary, GIF·이미지, MP4·WebM, YouTube·Vimeo 임베드
- 상세 뷰어: 애니메이션·속도 선택, 공식 플레이어의 스킨/재생 컨트롤, 배경 변경, 전체 화면
- 키보드 접근: 카드 버튼, 모달 포커스 제한, Escape 닫기, 좌우 화살표 작품 전환
- 기존 작품 미리보기와 상세 애니메이션 재생은 갤러리/뷰어에서 제공합니다. 상단 자동 순환은 전투 데모로 교체했습니다.
- 모바일 화면, 동작 줄이기 설정 지원

프레임워크나 빌드 없이 HTML/CSS/JavaScript로 동작합니다. Google Fonts를 불러오지 못하면 시스템 글꼴을 사용합니다. Spine 런타임은 기존 저장소에 포함된 공식 **4.3.13** 파일을 그대로 사용합니다. 작업물 파일도 보존했습니다.

## 파일 구조

```text
index.html          이름, 소개, 이메일, 페이지 구조
style.css           전체 디자인과 반응형 스타일
script.js           갤러리·실시간 무대·상세 뷰어
works.js            작품 목록 — 새 작업은 이 파일에 추가
assets/             작품별 JSON, atlas, PNG, GIF, 영상
assets/site/        파비콘
vendor/spine-player/ 공식 Spine 4.3 런타임과 스타일
```

## 작품 추가하기

1. GitHub 저장소의 `assets/작품폴더/` 아래 파일을 올립니다.
2. `works.js`를 편집해서 `works` 배열 안에 항목을 추가합니다. 객체 사이의 쉼표를 확인하세요.
3. `main`에 커밋합니다. 기존 GitHub Pages 설정(`main` / root)이 자동으로 배포합니다.

사이트 방문자가 파일을 업로드하는 기능은 없습니다. GitHub 저장소를 통해 작품을 관리합니다. 공개 사이트에 넣는 파일은 누구나 내려받을 수 있습니다.

### Spine 4.3

```js
{
  id: "my-character",                       // 작품마다 다른 값
  title: "캐릭터 이름",
  role: "리깅 & 애니메이션",
  tags: ["캐릭터", "액션"],
  description: "작업 내용과 담당 역할을 설명해 주세요.",
  type: "spine",
  skeleton: "assets/my-character/character.json", // .skel도 가능
  atlas: "assets/my-character/character.atlas",
  animation: "idle",                        // 실제 클립 이름; 생략 가능
  spineVersion: "4.3",
  backgroundColor: "#28342b",               // 카드 배경
  // thumbnail: "assets/my-character/cover.webp", // 선택: 로딩 중 표시
  // skin: "default",                       // 선택: 기본 스킨
  // hideAnimations: ["slider-helper"],      // 선택: 메뉴에서 숨길 클립
  // premultipliedAlpha: true,               // 내보내기와 맞추기; 기본 true
  featured: true,                           // 기본 포함; false로 제외
},
```

- JSON 또는 binary, atlas, atlas에서 참조하는 **모든 PNG 텍스처**가 필요합니다. 기본적으로 같은 폴더에 두세요.
- atlas 안의 이미지 파일명과 실제 이름을 대소문자까지 맞추세요. 경로는 index.html 기준 상대 경로를 권장합니다.
- 에디터와 런타임의 major.minor를 **4.3**으로 맞추세요. 예시 데이터도 공식 런타임으로 파싱해 확인했습니다.
- 현재 Spine 작업의 썸네일은 실제 Spine 4.3 데이터에서 렌더링한 `assets/previews/*.webp` 파일입니다. 저장된 thumbnail이 있으면 브라우저 캡처로 덮어쓰지 않습니다.
- 새로운 작품에 thumbnail이 없으면 브라우저 캡처를 시도합니다. 캡처를 지원하지 않는 환경에서는 기본 표시를 사용하므로, 안정적인 표시를 원하면 고정 썸네일을 지정하세요.
- `hideAnimations` 및 4.3 슬라이더 참조 클립은 선택 메뉴에서 숨깁니다. 클립 데이터는 유지하므로 슬라이더 동작은 보존됩니다.
- `.atlas.txt`도 URL로 명시하면 사용할 수 있습니다. 확장자보다 실제 파일 내용과 참조 경로가 중요합니다.
- WebGL 지원과 JavaScript가 필요합니다. 파일 경로, 버전, 텍스처 불일치 시 뷰어에 오류 안내를 표시합니다.

### GIF 또는 이미지

```js
{
  id: "effect",
  title: "이펙트 작업",
  role: "이펙트 애니메이션",
  tags: ["GIF", "이펙트"],
  description: "작업 설명",
  type: "gif",                             // 정적 이미지는 "image"
  media: "assets/effect/effect.gif",        // PNG, JPG, WebP 등도 가능
  backgroundColor: "#22232b",
},
```

GIF는 브라우저 기본 이미지 재생으로 보여주며 별도의 일시정지·타임라인 기능은 없습니다. 기존 `type: "sprite"` 항목도 이미지 모드로 호환됩니다.

### 같은 프로젝트의 여러 영상 묶기

작품 하나의 `mediaItems`에 Spine, GIF, 이미지 또는 동영상을 나열하면 상세 뷰어에 전환 버튼이 표시됩니다. 목록에는 프로젝트 카드 하나만 표시하고, 선택한 항목을 다시 눌러도 재생을 다시 시작하지 않습니다.

```js
{
  id: "project",
  title: "턴제 RPG · 캐릭터 애니메이션",
  type: "gif",
  media: "assets/project/character.gif",
  thumbnail: "assets/project/cover.webp",
  mediaItems: [
    { title: "캐릭터 단독 모션", type: "gif", media: "assets/project/character.gif" },
    { title: "인게임 전투", type: "gif", media: "assets/project/gameplay.gif" },
  ],
},
```

### 동영상

```js
{
  id: "showreel",
  title: "애니메이션 쇼릴",
  role: "리깅 & 애니메이션",
  tags: ["쇼릴"],
  description: "담당한 부분과 작업 내용을 적어주세요.",
  type: "video",
  media: "assets/showreel/showreel.mp4",      // 또는 .webm
  thumbnail: "assets/showreel/cover.webp",
},
```

MP4·WebM 파일은 기본적으로 음소거 상태에서 자동 반복 재생합니다. `autoplay: false`로 수동 재생을 지정할 수 있습니다. 브라우저가 자동 재생을 제한하면 재생 버튼 안내를 표시합니다. 브라우저별 코덱 지원을 확인하세요. MP4/H.264가 일반적으로 호환성이 좋습니다. GitHub의 단일 파일 100 MiB 제한과 Pages의 사이트 용량·대역폭 제한을 고려해 큰 영상은 외부 호스팅을 권장합니다. Git LFS를 Pages 미디어 배포 용도로 사용하지 마세요.

YouTube/Vimeo는 media 대신 HTTPS **임베드 주소**를 넣습니다.

```js
type: "video",
embedUrl: "https://www.youtube-nocookie.com/embed/영상ID",
// 또는 https://www.youtube.com/embed/영상ID
// 또는 https://player.vimeo.com/video/영상ID
```

### 샘플 구분

`sample: true`인 항목은 **샘플 탭에서만** 보이며 개인 작업 목록과 구분합니다. 기본 제공 Spineboy는 Esoteric Software 공식 예제이고, burst GIF는 기존 템플릿의 샘플입니다. 개인 작업에는 sample을 생략하거나 false로 두세요.

현재 Video와 GIF · Image 탭에 실제 작업이 없는 것은 정상입니다. 해당 형식의 작품을 추가하면 자동으로 표시됩니다.

## 소개와 디자인 수정

- `index.html`: 이름, 소개글, 이메일. 이메일 링크는 `mailto:주소` 형식을 사용합니다.
- `style.css`의 `:root`: 종이색 `--paper`, 글자색 `--ink`, 포인트색 `--acid`.
- `works.js`: 작품 제목·설명·태그·파일 경로. 헤더의 Work 개수는 자동으로 갱신합니다.
- 파일 교체 직후 캐시가 남아 있으면 새로고침하세요. JS/CSS URL 뒤의 버전 값도 바꿀 수 있습니다.

## 로컬 미리보기

이 폴더에서 아래 명령을 실행합니다.

```sh
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 여세요. file://로 직접 열면 Spine 데이터 요청이 차단될 수 있습니다.

## 라이선스와 검증

Spine®은 Esoteric Software의 상표입니다. 런타임과 공식 샘플은 해당 원저작자의 라이선스를 따릅니다. https://esotericsoftware.com/spine-runtimes-license

검증: JavaScript 구문, 데이터 경로, atlas 텍스처 참조, 실제 4.3 런타임의 JSON 파싱, DOM 상호작용을 확인했습니다. 이 작업 환경에는 공유 Chrome 제어 도구가 없어 실제 WebGL 렌더링과 화면별 시각 검증은 수행하지 못했습니다. 실제 기기에서 확인할 수 있도록 GitHub Pages 배포 상태와 공개 파일 응답을 확인합니다.

리니지W 마법사 NPC 작품은 동영상과 기존 Spine 뷰어를 함께 제공합니다. Video와 Spine 필터 모두에서 찾을 수 있습니다.

## 상단 전투 데모와 모음 썸네일

상단은 작품 자동 순환 대신 인터랙티브 전투 데모를 보여줍니다. 개별 작품의 Spine/GIF/영상은 아래 갤러리와 상세 뷰어에서 계속 재생할 수 있습니다.

`thumbnailLayout: "grid"`를 지정하면 `mediaItems`의 썸네일을 2열로 표시합니다. 슬라임 퀘스트는 이 방식으로 4개 NPC를 한 카드에 표시합니다.


## 인터랙티브 전투 데모

상단의 기존 미리보기 자리 `#battle`에서 최신 v16 전투 데모를 직접 조작할 수 있습니다. 방향키와 A 공격을 화면 구석에 반투명하게 표시하고, 키를 누르면 강조합니다. 모바일에서는 같은 키를 터치할 수 있습니다. 방향키 이동, 더블 탭 유지 대시, 점프, A 공격, 실제 공격 박스 적중 판정, 히트스톱/이펙트와 스테레오 사운드를 지원합니다. 상단에서 자동 로딩하며 화면 밖이나 작품 뷰어가 열리면 일시정지합니다. 기존 Idle 전용 섹션은 최신 데모로 교체했습니다. 자세한 구성과 조작은 [battle/README.md](battle/README.md)를 참고하세요.

걷기/대시 발소리는 최신 JSON의 `walksound` 이벤트에 연결했고, 히트 효과는 제공한 14프레임 스프라이트로 교체했습니다.

전투 HUD는 양쪽 초상화·금색 체력바·중앙 무제한 훈련 표시로 구성했습니다. 플레이어는 실제 Spine 얼굴, 더미는 임시 이미지를 사용하며 더미 체력 감소는 실제 타격 판정과 연결됩니다.

바닥 여백을 줄여 발 기준선을 화면 91%에 고정했고, 대시 중 점프와 방향키 유지 시 착지 후 대시 연결을 지원합니다.

배경음악은 밝은 마법학교 안뜰 분위기의 종소리·하프·플루트/현악 느낌을 담은 오리지널 3박자 루프로 변경했습니다. 전투 효과음은 유지합니다.

히트음은 제공한 녹음으로 교체했으며, 앞 무음 제거와 음량 조절로 적중 반응을 맞췄습니다. 배경음악·스윙·이동음도 히트음이 잘 들리도록 낮췄습니다.

데모는 계속 개선 중인 작업임을 화면에 안내합니다. 더미는 마지막 피격 뒤 3초간 추가 타격이 없으면 최대 체력으로 회복되며, 누적 적중 횟수는 유지합니다.

기본 공격 시작에는 선택한 A 버전(+2반음) 기합을 한 번 재생하며, 피격음과 별도로 믹싱합니다.

## 블루 아카이브 · 아스나(바니걸)

제공한 약 19.88초 영상을 Video 작품으로 추가했습니다. 원래 672×644 화면과 60fps, 오디오를 유지하고 웹 재생용 H.264/fast-start MP4로 최적화했습니다. 영상에서 추출한 썸네일은 전체 프레임을 사용합니다. 기존 작품 목록은 보존하고 새 항목을 앞에 배치했으며 개인 작업 수는 16개입니다. 파일은 `assets/blue-archive-asuna-bunny/asuna-bunny.mp4`, 썸네일은 `assets/previews/blue-archive-asuna-bunny.webp`입니다.

새 캐릭터 리소스의 skill을 D 키에 연결했습니다. magic 이벤트 순간 muzzle 본에서 임시 투사체가 발사되며, 실제 투사체 리소스는 추후 교체할 예정입니다.

- v26: 제공한 Spine 4.3.23 투사체 magic 애니메이션 적용. D 스킬의 magic 이벤트에서 muzzle 본 위치로 발사하며, 비행 중 원본 모션을 반복합니다.

- 마법사 소녀 · Spine 모션 작업물 추가: 제공한 Spine 4.3.23 JSON/atlas/PNG를 보존하고 hideAnimations: ["jump"]로 갤러리 모션 목록에서 점프를 숨깁니다. 상단 전투 데모 리소스는 변경하지 않습니다.

- 마법사 소녀 갤러리 리소스를 새 character.zip으로 교체하고 기본 재생을 skill로 지정했습니다. backdash를 포함한 6개 모션을 표시하며 jump 숨김은 유지합니다.

- 마법사 소녀 갤러리를 최신 플레이어 JSON과 대응 atlas/PNG로 갱신했습니다. 기본 skill 재생을 유지하고 jump/backjump/backdash는 모션 목록에서 숨깁니다.

- 재전달한 JSON이 기존 반영 파일과 바이트 단위로 동일함을 확인했습니다. 캐시 영향을 피하도록 JSON과 최신 skill 썸네일에 내용 버전 파일명을 적용했습니다.

- Spine 작업물 뷰어의 애니메이션 선택을 항상 펼쳐진 버튼 목록으로 변경했습니다. 기본 모션/숨김 모션 설정을 유지하고 현재 선택을 공식 뷰어 컨트롤과 동기화합니다. 데스크톱은 옆 패널, 모바일은 재생 화면 아래에 표시합니다.

- 작업물 Spine 뷰어의 모션 간 defaultMix와 뷰포트 전환 시간을 0으로 설정했습니다. 모션 버튼 선택 시 트랙/포즈를 초기화하고 새 모션을 즉시 적용합니다. 각 모션 내부의 원본 키 보간은 유지합니다.

- 투명 WebGL 캔버스에서 Additive RGB의 알파가 0이 되어 일부 브라우저 합성에서 사라지는 문제를 수정했습니다. 공식 Spine 4.3의 pmaAdditiveBatching을 끄고 원래 Additive 블렌드로 그립니다. 갤러리/미리보기/전투 플레이어/더미/투사체 공유 이펙트 렌더러에 적용했으며 원본 PNG·atlas·Spine 슬롯 설정은 유지합니다.

- Additive 호환성 후속 수정: Additive 텍스처의 검은 배경이 불투명해지지 않도록 전용 셰이더에서 발광 RGB의 최댓값을 커버리지 알파로 사용합니다. RGB Additive 블렌드는 유지하고 Normal 슬롯의 원래 알파 처리는 유지합니다. 셰이더 설치 실패 시 기존 Spine 렌더러로 되돌립니다.

- Additive 합성을 별도 발광 캔버스와 CSS plus-lighter로 변경했습니다. 배경에 RGB를 실제로 더하며, 뒤쪽 발광은 앞쪽 Normal 슬롯의 알파로 가립니다. 원본 리소스는 유지합니다. 검정 영역 투명 유지, RGB 가산 결과, Normal 가림, 갤러리 해제, 전투·모바일 스킬을 Chromium에서 검증했습니다. 실제 macOS 확인은 별도로 필요합니다.

- 드로잉 스케치북 · 인물과 판타지: 첨부 그림 7점을 원본 그대로 보관하고 IMAGE 갤러리에 묶었습니다. 대표 인물 채색 썸네일과 개별 그림 선택 버튼을 사용합니다.

- 복서 몬스터: Spine 4.3.23 리소스를 원본 그대로 추가했습니다. attack 기본 재생 및 idle/idle_personal/victory 4개 모션 전환을 확인했습니다.
