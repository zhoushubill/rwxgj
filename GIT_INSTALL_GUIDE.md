# Git安装与配置指南

## 安装Git

### Windows系统

1. 下载Git安装包：https://git-scm.com/download/win
2. 运行安装程序，使用默认配置即可（所有选项保持默认）
3. 安装完成后，打开命令提示符或PowerShell，输入`git --version`验证安装是否成功

### macOS系统

1. 方法1：通过Homebrew安装（推荐）
   ```bash
   brew install git
   ```

2. 方法2：直接下载安装包
   - 下载地址：https://git-scm.com/download/mac
   - 运行安装程序，使用默认配置

### Linux系统

1. Ubuntu/Debian：
   ```bash
   sudo apt-get update
   sudo apt-get install git
   ```

2. CentOS/RHEL：
   ```bash
   sudo yum install git
   ```

3. Fedora：
   ```bash
   sudo dnf install git
   ```

## 配置Git

安装完成后，配置用户名和邮箱：

```bash
git config --global user.name "Your GitHub Username"
git config --global user.email "your-email@example.com"
```

## 后续步骤

安装完成后，请按照README_GITHUB.md中的步骤执行：
1. 创建GitHub仓库
2. 初始化本地Git仓库
3. 添加文件到暂存区
4. 提交文件
5. 关联远程仓库
6. 推送文件到GitHub

如果您需要更详细的帮助，请参考README_GITHUB.md文件。