# 자동 배포 가이드 (GitHub → Cloud Run)

`main` 브랜치에 푸시될 때마다 GitHub Actions가 앱을 빌드해서 **Google Cloud Run**에
자동 배포합니다. 워크플로는 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)에 있습니다.

> 이 앱은 정적 사이트가 아니라 Express 서버(`/api/chat`이 Gemini 호출)를 포함하므로,
> 정적 전용인 Firebase Hosting이 아니라 Node 런타임을 실행하는 **Cloud Run**에 배포합니다.

---

## 1회만 하면 되는 사전 설정

아래는 본인 PC나 [Cloud Shell](https://shell.cloud.google.com)에서 `gcloud`로 한 번만
실행하면 됩니다. 프로젝트 ID(`ai-healing-f282a`)는 이미 채워져 있습니다.

```bash
# 0) 변수
export PROJECT_ID="ai-healing-f282a"     # 워크플로의 env.PROJECT_ID와 동일해야 함
export REGION="asia-northeast3"          # 서울. 워크플로의 REGION과 동일해야 함
export SA_NAME="github-deployer"

gcloud config set project "$PROJECT_ID"

# 1) 필요한 API 활성화
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com

# 2) 배포용 서비스 계정 생성
gcloud iam service-accounts create "$SA_NAME" \
  --display-name="GitHub Actions Deployer"

export SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

# 3) 필요한 권한 부여 (--source 배포는 Cloud Build + Artifact Registry 사용)
for ROLE in \
  roles/run.admin \
  roles/cloudbuild.builds.editor \
  roles/artifactregistry.admin \
  roles/storage.admin \
  roles/iam.serviceAccountUser ; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:${SA_EMAIL}" \
    --role="$ROLE"
done

# 4) 서비스 계정 키 발급 (이 파일 내용을 GitHub 시크릿에 넣습니다)
gcloud iam service-accounts keys create key.json \
  --iam-account="$SA_EMAIL"
cat key.json   # 전체 내용 복사
```

---

## 2. GitHub 시크릿 등록

저장소 → **Settings → Secrets and variables → Actions → New repository secret** 에서
아래 2개를 추가합니다. (프로젝트 ID는 워크플로의 `env.PROJECT_ID`에 직접 들어 있어
시크릿으로 등록할 필요가 없습니다.)

| 시크릿 이름        | 값                                                        |
| ------------------ | --------------------------------------------------------- |
| `GCP_SA_KEY`       | 위 `key.json` **파일 전체 내용**(JSON 그대로 붙여넣기)    |
| `GEMINI_API_KEY`   | Gemini API 키                                             |

> 보안: 등록 후 로컬의 `key.json`은 삭제하세요 (`rm key.json`).

---

## 3. 배포 실행

- `main`에 푸시하면 자동으로 빌드·배포됩니다.
- 수동 실행도 가능: 저장소 → **Actions → Deploy to Cloud Run → Run workflow**.
- 완료되면 워크플로 로그 마지막의 **service URL**이 실제 서비스 주소입니다.

---

## 커스터마이징

- **서비스 이름/리전**: `.github/workflows/deploy.yml`의 `env.SERVICE`, `env.REGION` 수정.
  (리전을 바꾸면 위 사전 설정의 `REGION`도 동일하게 맞추세요.)
- **추가 환경변수**(예: `APP_URL`): 배포 단계의 `--set-env-vars`에
  `,APP_URL=https://...` 형식으로 덧붙이면 됩니다.
- **시크릿을 Secret Manager로 관리**하려면 `--set-env-vars` 대신
  `--set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"`를 사용하세요.

## 로컬 도커 테스트(선택)

```bash
docker build -t orb-ean .
docker run -p 8080:8080 -e GEMINI_API_KEY=... orb-ean
# http://localhost:8080
```
