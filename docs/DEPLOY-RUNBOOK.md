# verygist 单机部署与自动发布操作手册

本手册面向「**单台 Linux 服务器 + Docker Compose + 内置 Caddy + GitHub Actions 自动发布**」的上线场景。拉取本仓库代码后，按步骤逐项执行即可从零完成建站、HTTPS 证书签发、接入自动部署，以及日常备份与回滚。

- 更详细的配置项说明见 [.env.example](../.env.example) 与 [SELFHOST.md](../SELFHOST.md)。
- 多副本高可用（外置 Postgres + 对象存储 + OIDC）架构见 [DEPLOY.md](../DEPLOY.md)。

---

## 1. 整体部署逻辑与自动发布链路

整个系统由 **GitHub 侧（构建与触发）** 和 **部署机侧（运行与持久化）** 两部分组成：

```text
开发者合并 PR 到 main
        │
        ▼
[GitHub Actions: CI] (.github/workflows/ci.yml)
  typecheck + lint + unit tests + Postgres 集成 + CLI + Docker E2E
        │ 全部通过后自动触发 (workflow_run)
        ▼
[GitHub Actions: Deploy] (.github/workflows/deploy.yml)
  ├─ Job 1: publish-image
  │    构建镜像并推送到 GHCR：
  │    - ghcr.io/eastdogzhou/verygist:main
  │    - ghcr.io/eastdogzhou/verygist:sha-<7位提交号>
  │
  └─ Job 2: deploy (environment: production)
       ├─ 若未配置 DEPLOY_HOST/USER/SSH_KEY → 安全跳过远程部署（仅发镜像）
       ├─ 使用临时 GITHUB_TOKEN 通过 stdin 让服务器 docker login ghcr.io
       ├─ SSH 登录部署机，在 $DEPLOY_PATH 执行：
       │    git fetch --prune origin main
       │    git checkout main && git pull --ff-only origin main
       │    make pull          # 拉取最新 :main 镜像
       │    make up            # 先跑 make doctor，再重建 app 并等待健康检查（最长 120s）
       ├─ 退出时自动 docker logout ghcr.io（不在服务器留存长期 GHCR 令牌）
       └─ 若配置了 DEPLOY_PUBLIC_URL → 轮询探活 /, /welcome, /api/auth/me 均返回 HTTP 200
```

### 部署机上的容器与数据布局

`make up` 会根据 `.env` 中哪些项留空、哪些项开启，自动组合 `docker-compose.yml` 与 `compose/*.yml`：

| 容器名 | 启用条件 | 说明 | 持久化目录 |
| --- | --- | --- | --- |
| `verygist` | 始终启用 | Next.js 应用主进程，监听 `127.0.0.1:4300`（不直接暴露公网） | `./data`（未配 S3 时存放上传文件） |
| `verygist-postgres` | `.env` 中 `ARTIFACT_DATABASE_URL` 留空 | 内置 PostgreSQL 18，仅绑定 `127.0.0.1:55432` | `./pgdata` |
| `verygist-caddy` | `ARTIFACT_WITH_CADDY=on` | 反向代理 + 自动签发/续期 Let's Encrypt HTTPS 证书，占用 `80`/`443` | `./caddy`（证书缓存，丢失可重签） |
| `verygist-gotenberg` | `ARTIFACT_WITH_GOTENBERG=on`（可选） | Office（docx/pptx/xlsx）转 PDF 在线预览，约占 1 GB 内存 | 无状态 |

> **关键设计原则**：所有运行配置都在部署机本地的 `.env`（已被 `.gitignore` 忽略），数据都在 `./data` 和 `./pgdata`。代码仓库保持干净，每次自动部署只做 `git pull --ff-only`、`make pull`、`make up`，不会覆盖你的 `.env` 和数据。

---

## 2. 上线前准备清单

开始操作前确认以下 4 项：

1. **Linux 服务器**
   - 系统：Ubuntu 24.04 LTS 或 Debian 12（x86_64 架构；若使用 ARM64，需在 GitHub Variables 设置 `DEPLOY_PLATFORMS=linux/arm64`）。
   - 配置建议：2 vCPU / 4 GB RAM / 40 GB SSD 起步（不开 Gotenberg 时 2 GB RAM 也可运行；开启 Gotenberg 建议 4 GB+）。
   - 地域提示：若域名未做中国大陆 ICP 备案，请选非大陆节点（如香港、新加坡、东京等）。
   - 安全组 / 云防火墙放通入站端口：`22/tcp`（SSH）、`80/tcp`（ACME HTTP 验证与跳 HTTPS）、`443/tcp`、`443/udp`（HTTPS / HTTP3）。**不要**对外放通 `4300` 和 `55432`。
