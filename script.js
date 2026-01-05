// 任务数据管理
class TaskManager {
    constructor() {
        this.tasks = [];
        this.uploadedImages = [];
        this.currentTaskIndex = 0;
        this.timer = null;
        this.timeoutTimer = null; // 超时计时器
        this.alarmTimer = null; // 闹钟响铃计时器
        this.isPaused = false;
        this.isTimeout = false; // 标记是否已超时
        this.startTime = null;
        this.elapsedTime = 0;
        this.taskResults = [];
        this.defaultTaskTimes = {
            "跳绳": 20,
            "课外阅读": 5,
            "数学计算": 10,
            "成语积累": 10,
            "预习语文": 15,
            "识记生字词": 10,
            "随机指读": 5,
            "读一读": 5,
            "书空生字词": 10
        };
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTaskList();
    }

    bindEvents() {
        // 图片上传事件
        document.getElementById('imageUpload').addEventListener('change', (e) => this.handleImageUpload(e));
        
        // 识别按钮事件
        document.getElementById('recognizeBtn').addEventListener('click', () => this.recognizeTasks());
        
        // 添加任务事件
        document.getElementById('addTaskBtn').addEventListener('click', () => this.addCustomTask());
        
        // 开始任务事件
        document.getElementById('startBtn').addEventListener('click', () => this.startTasks());
        
        // 计时器控制事件
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseTimer());
        document.getElementById('resumeBtn').addEventListener('click', () => this.resumeTimer());
        document.getElementById('completeBtn').addEventListener('click', () => this.completeTask());
        document.getElementById('skipBtn').addEventListener('click', () => this.skipTask());
        
        // 超时提示关闭事件
        document.getElementById('closeTimeoutModal').addEventListener('click', () => this.closeTimeoutModal());
        
        // 超时模态框中的完成任务按钮事件
        document.getElementById('modalCompleteBtn').addEventListener('click', () => this.completeTask());
        
