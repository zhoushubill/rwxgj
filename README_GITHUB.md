# GitHub仓库上传指南

本指南将帮助您将任务打卡应用上传到GitHub仓库，方便版本管理和分享。

## 准备工作

### 1. 安装Git

如果您的电脑还没有安装Git，请先下载安装：
- 下载地址：https://git-scm.com/downloads
- 安装时使用默认配置即可

### 2. 创建GitHub账号

如果您还没有GitHub账号：
1. 访问：https://github.com/join
2. 注册一个GitHub账号
3. 验证邮箱并登录

## 创建GitHub仓库

### 1. 新建仓库

1. 登录GitHub后，点击右上角的「+」按钮，选择「New repository」
2. 填写仓库信息：
   - **Repository name**：输入仓库名称（如：task-manager）
   - **Description**：可选，添加仓库描述
   - **Visibility**：选择「Public」（公开）或「Private」（私有）
   - **Initialize this repository with**：不勾选任何选项（保持空仓库）
3. 点击「Create repository」按钮创建仓库

### 2. 获取仓库地址

创建成功后，复制仓库的Git地址（HTTPS或SSH）：
- HTTPS地址示例：`https://github.com/your-username/task-manager.git`
- SSH地址示例：`git@github.com:your-username/task-manager.git`

## 上传项目到GitHub

### 1. 初始化Git仓库

在项目文件夹中打开命令行或终端：

```bash
# 进入项目文件夹
cd d:\BCFILE\RWDK

# 初始化Git仓库
git init
```

### 2. 配置Git用户信息

```bash
# 配置用户名
git config user.name "your-github-username"

# 配置邮箱（与GitHub账号绑定的邮箱）
git config user.email "your-email@example.com"
```

### 3. 添加文件到暂存区

```bash
# 添加所有文件到暂存区
git add .

# 或者添加特定文件
git add index.html script.js style.css
```

### 4. 提交文件

```bash
# 提交文件并添加提交信息
git commit -m "Initial commit: 小朋友任务打卡应用"
```

### 5. 关联远程仓库

```bash
# 关联GitHub仓库（替换为您的仓库地址）
git remote add origin https://github.com/your-username/task-manager.git
```

### 6. 推送文件到GitHub

```bash
# 推送master分支到远程仓库
git push -u origin master
```

**首次推送时**，会提示输入GitHub账号和密码或令牌（Token）：
- 如果使用HTTPS地址，需要输入GitHub账号密码或Personal Access Token
- 如果使用SSH地址，需要配置SSH密钥（推荐）

## 使用Personal Access Token（推荐）

GitHub现在推荐使用Personal Access Token代替密码：

1. 登录GitHub，进入「Settings」→「Developer settings」→「Personal access tokens」
2. 点击「Generate new token」
3. 设置Token名称，勾选「repo」权限
4. 点击「Generate token」
5. 复制生成的Token，保存好（只显示一次）

推送时，在密码输入框中粘贴此Token即可。

## 常见问题解决

### 1. 推送失败：Permission denied

- 检查是否输入了正确的GitHub账号和Token
- 确认仓库的访问权限
- 如果使用SSH，检查SSH密钥是否配置正确

### 2. 推送失败：fatal: remote origin already exists

```bash
# 删除已存在的远程仓库关联
git remote remove origin

# 重新关联仓库
git remote add origin your-repository-url
```

### 3. 中文文件名乱码

```bash
# 配置Git支持中文文件名
git config core.quotepath false
```

### 4. 忽略特定文件

创建`.gitignore`文件，添加不需要上传的文件：

```bash
# 创建.gitignore文件
touch .gitignore
```

在`.gitignore`中添加：
```
# 操作系统文件
.DS_Store
Thumbs.db

# 编辑器文件
.vscode/
.idea/
*.swp
*.swo
*~

# 临时文件
*.tmp
*.temp

# 日志文件
*.log
```

## 后续操作

### 查看仓库状态

```bash
git status
```

### 添加新文件并推送

```bash
git add new-file.html
git commit -m "Add new file"
git push
```

### 更新本地仓库

```bash
git pull
```

## 完成

恭喜！您已成功将任务打卡应用上传到GitHub仓库。现在您可以：
- 在GitHub上查看和管理您的项目
- 与他人分享您的项目
- 进行版本控制和协作开发

如果您需要更多帮助，请参考GitHub官方文档：https://docs.github.com/