2. **域名与 DNS（以 Cloudflare 为例）**
   - 准备好你的上线域名（下文用 `<your-domain>` 表示，例如 `verygist.example.com`）。
   - 确认 DNS 托管生效（例如 Cloudflare 控制台可管理该域名的解析记录）。
3. **身份登录方案（公网必选其一）**
   - **方案 A（推荐）：OIDC 登录（`ARTIFACT_CREATE_POLICY=login`）**——支持 Google OAuth（最快，免费免审核）或自建 Logto / Authentik / Keycloak。需提前在 IdP 回调白名单里原样登记：`https://<your-domain>/api/auth/callback`（详见 [DEPLOY.md 1.3 节](../DEPLOY.md#13-register-the-oidc-application-at-the-idp)）。
   - **方案 B（试跑期过渡）：管理员 Token（`ARTIFACT_CREATE_POLICY=token`）**——无需配 OIDC，只有携带 `PUBLISH_API_TOKEN` 的 CLI / MCP / 脚本可发布（网页拖放上传会返回 401，但公开分享链接和 `/welcome` 正常访问）。
   - 公网部署**切勿**将 `ARTIFACT_CREATE_POLICY` 保持为 `open`，否则任何访客都可以向你的服务器上传 HTML。
4. **GitHub 仓库管理员权限**
   - 用于在仓库 **Settings → Environments → `production`** 中写入自动部署 Secrets。

---

## 3. Step 1：初始化服务器基础环境

以 `root` 或具备 `sudo` 权限的账号登录服务器，执行以下步骤。

### 3.1 安装依赖工具与 Docker

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git make ufw

# 安装官方 Docker Engine + Compose v2 插件（要求 Docker 24+、Compose 2.24+）
curl -fsSL https://get.docker.com | sudo sh

# 验证版本
docker --version
docker compose version
```

### 3.2 创建专用部署用户（推荐）

建议为 GitHub Actions 与日常维护创建独立用户 `deploy`，避免在 GitHub Secrets 中放 `root` 私钥：

```bash
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG docker deploy

# 创建部署目录并赋权
sudo mkdir -p /opt/verygist
sudo chown deploy:deploy /opt/verygist
```

### 3.3 配置本机防火墙（UFW）

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
sudo ufw --force enable
sudo ufw status
```

---

## 4. Step 2：拉取代码并配置 `.env`

切换到 `deploy` 用户并克隆代码（`git clone` 会自带本手册及全部部署脚本）：

```bash
sudo -iu deploy
git clone https://github.com/eastdogzhou/verygist.git /opt/verygist
cd /opt/verygist
cp .env.example .env
```

编辑 `/opt/verygist/.env`（注意：`.env` **必须**使用 LF 换行、等号两边**无空格**、不要写 `KEY= # 注释` 形式的行内注释、值里若有字面量 `$` 须写成 `$$`、数字类配置只写纯数字字节数）。

### 模板 A：公网生产推荐配置（内置 Postgres + 内置 Caddy + OIDC 登录）

```ini
# ── 1. 访问地址与镜像 ──────────────────────────────────────
ARTIFACT_PUBLIC_URL=https://<your-domain>
ARTIFACT_BASE_PATH=
ARTIFACT_IMAGE=ghcr.io/eastdogzhou/verygist:main
ARTIFACT_DEFAULT_VISIBILITY=private

# ── 2. 内置 Caddy 自动 HTTPS ────────────────────────────────
ARTIFACT_WITH_CADDY=on
ARTIFACT_DOMAIN=<your-domain>

# ── 3. 内置 PostgreSQL 18（密码留空，make doctor 会自动生成并回写）──
POSTGRES_PASSWORD=
POSTGRES_DATA_PATH=./pgdata
POSTGRES_PORT=55432
ARTIFACT_DATABASE_URL=

# ── 4. 登录与权限（以 Google OIDC 为例；也可换 Logto/Authentik 等）──
ARTIFACT_CREATE_POLICY=login
ARTIFACT_OIDC_ISSUER=https://accounts.google.com
ARTIFACT_OIDC_CLIENT_ID=<你的-client-id>.apps.googleusercontent.com
ARTIFACT_OIDC_CLIENT_SECRET=<你的-client-secret>
ARTIFACT_ADMIN_EMAILS=<你的管理员邮箱>

# ── 5. 可选能力 ────────────────────────────────────────────
# 如需支持 docx/pptx/xlsx 在线预览，把下面改为 on（约增加 1GB 内存占用）
ARTIFACT_WITH_GOTENBERG=off

# ── 6. 公网安全限额建议（纯数字字节数）─────────────────────
ARTIFACT_RATE_LIMIT=on
ARTIFACT_QUOTA_SITES_PER_USER=200
ARTIFACT_QUOTA_BYTES_PER_USER=5368709120
ARTIFACT_MAX_BYTES=104857600
```

### 模板 B：先跑通上线、稍后再接 OIDC（Token 模式）

如果你希望先把站点和自动部署跑通，再慢慢配 OIDC，把第 4 段替换成下面三行即可：

```ini
ARTIFACT_CREATE_POLICY=token
# 用 `openssl rand -base64 32` 生成强随机串（去掉特殊字符或不含 $）
PUBLISH_API_TOKEN=<强随机管理员令牌>
```

> 后续切回 OIDC 时，在 `.env` 填好 `ARTIFACT_OIDC_*`、将 `ARTIFACT_CREATE_POLICY` 改为 `login`、清空 `PUBLISH_API_TOKEN`（或保留仅作脚本管理员凭证），然后执行 `make up` 即可生效。

### 可选：接入对象存储（S3 / 腾讯云 COS / Cloudflare R2 / MinIO）

默认上传文件落盘到 `./data`。若改用对象存储，准备一个**全新空桶**并在 `.env` 填入：

```ini
ARTIFACT_S3_ENDPOINT=https://<s3-or-cos-endpoint>
ARTIFACT_S3_BUCKET=<bucket-name>
ARTIFACT_S3_ACCESS_KEY_ID=<access-key>
ARTIFACT_S3_SECRET_ACCESS_KEY=<secret-key>
ARTIFACT_S3_REGION=<region>
ARTIFACT_S3_FORCE_PATH_STYLE=false
```

注意：对象存储子账号除读写删对象外，**必须**授予 `ListBucket`（`ListObjectsV2`）、`HeadObject`、`CopyObject` 权限；修改任何 `ARTIFACT_S3_*` 后需执行 `make restart`。

---

## 5. Step 3：配置 DNS、首次启动与验收

### 5.1 先配置 Cloudflare DNS（首次签证书前建议灰云）

1. 在 Cloudflare 给 `<your-domain>` 添加 `A` 记录，指向服务器公网 IP。
2. **首次启动时先设为 `DNS only`（灰云）**，确保 Let's Encrypt 的 HTTP-01 验证能直达服务器 80/443 端口由 Caddy 签发证书。

验证 DNS 已生效：

```bash
dig +short A <your-domain>
# 应返回你的服务器公网 IP
```

### 5.2 预检并首次启动

在部署机的 `/opt/verygist` 目录（`deploy` 用户）执行：

```bash
cd /opt/verygist

# 1. 运行预检（若 POSTGRES_PASSWORD 为空会自动生成并回写 .env）
make doctor

# 2. 拉取 GHCR 上的最新 main 镜像（当前为公开包，无需 docker login）
make pull

# 3. 启动全部容器并等待 verygist 健康检查通过（最长 120s）
make up
```

看到输出 `[runtime]` 日志与 `The app is at http://127.0.0.1:4300 (public URL: https://<your-domain>)` 即表示容器组已就绪。

> **重要提醒**：`make doctor` 自动回写 `POSTGRES_PASSWORD` 后，密码会在首次初始化 `./pgdata` 时写入数据库。**以后切勿直接修改 `.env` 里的 `POSTGRES_PASSWORD`**，否则应用会连不上库（如需改密，先 `make psql` 执行 `ALTER ROLE artifact_hub PASSWORD '...'`，再改 `.env` 并 `make restart`）。

### 5.3 验证公网 HTTPS 与核心路由

在任意能上网的机器执行：

```bash
BASE="https://<your-domain>"

curl -sS -o /dev/null -w "home:      %{http_code}\n" "$BASE/"
curl -sS -o /dev/null -w "welcome:   %{http_code}\n" "$BASE/welcome"
curl -sS -o /dev/null -w "auth/me:   %{http_code}\n" "$BASE/api/auth/me"
curl -sS "$BASE/for-agents.md" | grep -m1 'Base URL'
```

预期结果：

- `home`、`welcome`、`auth/me` 全部返回 `200`；
- `/for-agents.md` 中的 `Base URL` 是你的真实域名 `https://<your-domain>`。

若使用 Cloudflare，此时可按需把 DNS 记录切回 **Proxied（橙云）**，并在 Cloudflare 的 **SSL/TLS → Overview** 中选择 **Full (strict)**（切勿选 Flexible，否则会触发重定向循环）。

---

## 6. Step 4：接通 GitHub Actions 自动部署

完成首次手工启动后，配置一次 SSH 密钥与 GitHub Environment，之后每次往 `main` 合并 PR 都会全自动部署。

### 6.1 生成专用部署 SSH 密钥

可以在本地电脑或部署机上生成一对专门用于 CI 的 ed25519 密钥（**不要设 passphrase**）：

```bash
ssh-keygen -t ed25519 -C "github-actions-verygist-deploy" -f verygist_deploy_key -N ""
```

将公钥 `verygist_deploy_key.pub` 追加到部署机 `deploy` 用户的 `~/.ssh/authorized_keys`：

```bash
# 在部署机以 deploy 用户执行
mkdir -p ~/.ssh && chmod 700 ~/.ssh
cat >> ~/.ssh/authorized_keys <<'EOF'
<粘贴 verygist_deploy_key.pub 的一整行内容>
EOF
chmod 600 ~/.ssh/authorized_keys
```

获取服务器主机指纹（用于 `DEPLOY_KNOWN_HOSTS`，防止中间人攻击）：

```bash
ssh-keyscan -p 22 <服务器公网IP>
```

### 6.2 在 GitHub 配置 `production` 环境 Secrets 与 Variables

打开仓库 **Settings → Environments → `production`**（若尚未创建，先新建名为 `production` 的 Environment），添加以下配置：

| 名称 | 类型 | 必填 | 填写值 |
| --- | --- | --- | --- |
| `DEPLOY_HOST` | Secret | 是 | 服务器公网 IP（或直连管理域名，**不要**填被 Cloudflare 橙云代理的域名，因为 Cloudflare 默认不代理 22 端口） |
| `DEPLOY_USER` | Secret | 是 | `deploy` |
| `DEPLOY_SSH_KEY` | Secret | 是 | `verygist_deploy_key` 的完整私钥内容（含 `BEGIN/END OPENSSH PRIVATE KEY`） |
| `DEPLOY_KNOWN_HOSTS` | Secret | 推荐 | 上一步 `ssh-keyscan` 的完整输出 |
| `DEPLOY_PATH` | Variable | 否 | `/opt/verygist`（默认值即 `/opt/verygist`） |
| `DEPLOY_PORT` | Variable | 否 | `22`（若改了 SSH 端口则填写实际端口） |
| `DEPLOY_PUBLIC_URL` | Variable | 推荐 | `https://<your-domain>`（部署完成后自动探活 `/`, `/welcome`, `/api/auth/me`） |
| `DEPLOY_PLATFORMS` | Variable | 否 | 默认 `linux/amd64`；仅当部署机为 ARM64 时设为 `linux/arm64` |

配置完成后，删掉本地临时生成的私钥文件 `verygist_deploy_key`。

### 6.3 首次端到端演练

1. 打开 GitHub 仓库 **Actions → Deploy → Run workflow**，保持 `skip_deploy` 为未勾选，点击运行。
2. 等待两个 Job 全部变绿：
   - `publish main image to GHCR`：构建并推送最新 `:main` 与 `sha-<7>` 镜像；
   - `deploy over SSH`：SSH 登录部署机拉取镜像重启，并在 Job Summary 中打印：
     ```text
     Deployment verified
     - https://<your-domain>/ → HTTP 200
     - https://<your-domain>/welcome → HTTP 200
     - https://<your-domain>/api/auth/me → HTTP 200
     ```
3. 之后所有合入 `main` 的变更，都会在 `CI` 全部通过后自动执行同一套发布流程。

---

## 7. Step 5：日常运维、备份与回滚

以下操作均在部署机 `/opt/verygist` 目录（`deploy` 用户）执行：

### 7.1 常用运维命令

```bash
make ps          # 查看容器运行状态与健康状态
make logs        # 跟踪 verygist 应用日志（最近 200 行）
make doctor      # 检查 .env 与端口/存储配置
make restart     # 修改 .env 后仅重建 app 容器
make down        # 停止全部容器（保留 ./data 与 ./pgdata）
make psql        # 打开内置 Postgres 命令行
```

### 7.2 定时备份（强烈建议上线当天配好）

`make backup` 会将数据库（`pg_dump -Fc`）和本地文件目录打包到 `/opt/verygist/backups/<timestamp>/`：

```bash
# 手动测试一次备份
make backup
ls -lh backups/
```

添加到 `deploy` 用户的 crontab（每天凌晨 03:30 备份，并保留最近 14 天）：

```bash
crontab -e
```

加入：

```cron
30 3 * * * cd /opt/verygist && make backup >> /opt/verygist/backups/cron.log 2>&1 && find /opt/verygist/backups -mindepth 1 -maxdepth 1 -type d -mtime +14 -exec rm -rf {} +
```

> 建议再用 `rclone` / 对象存储同步将 `/opt/verygist/backups/` 定期复制到异地，防止单机磁盘故障。

从备份恢复：

```bash
make restore FROM=backups/<timestamp>
```

### 7.3 版本回滚

每次发布都会同时推送不可变标签 `ghcr.io/eastdogzhou/verygist:sha-<7位提交号>`。若新版本出现线上异常：

1. 在 GitHub **Packages → verygist** 或 `git log` 找到上一个正常版本的 7 位提交号 `<prev-sha>`。
2. 在部署机临时指定旧镜像拉取并启动：
   ```bash
   cd /opt/verygist
   # 将 .env 中的 ARTIFACT_IMAGE 临时改为 ghcr.io/eastdogzhou/verygist:sha-<prev-sha>
   make pull && make up
   ```
3. 在 GitHub 侧 revert 问题提交合入 `main`，再把 `.env` 改回 `ARTIFACT_IMAGE=ghcr.io/eastdogzhou/verygist:main` 恢复自动跟踪。

---

## 8. 常见故障速查

| 现象 | 常见原因 | 排查与修复 |
| --- | --- | --- |
| 自动部署 SSH 报错 `Connection timed out` | `DEPLOY_HOST` 填了被 Cloudflare 橙云代理的域名，或安全组未放行 22 端口 | `DEPLOY_HOST` 改填服务器公网 IP；检查云安全组和 `ufw` |
| 自动部署 SSH 报错 `Permission denied (publickey)` | 公钥未写入 `deploy` 用户 `~/.ssh/authorized_keys`，或权限过宽 | 确认 `~/.ssh` 权限 `700`、`authorized_keys` 权限 `600`，且私钥与公钥成对 |
| 自动部署在 `git pull --ff-only` 失败 | 部署机 `/opt/verygist` 曾手工改过被 Git 追踪的文件 | 登录部署机执行 `git status` / `git diff` 清理本地改动（`.env` 不受影响） |
| Caddy 无法签发证书 / HTTPS 打不开 | 80/443 未放通、被 Nginx 等占用，或首次签发前 Cloudflare 已开橙云 | `docker logs verygist-caddy` 看具体 ACME 报错；先灰云签通证书再开橙云 + Full (strict) |
| 访问出现 `ERR_TOO_MANY_REDIRECTS` | Cloudflare SSL/TLS 模式设成了 `Flexible`（回源走 HTTP，Caddy 又 301 到 HTTPS） | 在 Cloudflare 将 SSL/TLS 改为 `Full (strict)` |
| 点击登录跳转 IdP 后直接报 `400` | IdP 回调白名单未原样登记 `https://<your-domain>/api/auth/callback` | 核对 IdP 回调 URL 与 `.env` 中的 `ARTIFACT_PUBLIC_URL`（不能带末尾 `/`） |
| 网页拖放上传返回 `401` | `.env` 设了 `ARTIFACT_CREATE_POLICY=token` 或仅设置了 `PUBLISH_API_TOKEN` | 网页上传需改为 `ARTIFACT_CREATE_POLICY=login` 并配置 OIDC |
| `make up` 报 `.env` 语法错误 | `.env` 含 Windows CRLF、`KEY= # 注释` 或未转义的 `$` | 执行 `make doctor` 按提示行号修正 |
| `make up` 报 Postgres 认证失败 | 初始化 `./pgdata` 后修改了 `.env` 里的 `POSTGRES_PASSWORD` | 改回原密码，或通过 `make psql` 修改数据库角色密码后再同步 `.env` |