        // 编辑任务模态框事件
        document.getElementById('saveEditBtn').addEventListener('click', () => this.saveEditTask());
        document.getElementById('cancelEditBtn').addEventListener('click', () => this.closeEditModal());
    }

    // 处理图片上传
    handleImageUpload(event) {
        const files = event.target.files;
        if (files.length === 0) return;
        
        // 将文件转换为URL并显示预览
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageUrl = e.target.result;
                const imageId = Date.now() + Math.random().toString(36).substr(2, 9);
                
                // 保存到上传图片数组
                this.uploadedImages.push({
                    id: imageId,
                    file: file,
                    url: imageUrl
                });
                
                // 显示预览
                this.displayImagePreview(imageId, imageUrl);
            };
            reader.readAsDataURL(file);
        });
        
        // 显示识别按钮
        document.getElementById('recognizeBtn').classList.remove('hidden');
        
        // 清空文件输入，允许再次选择相同的文件
        event.target.value = '';
    }
    
    // 显示图片预览
    displayImagePreview(imageId, imageUrl) {
        const previewContainer = document.getElementById('imagePreview');
        
        const previewElement = document.createElement('div');
        previewElement.className = 'preview-image';
        previewElement.dataset.id = imageId;
        
        previewElement.innerHTML = `
            <img src="${imageUrl}" alt="上传的任务图片">
            <button class="remove-image" onclick="taskManager.removeImage('${imageId}')">×</button>
        `;
        
        previewContainer.appendChild(previewElement);
    }
    
    // 移除图片
    removeImage(imageId) {
        // 从数组中移除
        this.uploadedImages = this.uploadedImages.filter(img => img.id !== imageId);
        
        // 从DOM中移除
        const previewElement = document.querySelector(`[data-id="${imageId}"]`);
        if (previewElement) {
            previewElement.remove();
        }
        
        // 如果没有图片，隐藏识别按钮
        if (this.uploadedImages.length === 0) {
            document.getElementById('recognizeBtn').classList.add('hidden');
        }
    }
    
    // 识别任务
    recognizeTasks() {
        if (this.uploadedImages.length === 0) {
            alert('请先上传图片！');
            return;
        }
        
        const recognizeBtn = document.getElementById('recognizeBtn');
        recognizeBtn.disabled = true;
        recognizeBtn.textContent = '🔍 识别中...';
        
        // 从上传的图片中提取文件
        const files = this.uploadedImages.map(img => img.file);
        
        // 使用豆包API进行识别
        this.callDoubaoOCR(files, () => {
            recognizeBtn.disabled = false;
            recognizeBtn.textContent = '🔍 识别任务';
        });
    }
    
    // 模拟OCR识别（用于演示）
    simulateOCR(files, callback) {
        setTimeout(() => {
            // 模拟识别结果
            const mockRecognizedTasks = [
                { name: "跳绳", time: this.defaultTaskTimes["跳绳"] },
                { name: "课外阅读", time: this.defaultTaskTimes["课外阅读"] },
                { name: "数学计算", time: this.defaultTaskTimes["数学计算"] },
                { name: "成语积累", time: this.defaultTaskTimes["成语积累"] }
            ];
            
            // 添加识别到的任务
            mockRecognizedTasks.forEach(task => {
                this.addTask(task.name, task.time);
            });
            
            alert(`已识别到 ${mockRecognizedTasks.length} 个任务！`);
            
            // 调用回调函数恢复按钮状态
            if (callback) callback();
        }, 1000);
    }
    
    // 使用豆包API进行图片识别和任务提取（根据用户提供的API示例）
    callDoubaoOCR(files, callback) {
        // 从用户提供的API示例中提取的关键信息
        const apiEndpoint = 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
        const model = 'doubao-seed-1-6-flash-250828';
        const apiKey = 'a49f899a-0613-4634-a347-f53187fd0acf'; // 用户提供的API密钥
        
        const promises = Array.from(files).map(file => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    // 将图片转换为Base64格式
                    const base64Image = e.target.result;
                    
                    // 构建豆包API请求体
                    const requestBody = {
                        model: model,
                        messages: [
                            {
                                content: [
                                    {
                                        image_url: {
                                            url: base64Image // 直接使用DataURL作为图片URL
                                        },
                                        type: "image_url"
                                    },
                                    {
                                        text: "请识别图片中的每日学习任务，格式为：任务名称,时长（分钟），每个任务一行。例如：跳绳,20",
                                        type: "text"
                                    }
                                ],
                                role: "user"
                            }
                        ]
                    };
                    
                    // 调用豆包API
                    fetch(apiEndpoint, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${apiKey}`
                        },
                        body: JSON.stringify(requestBody)
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.choices && data.choices[0].message.content) {
                            const content = data.choices[0].message.content;
                            // 解析豆包返回的任务列表
                            const tasks = this.parseDoubaoResponse(content);
                            resolve(tasks);
                        } else {
                            resolve([]);
                        }
                    })
                    .catch(error => {
                        console.error('豆包API调用失败：', error);
                        resolve([]);
                    });
                };
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        });
        
        // 处理所有图片识别结果
        Promise.all(promises)
            .then(results => {
                // 合并所有识别到的任务
                const allTasks = results.flat();
                
                // 添加识别到的任务
                allTasks.forEach(task => {
                    this.addTask(task.name, task.time);
                });
                
                alert(`已识别到 ${allTasks.length} 个任务！`);
                
                // 调用回调函数恢复按钮状态
                if (callback) callback();
            })
            .catch(error => {
                console.error('任务识别失败：', error);
                alert('图片识别失败，请稍后重试');
                // 失败时回退到模拟识别
                this.simulateOCR(files);
                
                // 调用回调函数恢复按钮状态
                if (callback) callback();
            });
    }
    
    // 解析豆包返回的响应
    parseDoubaoResponse(content) {
        const tasks = [];
        
        // 按行分割响应内容
        const lines = content.split('\n');
        
        lines.forEach(line => {
            // 移除行首的数字、符号等，只保留任务信息
            const cleanedLine = line.replace(/^\s*\d*[.、]\s*/, '').trim();
            
            if (cleanedLine) {
                // 尝试从行中提取任务名称和时长
                const taskInfo = this.extractTaskFromLine(cleanedLine);
                if (taskInfo) {
                    tasks.push(taskInfo);
                }
            }
        });
        
        return tasks;
    }
    
    // 从单行文本中提取任务和时长
    extractTaskFromLine(line) {
        // 匹配格式：任务名称,时长（可以有或没有分钟字样）
        const commaMatch = line.match(/(.*),\s*(\d+)\s*(?:分钟|分)?/);
        if (commaMatch) {
            return {
                name: commaMatch[1].trim(),
                time: parseInt(commaMatch[2])
            };
        }
        
        // 匹配格式：任务名称 时长（可以有或没有分钟字样）
        const spaceMatch = line.match(/(.*)\s+(\d+)\s*(?:分钟|分)?/);
        if (spaceMatch) {
            return {
                name: spaceMatch[1].trim(),
                time: parseInt(spaceMatch[2])
            };
        }
        
        // 只匹配任务名称，使用默认时长
        const nameOnlyMatch = line.match(/(.*)/);
        if (nameOnlyMatch && nameOnlyMatch[1].trim()) {
            const taskName = nameOnlyMatch[1].trim();
            return {
                name: taskName,
                time: this.defaultTaskTimes[taskName] || 10 // 使用默认时长或10分钟
            };
        }
        
        return null;
    }

    // 添加自定义任务
    addCustomTask() {
        const nameInput = document.getElementById('taskName');
        const timeInput = document.getElementById('taskTime');
        
        const name = nameInput.value.trim();
        const time = parseInt(timeInput.value) || 1;
        
        if (!name) {
            alert('请输入任务名称！');
            return;
        }
        
        this.addTask(name, time);
        
        // 清空输入框
        nameInput.value = '';
        timeInput.value = '';
    }

    // 添加任务
    addTask(name, time) {
        this.tasks.push({
            id: Date.now(),
            name: name,
            time: time,
            completed: false,
            actualTime: 0
        });
        this.renderTaskList();
    }

    // 编辑任务
    editTask(id, newName, newTime) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.name = newName;
            task.time = newTime;
            this.renderTaskList();
        }
    }

    // 删除任务
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.renderTaskList();
    }

    // 移动任务位置
    moveTask(id, direction) {
        const index = this.tasks.findIndex(t => t.id === id);
        if (index === -1) return;
        
        if (direction === 'up' && index > 0) {
            [this.tasks[index], this.tasks[index - 1]] = [this.tasks[index - 1], this.tasks[index]];
        } else if (direction === 'down' && index < this.tasks.length - 1) {
            [this.tasks[index], this.tasks[index + 1]] = [this.tasks[index + 1], this.tasks[index]];
        }
        
        this.renderTaskList();
    }

    // 更新任务总体完成情况预览
    updateTaskSummary() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const pendingTasks = totalTasks - completedTasks;
        const totalExpectedTime = this.tasks.reduce((sum, task) => sum + task.time, 0);
        
        // 更新DOM
        document.getElementById('totalTasks').textContent = totalTasks;
        document.getElementById('completedTasks').textContent = completedTasks;
        document.getElementById('pendingTasks').textContent = pendingTasks;
        document.getElementById('totalExpectedTime').textContent = `${totalExpectedTime}分钟`;
    }
    
    // 渲染任务列表
    renderTaskList() {
        const taskListElement = document.getElementById('taskList');
        taskListElement.innerHTML = '';
        
        if (this.tasks.length === 0) {
            taskListElement.innerHTML = '<div style="text-align: center; color: #666; padding: 20px;">暂无任务，上传图片或添加自定义任务吧！</div>';
        } else {
            this.tasks.forEach((task, index) => {
                const taskElement = document.createElement('div');
                taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
                taskElement.dataset.id = task.id;
                
                taskElement.innerHTML = `
                    <div class="task-order">${index + 1}</div>
                    <div class="task-info">
                        <div class="task-name">${task.name}</div>
                        <div class="task-time">预计时长：${task.time}分钟</div>
                    </div>
                    <div class="task-controls">
                        <button class="move-up-btn" onclick="taskManager.moveTask(${task.id}, 'up')">↑</button>
                        <button class="move-down-btn" onclick="taskManager.moveTask(${task.id}, 'down')">↓</button>
                        <button class="edit-btn" onclick="taskManager.showEditForm(${task.id})">✏️</button>
                        <button class="delete-btn" onclick="taskManager.deleteTask(${task.id})">🗑️</button>
                    </div>
                `;
                
                taskListElement.appendChild(taskElement);
            });
        }
        
        // 更新任务总体完成情况预览
        this.updateTaskSummary();
    }

    // 显示编辑表单（使用模态框）
    showEditForm(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        // 填充表单数据
        document.getElementById('editTaskId').value = id;
        document.getElementById('editTaskName').value = task.name;
        document.getElementById('editTaskTime').value = task.time;
        
        // 显示模态框
        document.getElementById('editModal').classList.remove('hidden');
    }
    
    // 保存编辑后的任务
    saveEditTask() {
        const id = parseInt(document.getElementById('editTaskId').value);
        const newName = document.getElementById('editTaskName').value.trim();
        const newTime = parseInt(document.getElementById('editTaskTime').value);
        
        // 验证输入
        if (!newName) {
            alert('请输入任务名称');
            return;
        }
        
        if (isNaN(newTime) || newTime < 1) {
            alert('请输入有效的时长（至少1分钟）');
            return;
        }
        
        // 保存修改
        this.editTask(id, newName, newTime);
        
        // 关闭模态框
        this.closeEditModal();
    }
    
    // 关闭编辑模态框
    closeEditModal() {
        document.getElementById('editModal').classList.add('hidden');
    }

    // 开始任务序列
    startTasks() {
        if (this.tasks.length === 0) {
            alert('请先添加任务！');
            return;
        }
        
        this.currentTaskIndex = 0;
        this.taskResults = [];
        this.isPaused = false;
        this.elapsedTime = 0;
        this.startTime = null;
        
        // 隐藏任务列表和控制按钮，显示计时器
        document.querySelector('.task-list-section').classList.add('hidden');
        document.querySelector('.control-section').classList.add('hidden');
        document.getElementById('timerSection').classList.remove('hidden');
        
        this.startCurrentTask();
    }

    // 开始当前任务
    startCurrentTask() {
        if (this.currentTaskIndex >= this.tasks.length) {
            this.showResults();
            return;
        }
        
        const currentTask = this.tasks[this.currentTaskIndex];
        document.getElementById('currentTaskName').textContent = `当前任务：${currentTask.name}`;
        document.getElementById('taskStatus').textContent = '正在进行...';
        
        this.isPaused = false;
        this.elapsedTime = 0;
        this.startTime = Date.now();
        this.updateTimerDisplay();
        
        // 启动计时器
        this.timer = setInterval(() => {
            if (!this.isPaused) {
                this.elapsedTime = Date.now() - this.startTime;
                this.updateTimerDisplay();
                
                // 检查是否超时
                const taskTimeMs = currentTask.time * 60 * 1000;
                if (this.elapsedTime > taskTimeMs && !this.isTimeout) {
                    this.showTimeoutModal();
                }
            }
        }, 1000);
    }

    // 更新计时器显示
    updateTimerDisplay() {
        const currentTask = this.tasks[this.currentTaskIndex];
        if (!currentTask) return;
        
        const taskTimeMs = currentTask.time * 60 * 1000;
        let remainingTime = taskTimeMs - this.elapsedTime;
        let isOverdue = false;
        
        // 如果超时，显示超时时间
        if (remainingTime <= 0) {
            isOverdue = true;
            remainingTime = -remainingTime;
        }
        
        const minutes = Math.floor(remainingTime / 60000);
        const seconds = Math.floor((remainingTime % 60000) / 1000);
        
        // 设置不同的颜色来区分正常倒计时和超时
        const timerElement = document.getElementById('timer');
        if (isOverdue) {
            timerElement.style.color = '#ff6b6b'; // 超时显示红色
            timerElement.textContent = `+${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        } else {
            timerElement.style.color = '#ff6b6b'; // 保持原有的颜色
            timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    // 暂停计时器
    pauseTimer() {
        this.isPaused = true;
        clearInterval(this.timer);
        document.getElementById('pauseBtn').classList.add('hidden');
        document.getElementById('resumeBtn').classList.remove('hidden');
        document.getElementById('taskStatus').textContent = '已暂停';
    }

    // 继续计时器
    resumeTimer() {
        this.isPaused = false;
        this.startTime = Date.now() - this.elapsedTime;
        this.startCurrentTask();
        document.getElementById('pauseBtn').classList.remove('hidden');
        document.getElementById('resumeBtn').classList.add('hidden');
        document.getElementById('taskStatus').textContent = '继续进行...';
    }

    // 完成任务
    completeTask() {
        clearInterval(this.timer);
        
        // 清理超时相关的计时器和状态
        if (this.timeoutTimer) {
            clearInterval(this.timeoutTimer);
            this.timeoutTimer = null;
        }
        if (this.alarmTimer) {
            clearTimeout(this.alarmTimer);
            this.alarmTimer = null;
            this.stopAlarmSound();
        }
        this.isTimeout = false;
        
        // 关闭超时模态框（如果打开）
        document.getElementById('timeoutModal').classList.add('hidden');
        
        const currentTask = this.tasks[this.currentTaskIndex];
        currentTask.completed = true;
        currentTask.actualTime = this.elapsedTime;
        
        // 记录任务结果
        this.taskResults.push({
            name: currentTask.name,
            expectedTime: currentTask.time,
            actualTime: this.elapsedTime,
            completed: true
        });
        
        // 更新任务状态
        document.getElementById('taskStatus').textContent = `已完成，用时 ${this.formatTime(this.elapsedTime)}`;
        
        // 播放完成提示音（模拟）
        this.playNotification();
        
        // 准备下一个任务
        this.currentTaskIndex++;
        this.elapsedTime = 0;
        this.startTime = null;
        
        // 延迟开始下一个任务
        setTimeout(() => {
            if (this.currentTaskIndex < this.tasks.length) {
                this.startCurrentTask();
            } else {
                this.showResults();
            }
        }, 1500);
    }

    // 跳过任务
    skipTask() {
        if (confirm('确定要跳过这个任务吗？')) {
            clearInterval(this.timer);
            
            // 清理超时相关的计时器和状态
            if (this.timeoutTimer) {
                clearInterval(this.timeoutTimer);
                this.timeoutTimer = null;
            }
            if (this.alarmTimer) {
                clearTimeout(this.alarmTimer);
                this.alarmTimer = null;
                this.stopAlarmSound();
            }
            this.isTimeout = false;
            
            // 关闭超时模态框（如果打开）
            document.getElementById('timeoutModal').classList.add('hidden');
            
            const currentTask = this.tasks[this.currentTaskIndex];
            
            // 记录跳过的任务
            this.taskResults.push({
                id: currentTask.id,
                name: currentTask.name,
                expectedTime: currentTask.time,
                actualTime: 0,
                completed: false
            });
            
            // 将跳过的任务移到任务列表末尾
            this.tasks.splice(this.currentTaskIndex, 1);
            this.tasks.push(currentTask);
            
            // 检查是否所有任务都已经被处理过（完成或跳过）
            const allTasksProcessed = this.taskResults.length >= this.tasks.length;
            
            if (allTasksProcessed) {
                // 如果所有任务都已经被处理，直接显示结果
                this.elapsedTime = 0;
                this.startTime = null;
                this.showResults();
            } else {
                // 准备下一个任务
                this.elapsedTime = 0;
                this.startTime = null;
                this.startCurrentTask();
            }
        }
    }

    // 显示超时提示
    showTimeoutModal() {
        if (this.isTimeout) return; // 防止重复弹出
        this.isTimeout = true;
        
        // 显示超时模态框
        const timeoutModal = document.getElementById('timeoutModal');
        timeoutModal.classList.remove('hidden');
        
        // 开始超时计时
        const timeoutTimeEl = document.getElementById('timeoutTime');
        let overtimeSeconds = 0;
        this.timeoutTimer = setInterval(() => {
            overtimeSeconds++;
            const minutes = Math.floor(overtimeSeconds / 60).toString().padStart(2, '0');
            const seconds = (overtimeSeconds % 60).toString().padStart(2, '0');
            timeoutTimeEl.textContent = `${minutes}:${seconds}`;
        }, 1000);
        
        // 播放闹钟声音，10秒后停止
        this.playAlarmSound();
        this.alarmTimer = setTimeout(() => {
            this.stopAlarmSound();
        }, 10000);
    }

    // 关闭超时提示
    closeTimeoutModal() {
        // 隐藏模态框
        document.getElementById('timeoutModal').classList.add('hidden');
        
        // 清理计时器
        if (this.timeoutTimer) {
            clearInterval(this.timeoutTimer);
            this.timeoutTimer = null;
        }
        
        // 重置超时状态
        this.isTimeout = false;
    }

    // 停止闹钟声音
    stopAlarmSound() {
        // 实际项目中可以使用Web Audio API或HTML5 Audio停止声音
        console.log('停止超时闹钟音');
    }

    // 显示完成结果
    showResults() {
        // 隐藏计时器区域，显示结果区域
        document.getElementById('timerSection').classList.add('hidden');
        document.getElementById('resultSection').classList.remove('hidden');
        
        const resultDetails = document.getElementById('resultDetails');
        resultDetails.innerHTML = '';
        
        let totalTime = 0;
        let completedCount = 0;
        
        this.taskResults.forEach((result, index) => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            
            const status = result.completed ? '✅' : '⏭️';
            const timeDisplay = result.completed ? this.formatTime(result.actualTime) : '未完成';
            
            resultItem.innerHTML = `${index + 1}. ${result.name} - ${status} ${timeDisplay}`;
            resultDetails.appendChild(resultItem);
            
            if (result.completed) {
                totalTime += result.actualTime;
                completedCount++;
            }
        });
        
        // 添加总计信息
        const totalItem = document.createElement('div');
        totalItem.className = 'result-item';
        totalItem.innerHTML = `总计：完成 ${completedCount}/${this.taskResults.length} 个任务，总用时 ${this.formatTime(totalTime)}`;
        resultDetails.appendChild(totalItem);
    }

    // 格式化时间显示
    formatTime(ms) {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        return `${minutes}分${seconds}秒`;
    }

    // 播放提示音（模拟）
    playNotification() {
        // 实际项目中可以使用Web Audio API或HTML5 Audio
        console.log('播放完成提示音');
    }

    // 播放闹钟声音（模拟）
    playAlarmSound() {
        // 实际项目中可以使用Web Audio API或HTML5 Audio
        console.log('播放超时闹钟音');
    }
}

// 初始化应用
const taskManager = new TaskManager();

// 辅助函数：生成随机任务（用于测试）
function generateTestTasks() {
    const testTasks = [
        "跳绳",
        "课外阅读",
        "数学计算",
        "成语积累",
        "预习语文"
    ];
    
    testTasks.forEach(taskName => {
        taskManager.addTask(taskName, taskManager.defaultTaskTimes[taskName] || 10);
    });
}

// 移除默认测试任务生成，避免任务重复

// 防止页面被意外刷新
window.addEventListener('beforeunload', (e) => {
    if (taskManager.tasks.length > 0) {
        e.preventDefault();
        e.returnValue = '确定要离开吗？当前任务数据可能会丢失。';
    }
});

// 添加触摸事件支持（平板友好）
let touchStartX = 0;
let touchEndX = 0;

function handleTouchStart(e) {
    touchStartX = e.changedTouches[0].screenX;
}

function handleTouchEnd(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
}

function handleSwipeGesture() {
    const swipeThreshold = 50;
    const swipeDistance = touchEndX - touchStartX;
    
    if (Math.abs(swipeDistance) > swipeThreshold) {
        if (swipeDistance > 0) {
            // 向右滑动 - 可以添加返回上一步等功能
            console.log('向右滑动');
        } else {
            // 向左滑动 - 可以添加快速完成等功能
            console.log('向左滑动');
        }
    }
}

// 为可交互元素添加触摸事件
document.addEventListener('touchstart', handleTouchStart, false);
document.addEventListener('touchend', handleTouchEnd, false);