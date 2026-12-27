# NanoFun 品牌文件

![NanoFun](./nanofun.svg)

NanoFun Games、NanoFun Classics、H5 导航、会员页面、Windows 下载入口和宣发物料共用官网的黄色手柄与星光。字标统一写作 **NanoFun**。Games、Classics 是栏目文字。游戏自身的标题与图标保留各自设计。

## 复用方式

- 使用 `nanofun.svg` 的原始矢量图。保留手柄的倾角、星光、十字键、按键颜色和棕色轮廓。不要重画、拉伸、换色或用字母替换。
- 网页将 `nanofun.svg` 和 `nanofun.css` 同步到项目的 `brand/`，使用以下标记。纯图标场景直接使用 SVG。浅底移除 `data-surface="dark"`。深浅背景只切换文字颜色。
- 窄屏优先隐藏栏目名，保留图标与 NanoFun 字标。图标和其他控件之间至少留四分之一图标宽度。
- 在本地打开 `index.html` 查看深浅背景。网站标签页和手机桌面沿用仓库中的 `docs/favicon.svg` 和 `docs/assets/nanofun.png`，两者都是同一手柄。
- 变更品牌时先由品牌所有者确认，再统一更新主文件和使用方。业务页面不维护另一套图标路径或字体规则。

```html
<link rel="stylesheet" href="brand/nanofun.css">
<a class="nf-logo" data-surface="dark" href="./" aria-label="NanoFun Classics 首页"><img src="brand/nanofun.svg" width="54" height="48" alt="">NanoFun<span class="nf-section">Classics</span></a>
```

图形直接取自官网 [swipe.js](../docs/swipe.js) 的 `nf-brand` 图标。使用同一份源文件，页面不再内联复制图形路径。

## NanoFun 创作者形象

<img src="./nanofun-avatar.jpg" alt="NanoFun 创作者头像" width="180" height="180">

网站介绍、会员支持区和宣传素材使用 [nanofun-avatar.jpg](./nanofun-avatar.jpg) 原图。保留深色长发、红色眼睛、金框眼镜、右侧金色 NANO 发夹和米白针织衫。网站以正方形等比例展示，可用 CSS 圆角。宣传图请从原图引用，避免覆盖眼镜与发夹。品牌导航继续使用手柄。
