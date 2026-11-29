# 포니대전쟁

ZIP → APK 변환기로 생성된 안드로이드 WebView 프로젝트입니다.

## APK 만드는 방법

### 방법 1) GitHub Actions (설치 불필요)
1. 이 폴더 전체를 GitHub 새 저장소에 올립니다. (숨김 폴더 .github 포함!)
   ```
   git init && git add -A && git commit -m "init"
   git branch -M main
   git remote add origin <저장소 주소>
   git push -u origin main
   ```
2. 저장소의 Actions 탭 → "Build APK" 작업이 끝나면
3. 하단 Artifacts 의 `app-debug-apk` 를 내려받아 압축을 풀면 app-debug.apk 가 있습니다.

### 방법 2) Android Studio
1. Android Studio → Open → 이 폴더 선택
2. Build → Build Bundle(s) / APK(s) → Build APK(s)

웹 파일은 app/src/main/assets/www/ 안에 있습니다. 수정 후 다시 빌드하면 됩니다.
