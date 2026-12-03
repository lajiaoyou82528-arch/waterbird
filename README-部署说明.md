# 水鸟定位 · 网页版部署说明

这个目录就是可以在 iPhone 上用的完整版本。**不需要装 APK，不需要上架**，用 Safari 打开一个 https 网址，再「添加到主屏幕」，桌面上就会出现一个和 App 一样的图标。

```
waterbird-pwa/
├── index.html            主程序（单文件，已修 iOS 兼容问题）
├── manifest.json         应用名 / 图标 / 启动方式
├── sw.js                 离线缓存（野外无网也能开）
├── icon-192.png          图标
├── icon-512.png          图标
├── icon-1024.png         图标（将来上架 App Store 要用）
├── apple-touch-icon.png  iOS 主屏图标
└── .nojekyll             给 GitHub Pages 用，别删
```

---

## 一、三分钟部署（选一种）

### 方式 A：GitHub Desktop 发布（最省事，本地仓库已建好）

这个目录已经是 git 仓库、也提交好了，你只需要把它推上去：

1. 打开 **GitHub Desktop** → 菜单 `File → Add local repository…`；
2. 选这个文件夹（`waterbird-pwa`），点 Add；
3. 右上角点 **Publish repository**；
4. **把「Keep this code private」的勾去掉**（私有仓库的 Pages 要付费），点 Publish；
5. 去网页版仓库 → **Settings → Pages** → Source 选 `Deploy from a branch`，分支 `main`，目录 `/ (root)`，Save；
6. 等 1 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

> 第 4 步的勾一定要去掉，否则 Pages 打不开。

### 方式 B：网页手动上传（不想装客户端就用这个）

1. 登录 GitHub，新建仓库，选 **Public**；
2. 把本目录**里面**的文件上传到仓库根目录（不要把 `waterbird-pwa` 这一层也传上去，`.nojekyll` 也要传）；
3. 后面同方式 A 的第 5、6 步。

### 方式 C：Netlify Drop（1 分钟，免注册，适合先试）

把 `水鸟定位-网页版.zip` 或整个文件夹拖到 `app.netlify.com/drop`，立刻得到一个 https 网址。缺点是随机域名、长期使用需要注册认领。

### 方式 D：腾讯云 / 阿里云 静态托管

需要已备案的域名，适合以后正式对外。个人快速验证阶段不必折腾。

---

## 二、iPhone 上怎么"安装"

1. **必须用 Safari 打开**那个 https 网址（微信、夸克、百度 App 的内置浏览器都没有这个功能，这也是之前装不上的直接原因）；
2. 点底部「分享」按钮 → 往下找 **「添加到主屏幕」**；
3. 名字保持「水鸟定位」，点「添加」；
4. 桌面出现图标，点开是全屏运行，没有地址栏，和 App 一样。

安卓同理：Chrome 打开 → 菜单 → 「安装应用」。

---

## 三、为什么一定要 https

iOS 的安全策略：只有在 **https（或 localhost）** 下，网页才能调用

- 定位（`navigator.geolocation`）
- 相机 / 相册
- 剪贴板
- 离线缓存（Service Worker）

用 `http://` 或直接把 html 文件传到手机里打开，这些能力**全部静默失效**，表现就是「定位失败」「复制没反应」。页面底部会自动弹一条黄色提示条提醒这件事。

---

## 四、以后怎么更新

改完 `index.html` 后，把 `sw.js` 第一行的

```js
const CACHE = 'waterbird-v2';
```

版本号 +1（改成 `v3`、`v4`…），再重新上传。用户下次联网打开时会自动换成新版；不改版本号的话，老用户会一直用缓存里的旧版。

---

## 五、这一版相对原 APK 改了什么

| 问题 | 原状态 | 现在 |
|---|---|---|
| 剪贴板 | 非 https 下 `navigator.clipboard` 不存在，点「复制」直接报错、按钮无反应 | 有 `execCommand` 兜底，任何环境都能复制 |
| 上报跳转 | `await` 之后才 `window.open`，iOS 判定无手势，**弹窗被拦截** | 先同步开窗再复制，跳转不再丢 |
| 拍照/选图 | `capture="environment"` 强制调相机，**选不了相册里的热成像照片** | 去掉 capture，iOS 会给出「照片图库 / 拍照 / 选取文件」 |
| 主屏图标 | 没有 `apple-touch-icon`，加到桌面是网页截图 | 有正式图标 |
| 离线 | 没有 Service Worker，断网白屏 | 已缓存，断网可开（实测与联网渲染逐像素一致） |
| 环境提示 | 非 https 下静默失效，看不出原因 | 底部黄条明确提示 |

---

## 六、已知限制

- iOS 上的网页版**不能后台定位**，锁屏或切后台会停；野外作业请保持前台；
- 「分享直达」（从相册分享照片直接进 App）是安卓 Chrome 的能力，iOS 不支持；
- 定位精度取决于手机 GPS，林下或阴天会变差，双站交会的 ±2 m 是几何精度，不含 GPS 本身误差。
