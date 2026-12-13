# 동국대학교 서울캠퍼스의 가을

동국대학교 서울캠퍼스를 가을 풍경으로 재구성한 비공식 3D 디오라마입니다. 팔정도와 만해광장 등을 둘러보고 시각을 바꿔 연등이 켜지는 모습을 볼 수 있습니다.

[HTML 뷰어 다운로드](https://github.com/gomgi851/dongguk-diorama/releases/latest/download/Dongguk.html) · [편집용 GLB 모델 다운로드](https://github.com/gomgi851/dongguk-diorama/releases/latest/download/Dongguk.glb)

다운로드한 `Dongguk.html`을 WebGL 2를 지원하는 브라우저에서 열어 보세요. 뷰어에 모델 생성 코드가 들어 있어 HTML 파일 하나로 실행됩니다. GLB는 3D 편집용 정적 모델이며 시간과 조명 변화는 HTML 뷰어에서 볼 수 있습니다.

![팔정도의 가을 풍경](dist/Day.png)

[캠퍼스 전경](dist/Overview.png) · [야경](dist/Night.png) · [코끼리상](dist/Elephants.png) · [부처님상](dist/Buddha.png) · [만해광장](dist/Manhae.png) · [108계단](dist/Stairs.png)

## 둘러보기

- 상단 막대에서 하루 중 원하는 시각을 선택합니다. 재생 버튼을 누르면 2분 동안 하루가 흐릅니다. 연등과 가로등, 실내등은 18시부터 서서히 켜지고 6시에 꺼집니다.
- 드래그하면 회전하고 우클릭 드래그로 이동합니다. 휠로 확대하거나 원하는 지점을 두 번 누릅니다. 터치 화면에서는 두 손가락으로 이동하고 확대합니다.
- 하단에서 전경과 주요 장소를 선택합니다. 코끼리상과 부처님상 시점에서는 조형물이 잘 보이도록 연등을 숨깁니다. 오른쪽 아래 연등 버튼으로 다시 켤 수 있습니다. 핀으로 장소 이름을 표시하고 카메라로 화면을 PNG로 저장합니다.

## 소스와 재생성

Node.js와 npm 환경에서 `npm ci` 후 실행합니다.

- `npm run dev`는 http://127.0.0.1:4181 에서 개발용 뷰어를 실행합니다. 새로고침하면 코드 변경 사항이 반영됩니다.
- `npm run build`는 HTML 뷰어를 생성합니다.
- `npm run model`은 GLB를 생성합니다. 내보낸 파일을 다시 로드해 삼각형 수가 같은지 검사합니다. 반복 수목은 같은 지오메트리를 공유합니다.
- 지형과 도로, 주차장, 교문은 `src/land.js`, 명진관과 일반 건물, 출입구, 정각교는 `src/architecture.js`, 건물 안의 높은 동과 낮은 동은 `src/massing.js`, 건물별 외장(벽 재료와 색, 창 형식, 현관)은 `src/facades.js`, 정각원과 종각은 `src/temple.js`, 팔정도와 연등은 `src/plaza.js`, 코끼리상과 부처님상은 `src/monuments.js`, 만해광장은 `src/manhae.js`, 대운동장은 `src/stadium.js`, 신공학관 광장과 도서관 길은 `src/alley.js`, 원흥관 동쪽 앞마당과 로비는 `src/wonheung.js`, 명진관 뒤뜰 쉼터는 `src/garden.js`, 상록원은 `src/sangnok.js`, 학생회관의 탑 머리와 옥상 간판은 `src/union.js`, 건물 이름 간판의 한글 글자는 `src/hangul.js`, 수목은 `src/forest.js`, 점등 시각은 `src/light.js`에서 조정합니다.

## 자료와 해석

- [동국대학교 캠퍼스맵](https://www.dongguk.edu/campus/map/seoul)과 [Esri World Imagery의 해당 지점 촬영 정보](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/9/query?geometry=127%2C37.5582&geometryType=esriGeometryPoint&inSR=4326&outFields=*&returnGeometry=false&f=json)를 참고했습니다. 2026년 1월 21일 Vantor WV02 위성영상에서 건물 지붕과 광장 윤곽, 길의 방향을 대조했습니다. 원본 영상은 모델에 포함하지 않았습니다.
- [팔정도 사진](https://www.dongguk.edu/page/120)과 [부처님 성상](https://www.dongguk.edu/page/654), [보현보살 코끼리상](https://www.dongguk.edu/page/655) 자료를 바탕으로 중앙을 비우고 명진관 쪽에 부처님 입상과 석조 구조물을 놓았습니다. 건너편 물가의 세 코끼리가 그쪽을 바라봅니다.
- [만해광장 사진](https://www.dongguk.edu/page/224)을 참고해 흙바닥을 사이에 두고 지붕이 있는 무대와 곡선형 계단식 관람석을 배치했습니다. [정각원](https://www.dongguk.edu/page/128)도 학교 사진을 참고했습니다.
- [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)의 고도를 30m 간격으로 추출해 `src/relief.js`에 담았습니다. 학교 안의 평탄한 부지와 진입로를 연결하도록 고도를 보정했습니다. [고도 자료 출처](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) · Mapzen, global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey, global ETOPO1 terrain data courtesy of NOAA.
- 출입구와 주차장, 교문, 보행로와 계단, 정각교의 위치는 OpenStreetMap 자료를 따랐습니다. 출입구는 이어지는 길이 닿는 외벽에 두고, 바닥 높이가 주변 지형과 다르면 계단을 이어 붙였습니다.
- 한 건물 안에서도 동마다 다른 높이는 위성영상의 난간선과 지붕 색, 옥상정원과 태양광 패널, 그림자 길이를 보고 추정했습니다. 원흥관, 신공학관, 혜화관, 본관, 학림관, 사회과학관·경영관, 법학관을 동별로 나눴습니다. 경사지의 동은 기준층부터 센 층수라 공식 층수보다 많을 수 있습니다.
- 교내 차도의 붉은 보행로와 노란 경계선, 과속방지턱, 길가의 화강석 옹벽은 카카오맵 로드뷰를 참고했습니다. 길이 만나는 곳은 교차로 포장으로 잇고 차선 표시와 연석은 교차로 앞에서 멈춥니다.
- 건물 외장은 카카오맵 로드뷰와 학교 건물 사진을 보고 건물마다 정했습니다. 원흥관의 흰 벽과 세로 핀, 혜화관의 띠창, 본관의 흰 격자 프레임과 꼭대기 층 청록 유리, 학림관의 황갈색 타일과 가운데 녹색 유리 계단탑, 정보문화관 P동의 붉은 벽돌 저층, 계산관의 붉은 벽돌과 흰 층띠, 만해관과 다향관의 커튼월, 다향관 현관의 석재 큐브 등이 해당합니다.
- 중앙도서관 정문은 북동쪽 모서리에 있습니다. 모서리의 사각 석재 기둥, 타원형 천창이 뚫린 두꺼운 석재 보, 안쪽으로 물러난 녹색 유리벽과 출입문, 지붕 위로 이어지는 흰 철골 퍼걸러, 화강석 앞마당과 볼라드를 거리뷰 사진에 맞춰 만들었습니다.
- 계단은 단높이 16cm, 단너비 34cm로 맞추고 여덟 단마다 참을 두었습니다. 양옆에 화강석 측벽과 난간을 둘렀습니다.
- 창은 벽보다 안쪽에 앉히고 창틀 머리와 옆선, 창턱, 중간 창살과 블라인드를 넣었습니다. 옥상에는 보도블록과 배수구, 환기구를, 긴 벽에는 선홈통을 달았습니다. 원흥관 남쪽의 비스듬한 돌출창, 상록원의 노출 콘크리트 나선계단, 문화관 1층의 깊은 처마, 신공학관 입구의 주황색 문틀, 사회과학관의 유리 캐노피도 로드뷰를 보고 더했습니다.
- 학교 캠퍼스맵의 건물 사진과 층수 정보로 외장과 층수를 다시 대조했습니다. 법학관의 파란 유리 커튼월 저층동, 학생회관의 황갈색 타일, 사회과학관·경영관의 청록 유리, 문화관의 크림색 석재, 혜화별관의 금속 패널, 신공학관과 남산학사의 금색 목재 루버 등이 해당합니다. 경사지에서 기준층 아래로 드러나는 층도 같은 외장으로 채웠습니다.
- 신공학관–중앙도서관–원흥관 골목, 상록원, 학생회관은 카카오맵 스카이뷰와 로드뷰, 학교 캠퍼스맵 사진과 건물 정보(신공학관 9층 입구가 도서관과 팔정도로 이어진다는 설명 등)를 함께 보고 다시 만들었습니다. 학생회관 옥상의 '동국대학교' 글자는 획을 직접 그려 넣었습니다.
- 대운동장은 위성영상의 경기장 선과 카카오맵 스카이뷰, [학교 사진](https://www.dongguk.edu/campus/map/seoul)을 참고했습니다. 남쪽과 서쪽의 돌계단 관람석, 하프라인의 단상, 북쪽과 동쪽의 초록 펜스, 동쪽 끝 코트를 두었고 좌석 수와 관람석 단수는 추정했습니다.
- 건물마다 둘레에 포장을 깔고, 지도에 길이 없는 출입구에는 가장 가까운 보행로나 차도까지 포장길을 이었습니다. 학교 경계 바깥의 서애로3길, 동호로25가길, 필동로1길과 정보문화관 옆 서비스 도로도 OpenStreetMap에서 더했습니다.
- 교내 나무는 남산 숲보다 작게 두고, 수관이 벽이나 길, 출입구를 덮지 않도록 띄웠습니다. 출입구 앞은 나무를 비웠습니다.
- 실측한 건축 모형이 아닙니다. 건물별 층고와 외장, 계단 단수와 경사, 조형물 세부 비례, 수목은 추정했습니다. 특히 108계단은 12단씩 아홉 구간으로 나눠 모델링했습니다. 가을 연등과 점등 시간은 작품 속 설정입니다.

건물 윤곽과 교내 길의 바탕 자료는 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)입니다. 로컬 좌표로 변환하고 범위를 잘라낸 데이터는 `src/footprints.js`와 `dist/footprints.js`에 있으며 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 따릅니다. Three.js의 MIT 라이선스는 `dist/THREE-LICENSE.txt`에 있습니다.
