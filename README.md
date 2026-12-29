# 🎂 birthday_card

QQ邮箱生日邮件风格的离线生日贺卡（零依赖贺卡（HTML + CSS + JS 三文件），图片全部内嵌，支持暗黑模式（跟随系统））。

## 在线预览
https://laixinquan.github.io/birthday_card/

## 冬至贺卡（dongzhi/）
https://laixinquan.github.io/birthday_card/dongzhi/

面向所有人的冬至祝福页（不绑定任何名字，不加 `#名字` 参数）：
- 雪夜横幅（圆月、雪屋、梅枝、一碗热汤圆）
- 九九消寒图：九朵梅花 × 九瓣，点一瓣染一瓣，共 81 瓣，染满后「九九尽 · 春归来」
- 「点亮冬至」：Web Audio 合成原创五声音阶古筝曲，飘落 🥟🍡❄️ 与放飞暖灯祝福
- 右上角太阳/月亮滑块一键切换深浅色（与 laixinquan.github.io 共用 localStorage 的 `hst-theme`）
- 常年飘雪 canvas、星尘拖尾、移动端适配

## 新春贺卡（xinchun/）
https://laixinquan.github.io/birthday_card/xinchun/

面向所有人的新春祝福页（不绑定任何名字，不加 `#名字` 参数）：
- 红火夜景横幅（烟花、春/福灯笼、屋檐、梅枝，2027.02.06 丁未羊年）
- 点亮花灯：八盏灯笼一字一福（新·春·大·吉·万·事·如·意），点一盏亮一盏，八盏全亮放烟花
- 「点亮新春」：Web Audio 合成原创五声音阶《新春》（扬琴/古筝 + 堂鼓 + 锣），飘落 🧧🏮🧨 与放飞孔明灯祝福
- 右上角太阳/月亮滑块一键切换深浅色（与 laixinquan.github.io 共用 localStorage 的 `hst-theme`）
- 金粉 canvas、星屑拖尾、移动端适配

## 元旦贺卡（yuandan/）
https://laixinquan.github.io/birthday_card/yuandan/

面向所有人的 New Year 祝福页（不绑定任何名字，不加 `#名字` 参数）：
- 跨年午夜横幅（星空、烟花、零点时钟、城市灯火，Happy New Year · 2027.01.01；横幅烟花会缓慢呼吸旋转）
- 跨年倒数：实时倒计到 2027-01-01 00:00，零点后自动变成「2027 已到，新年快乐！」
- 点亮烟花：点一下卡片里的夜空，就在指尖炸开一朵粒子烟花（牡丹 / 圆环 / 心形 / 五角星 / 垂柳 / 双色环轮番登场，带“砰”的礼花声），放满九朵「满堂彩」；无人点击时夜空也会自己零星绽放
- 「点亮新年」：Web Audio 合成原创三拍子《Happy New Year》（钟琴 + 低音和弦 + 零点四声钟），飘落 🎆✨🎉 与放飞许愿星光，全屏烟花改为带光晕拖尾的多造型粒子（牡丹/圆环/心形/五角星/垂柳/双色环）
- 右上角太阳/月亮滑块一键切换深浅色（白昼蓝 / 跨年午夜），与 laixinquan.github.io 共用 `hst-theme`
- 星屑 canvas、星屑拖尾、移动端适配

## 定制祝福对象的名字
在链接后加 `#名字` 或 `?name=名字`：
- https://laixinquan.github.io/birthday_card/#小明
- https://laixinquan.github.io/birthday_card/?name=小明

## 功能
- 层叠式 CSS 生日蛋糕 + 四层花瓣火焰，点击蜡烛可吹灭
- Web Audio 合成生日歌（主旋律 + 高低八度和声）
- 彩带雨、气球放飞、流星与烛光粒子（canvas）
- 许愿孔明灯、开花动画、鼠标星尘拖尾
- 移动端适配

— QB Mail · by LAIXINQB —