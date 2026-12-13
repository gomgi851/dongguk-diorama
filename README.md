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
- 지형과 도로는 `src/land.js`, 명진관과 일반 건물은 `src/architecture.js`, 정각원과 종각은 `src/temple.js`, 팔정도와 연등은 `src/plaza.js`, 코끼리상과 부처님상은 `src/monuments.js`, 만해광장은 `src/manhae.js`, 수목은 `src/forest.js`, 점등 시각은 `src/light.js`에서 조정합니다.

## 자료와 해석

- [동국대학교 캠퍼스맵](https://www.dongguk.edu/campus/map/seoul)과 [Esri World Imagery의 해당 지점 촬영 정보](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/9/query?geometry=127%2C37.5582&geometryType=esriGeometryPoint&inSR=4326&outFields=*&returnGeometry=false&f=json)를 참고했습니다. 2026년 1월 21일 Vantor WV02 위성영상에서 건물 지붕과 광장 윤곽, 길의 방향을 대조했습니다. 원본 영상은 모델에 포함하지 않았습니다.
- [팔정도 사진](https://www.dongguk.edu/page/120)과 [부처님 성상](https://www.dongguk.edu/page/654), [보현보살 코끼리상](https://www.dongguk.edu/page/655) 자료를 바탕으로 중앙을 비우고 명진관 쪽에 부처님 입상과 석조 구조물을 놓았습니다. 건너편 물가의 세 코끼리가 그쪽을 바라봅니다.
- [만해광장 사진](https://www.dongguk.edu/page/224)을 참고해 흙바닥을 사이에 두고 지붕이 있는 무대와 곡선형 계단식 관람석을 배치했습니다. [정각원](https://www.dongguk.edu/page/128)도 학교 사진을 참고했습니다.
- [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)의 고도를 30m 간격으로 추출해 `src/relief.js`에 담았습니다. 학교 안의 평탄한 부지와 진입로를 연결하도록 고도를 보정했습니다. [고도 자료 출처](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) · Mapzen, global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey, global ETOPO1 terrain data courtesy of NOAA.
- 실측한 건축 모형이 아닙니다. 건물별 층고와 외장, 계단 단수와 경사, 조형물 세부 비례, 수목은 추정했습니다. 특히 108계단은 12단씩 아홉 구간으로 나눠 모델링했습니다. 가을 연등과 점등 시간은 작품 속 설정입니다.

건물 윤곽과 교내 길의 바탕 자료는 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)입니다. 로컬 좌표로 변환하고 범위를 잘라낸 데이터는 `src/footprints.js`와 `dist/footprints.js`에 있으며 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)을 따릅니다. Three.js의 MIT 라이선스는 `dist/THREE-LICENSE.txt`에 있습니다.
