# Git路径设置与故障排除

## 检查Git安装路径

Git默认安装路径通常为：
- Windows：`C:\Program Files\Git\bin` 或 `C:\Program Files (x86)\Git\bin`
- macOS：`/usr/local/bin/git`
- Linux：`/usr/bin/git`

## Windows系统修复方法

### 方法1：重新启动命令行窗口

Git安装后，需要重新启动命令行窗口才能识别git命令。

### 方法2：手动添加Git到环境变量

1. 右键点击「此电脑」→「属性」→「高级系统设置」→「环境变量」
2. 在「系统变量」中找到「Path」，双击打开
3. 点击「新建」，添加Git的安装路径（如：`C:\Program Files\Git\bin`）
4. 点击「确定」保存更改
5. 重新打开命令行窗口，输入`git --version`验证

### 方法3：使用Git Bash

Git安装时会同时安装Git Bash，您可以直接使用Git Bash来执行Git命令：
1. 点击开始菜单，搜索并打开「Git Bash」
2. 在Git Bash中执行Git命令

## 验证Git安装

安装并设置完成后，在命令行输入：

```bash
git --version
```

如果显示Git版本信息（如：git version 2.40.0.windows.1），则表示安装成功。

## 重新同步项目

确认Git可用后，重新执行同步命令：

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/zhoushubill/rwxgj.git
git push -u origin master
```

## 注意事项

- 首次推送时需要输入GitHub账号和密码
- 如果使用GitHub个人访问令牌（Token），请在密码输入框中粘贴Token
- 确保您有该仓库的写入权限

## 其他帮助

如果仍然遇到问题，请参考：
- Git官方文档：https://git-scm.com/doc
- GitHub帮助中心：https://help.github.com/

您也可以直接使用Git Bash来执行所有Git命令，这样可以避免环境变量问题。