/* ==========================================================================
   Nebula — 中英双语文案
   用法：元素加 data-i18n="key"，切换时自动替换文本
   ========================================================================== */

window.NebulaI18N = (function () {
  "use strict";

  var DICT = {
    zh: {
      "meta.title": "Nebula — 向未知出发",
      "meta.desc": "Nebula 是一款从零自研的轻量应用，帮你在灵感闪现的瞬间把它变成现实。代码开源，欢迎共建。",

      "nav.features": "特性",
      "nav.repo": "开源",
      "nav.contact": "联系",

      "theme.light": "浅色模式",
      "theme.dark": "深色模式",
      "theme.system": "跟随系统",

      "hero.announce": "Nebula 1.0.0 正式发布 · 灵感收件箱 + 全局快速捕获",
      "hero.title": "向未知出发",
      "hero.sub": "一款从零自研的轻量应用，帮你在灵感闪现的瞬间，把它变成现实。",
      "hero.action1.title": "下载 Nebula",
      "hero.action1.desc": "Windows 10 / 11 · 64 位",
      "hero.action2.title": "GitHub 源码",
      "hero.action2.desc": "开源共建，欢迎 Star 与 PR",
      "hero.mirror": "国内下载慢？走加速镜像",
      "hero.scroll": "向下滚动",

      "features.eyebrow": "CORE FEATURES",
      "features.title": "为速度与纯粹而生",
      "features.sub": "不做多余的堆砌，只把每一步打磨到顺滑。",

      "f1.title": "全局捕获",
      "f1.desc": "在任意窗口按 Ctrl + Shift + Space，想法落地不超过一秒。",
      "f2.title": "本地优先",
      "f2.desc": "数据保存在本机 SQLite，不上传、不联网，隐私由你掌控。",
      "f3.title": "命令面板",
      "f3.desc": "Ctrl + K 唤出命令面板，键盘操作贯穿始终，手不离键。",
      "f4.title": "液态玻璃",
      "f4.desc": "真实背景模糊与镜片高光，深浅色与跟随系统随你切换。",

      "repo.eyebrow": "OPEN SOURCE",
      "repo.title": "代码公开，一起打磨",
      "repo.sub": "Nebula 的核心仓库托管在 GitHub，欢迎提交 Issue 与 Pull Request，或者点个 Star 支持一下。",
      "repo.btn": "前往 GitHub 仓库",
      "repo.desc": "已接入我的真实仓库。",
      "repo.stars": "Stars",
      "repo.forks": "Forks",
      "repo.issues": "Issues",
      "repo.activity": "近一年提交活跃度",
      "repo.live": "GitHub API 实时数据",
      "repo.offline": "等待接入真实仓库",
      "repo.updated": "最近更新",
      "repo.star": "Star",

      "footer.tagline": "向未知出发，把想法留在现实里。",
      "footer.col1": "产品",
      "footer.col2": "资源",
      "footer.col3": "联系",
      "footer.link.features": "功能特性",
      "footer.link.repo": "开源仓库",
      "footer.link.changelog": "更新日志",
      "footer.link.docs": "使用文档",
      "footer.link.issues": "问题反馈",
      "footer.link.github": "GitHub",
      "footer.link.wechat": "大学生练手项目",
      "footer.note": "做着玩儿的大佬不用管我",
      "footer.rights": "保留所有权利。",
      "footer.built": "Flutter 3.50 · Windows 桌面版"
    },

    en: {
      "meta.title": "Nebula — Into the Unknown",
      "meta.desc": "Nebula is a lightweight app built from scratch, turning moments of inspiration into something real. Open source and open to contributors.",

      "nav.features": "Features",
      "nav.repo": "Open Source",
      "nav.contact": "Contact",

      "theme.light": "Light mode",
      "theme.dark": "Dark mode",
      "theme.system": "Follow system",

      "hero.announce": "Nebula 1.0.0 is live · inbox plus global capture",
      "hero.title": "Into the Unknown",
      "hero.sub": "A lightweight app built from scratch — turning the moment of inspiration into something real.",
      "hero.action1.title": "Download Nebula",
      "hero.action1.desc": "Windows 10 / 11 · 64-bit",
      "hero.action2.title": "Source on GitHub",
      "hero.action2.desc": "Open source · Stars and PRs welcome",
      "hero.mirror": "Slow download? Use the mirror",
      "hero.scroll": "Scroll",

      "features.eyebrow": "CORE FEATURES",
      "features.title": "Built for speed and clarity",
      "features.sub": "No feature bloat — just every step polished until it feels effortless.",

      "f1.title": "Global capture",
      "f1.desc": "Hit Ctrl + Shift + Space anywhere — ideas land in under a second.",
      "f2.title": "Local-first",
      "f2.desc": "Stored in a local SQLite file. No upload, no network, no tracking.",
      "f3.title": "Command palette",
      "f3.desc": "Ctrl + K opens the palette. Keyboard-first from start to finish.",
      "f4.title": "Liquid glass",
      "f4.desc": "Real backdrop blur and lens highlights, in light, dark or system.",

      "repo.eyebrow": "OPEN SOURCE",
      "repo.title": "Open code, shared craft",
      "repo.sub": "The core repository lives on GitHub. Issues, pull requests and stars are all welcome.",
      "repo.btn": "Go to GitHub",
      "repo.desc": "Placeholder: set owner / repo at the top of js/main.js to connect your real repository.",
      "repo.stars": "Stars",
      "repo.forks": "Forks",
      "repo.issues": "Issues",
      "repo.activity": "Commit activity · last 12 months",
      "repo.live": "Live GitHub API",
      "repo.offline": "Waiting for a real repository",
      "repo.updated": "Updated",
      "repo.star": "Star",

      "footer.tagline": "Toward the unknown — leaving ideas in the real world.",
      "footer.col1": "Product",
      "footer.col2": "Resources",
      "footer.col3": "Contact",
      "footer.link.features": "Features",
      "footer.link.repo": "Repository",
      "footer.link.changelog": "Changelog",
      "footer.link.docs": "Documentation",
      "footer.link.issues": "Report an issue",
      "footer.link.github": "GitHub",
      "footer.link.wechat": "Student practice project",
      "footer.note": "Just for fun, no need to reach out",
      "footer.rights": "All rights reserved.",
      "footer.built": "Flutter 3.50 · Windows desktop"
    }
  };

  var current = "zh";

  function t(key) {
    var table = DICT[current] || DICT.zh;
    return typeof table[key] === "string" ? table[key] : key;
  }

  function apply(lang) {
    current = DICT[lang] ? lang : "zh";

    document.documentElement.lang = current === "zh" ? "zh-CN" : "en";
    document.title = t("meta.title");

    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("meta.desc"));

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      var label = t(el.getAttribute("data-i18n-title"));
      el.setAttribute("title", label);
      el.setAttribute("aria-label", label);
    });

    document.dispatchEvent(new CustomEvent("nebula:langchange", { detail: { lang: current } }));
    return current;
  }

  return {
    apply: apply,
    t: t,
    get lang() {
      return current;
    }
  };
})();
