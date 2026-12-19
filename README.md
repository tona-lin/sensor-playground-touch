# Sensory Playground 完整工程

双击根目录 index.html 即可离线使用新版。仅发布静态网站时只需部署这个文件，避免公开整个工程。

## 修改和构建
frontend/shell.html 包含外层界面、音频和交互逻辑。boxes.html 是首页，breathing.html 是呼吸，rhythm.html 是释放。样式和脚本内嵌在各自页面中。
在本目录运行 python3 build.py（Python 3.9+、Node.js 18+），重建 index.html、backend/worker/game.html 和 backend/dist，并校验 Worker。

## 后台
backend/worker/index.js 提供首页和 POST /counts 接口。backend/drizzle 是数据库迁移，首次使用空库时执行 0000_counts.sql 并将 D1 数据库绑定为 DB。backend/dist/server/index.js 是构建产物。部署时按托管平台要求配置项目标识。
新版保留离线行为，不加载旧版 patterns.js，不主动上报统计。未包含线上数据库记录或登录凭证。GitHub Pages 仅支持静态前端。


## 验证
构建后使用 Node.js 22.13+ 运行 node test.mjs，在内存 SQLite 中验证首页、迁移与统计接口。
