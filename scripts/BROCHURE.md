# MixLab 제품소개서 발행

홈페이지의 고정 다운로드 주소: `/api/downloads/mixlab`

검토가 끝난 PDF만 발행한다. HTML 저장이나 초안 렌더링은 공개 자료를 바꾸지 않는다.

1. MixLab의 `output/pdf/MixLab_제품소개서_한글_업데이트.pdf`를 최종 확인한다.
2. 이 홈페이지 폴더에서 `npm run brochure:publish -- --dry-run`으로 PDF를 확인한다.
3. 공개 승인 후 `npm run brochure:publish`를 실행한다. 다른 파일은 명령 뒤에 절대 경로를 전달한다.

홈페이지 운영 환경과 발행 프로세스는 같은 Blob 저장소의 `BLOB_READ_WRITE_TOKEN`을 사용해야 한다. 비밀값은 환경변수로만 설정한다. 발행 명령은 `.env.local`도 읽는다.

발행할 때마다 새 파일을 저장한다. 다운로드 API는 가장 최근 발행본을 조회하므로 홈페이지 재배포가 필요 없다. 브라우저가 오래된 다운로드 응답을 재사용하지 않도록 캐시를 금지한다. 이전 발행본은 지우지 않는다.

첫 Blob 발행 전에는 `public/downloads/mixlab-product-ko.pdf`를 사용한다. Blob 조회 오류가 나면 오래된 자료를 최신본처럼 제공하지 않고 503으로 응답한다.
