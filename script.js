// 全局变量 - 用于跟踪登录状态
let loginAttempts = 0;         // 登录失败次数计数器
let loginLockoutTime = 0;      // 登录锁定结束时间戳（毫秒）

// 页面加载完成后执行的初始化函数
document.addEventListener('DOMContentLoaded', function() {
    // 检查用户登录状态，显示/隐藏对应导航链接
    checkLoginStatus();
    
    // 初始化登录/注册页面的表单和验证码
    initAuthPage();
    
    // 初始化个人信息页面的标签切换和表单提交
    initProfilePage();
    
    // 初始化首页的搜索功能和交互效果
    initHomePage();
});

// 初始化登录页面和注册页面
function initAuthPage() {
    // 检查当前页面是否有登录表单
    if (document.getElementById('login-form')) {
        // 初始化拖动滑块验证码
        initDragCaptcha();
        
        // 获取登录表单元素
        const loginFormElement = document.getElementById('login-form');
        if (loginFormElement) {
            // 监听表单提交事件
            loginFormElement.addEventListener('submit', function(e) {
                e.preventDefault();  // 阻止表单默认提交行为
                handleLogin();       // 处理登录逻辑
            });
        }
    }
    
    // 检查当前页面是否有注册表单
    if (document.getElementById('register-form')) {
        // 生成注册页面的图形验证码
        generateCaptcha('reg-captcha-image');
        
        // 获取刷新验证码按钮
        const refreshRegCaptchaBtn = document.getElementById('reg-captcha-refresh');
        if (refreshRegCaptchaBtn) {
            // 点击刷新验证码
            refreshRegCaptchaBtn.addEventListener('click', function() {
                generateCaptcha('reg-captcha-image');
            });
        }
        
        // 获取注册表单元素
        const registerFormElement = document.getElementById('register-form');
        if (registerFormElement) {
            // 监听注册表单提交事件
            registerFormElement.addEventListener('submit', function(e) {
                e.preventDefault();  // 阻止表单默认提交行为
                handleRegister();    // 处理注册逻辑
            });
        }
    }
}

// 初始化个人信息页面
function initProfilePage() {
    // 检查当前页面是否为个人中心页面
    if (document.getElementById('profile-info')) {
        // 加载并显示用户资料
        loadUserProfile();
        
        // 获取标签导航链接和标签内容
        const profileNavLinks = document.querySelectorAll('.profile-nav a');
        const profileTabs = document.querySelectorAll('.profile-tab');
        
        // 为每个导航链接添加点击事件
        profileNavLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();  // 阻止默认跳转行为
                
                // 移除所有导航链接的活动状态
                profileNavLinks.forEach(item => {
                    item.parentElement.classList.remove('active');
                });
                
                // 为当前点击的链接添加活动状态
                this.parentElement.classList.add('active');
                
                // 隐藏所有标签内容
                profileTabs.forEach(tab => {
                    tab.style.display = 'none';
                });
                
                // 获取要显示的标签ID并显示
                const tabId = this.getAttribute('href').substring(1);
                document.getElementById(tabId).style.display = 'block';
            });
        });
        
        // 获取退出登录按钮
        const logoutBtn = document.getElementById('logout');
        if (logoutBtn) {
            // 添加退出登录事件监听
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                handleLogout();  // 处理退出登录
            });
        }
        
        // 获取个人资料表单
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            // 添加表单提交事件监听
            profileForm.addEventListener('submit', function(e) {
                e.preventDefault();
                handleProfileUpdate();  // 处理个人资料更新
            });
        }
        
        // 获取账户设置表单
        const accountForm = document.getElementById('account-form');
        if (accountForm) {
            // 添加表单提交事件监听
            accountForm.addEventListener('submit', function(e) {
                e.preventDefault();
                handlePasswordUpdate();  // 处理密码更新
            });
        }
    }
}

// 加载用户资料到页面
function loadUserProfile() {
    // 从localStorage获取当前登录用户名
    const loggedInUser = localStorage.getItem('loggedInUser');
    // 如果没有登录用户，直接返回
    if (!loggedInUser) {
        return;
    }
    
    // 从localStorage获取所有用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    // 获取当前登录用户的详细信息
    const userData = users[loggedInUser];
    
    // 如果用户数据存在
    if (userData) {
        // 更新侧边栏显示的用户名（优先使用自定义昵称）
        const userNameElement = document.getElementById('user-name');
        if (userNameElement) {
            userNameElement.textContent = userData.displayName || loggedInUser;
        }
        
        const fullNameInput = document.getElementById('full-name');
        const bioInput = document.getElementById('bio');
        
        if (fullNameInput) fullNameInput.value = userData.fullName || '';
        if (bioInput) bioInput.value = userData.bio || '';
        
        // 填充账户设置表单的用户名字段
        const usernameInput = document.getElementById('username');
        if (usernameInput) usernameInput.value = userData.displayName || '';
    }
}

// 初始化首页交互功能
function initHomePage() {
    // 平滑滚动功能 - 点击锚点链接时平滑滚动到目标位置
    const smoothLinks = document.querySelectorAll('a[href^="#"]');
    smoothLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();  // 阻止默认跳转行为
            const targetId = this.getAttribute('href');
            // 如果是"#"则不处理
            if (targetId === '#') return;
            
            // 获取目标元素
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // 平滑滚动到目标元素
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    
    // 搜索功能初始化
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    if (searchInput && searchBtn) {
        // 搜索按钮点击事件
        searchBtn.addEventListener('click', function() {
            performSearch();  // 执行搜索
        });
        
        // 回车键触发搜索
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();  // 执行搜索
            }
        });
    }
    
    // 查看更多按钮功能
    const loadMoreBtn = document.getElementById('load-more');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            // 获取所有隐藏的宠物卡片
            const hiddenCards = document.querySelectorAll('.pet-card.hidden');
            
            // 显示所有隐藏的卡片
            hiddenCards.forEach(card => {
                card.classList.remove('hidden');
            });
            
            // 隐藏"查看更多"按钮
            this.style.display = 'none';
        });
    }
}

// 检查登录状态并更新导航栏显示
function checkLoginStatus() {
    // 从localStorage获取当前登录用户名
    const loggedInUser = localStorage.getItem('loggedInUser');
    
    // 获取导航栏中的各个菜单项
    const loginItem = document.getElementById('login-item');     // 登录菜单项
    const registerItem = document.getElementById('register-item'); // 注册菜单项
    const profileItem = document.getElementById('profile-item');   // 个人中心菜单项
    const logoutItem = document.getElementById('logout-item');     // 退出登录菜单项
    
    // 如果用户已登录
    if (loggedInUser) {
        // 隐藏登录和注册菜单项
        if (loginItem) loginItem.style.display = 'none';
        if (registerItem) registerItem.style.display = 'none';
        // 显示个人中心和退出登录菜单项
        if (profileItem) profileItem.style.display = 'block';
        if (logoutItem) logoutItem.style.display = 'block';
    } else {
        // 如果用户未登录
        // 显示登录和注册菜单项
        if (loginItem) loginItem.style.display = 'block';
        if (registerItem) registerItem.style.display = 'block';
        // 隐藏个人中心和退出登录菜单项
        if (profileItem) profileItem.style.display = 'none';
        if (logoutItem) logoutItem.style.display = 'none';
    }
}

// 执行搜索功能
function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.trim();
    if (!searchTerm) return;
    
    // SQL注入检测
    const injectionResult = detectSQLInjection(searchTerm);
    
    if (!injectionResult.isSafe) {
        let warningMsg = '检测到潜在的SQL注入风险！\n\n检测到的风险：\n';
        injectionResult.detected.forEach(item => {
            warningMsg += `- ${item.name}: ${item.description}\n`;
        });
        warningMsg += '\n是否继续搜索？';
        
        if (!confirm(warningMsg)) {
            searchInput.style.borderColor = '#ff4444';
            setTimeout(() => {
                searchInput.style.borderColor = '';
            }, 2000);
            return;
        }
    }
    
    window.location.href = `search-results.html?q=${encodeURIComponent(searchTerm)}`;
}

// 生成图形验证码
function generateCaptcha(containerId) {
    // 获取验证码容器元素
    const container = document.getElementById(containerId);
    if (!container) return;
    
    // 获取canvas元素
    const canvas = container.querySelector('canvas');
    if (!canvas) return;
    
    // 获取canvas上下文
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 绘制灰色背景
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, width, height);
    
    // 生成4位随机验证码字符串
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let captcha = '';
    for (let i = 0; i < 4; i++) {
        captcha += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // 设置验证码字体样式
    ctx.font = '24px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 逐个绘制验证码字符（带随机位置和旋转）
    for (let i = 0; i < captcha.length; i++) {
        const x = (width / 4) * (i + 0.5);  // 字符水平位置
        const y = height / 2 + (Math.random() - 0.5) * 10;  // 字符垂直位置（带随机偏移）
        const rotation = (Math.random() - 0.5) * 0.5;  // 字符旋转角度
        
        ctx.save();           // 保存当前绘图状态
        ctx.translate(x, y);  // 移动到字符位置
        ctx.rotate(rotation); // 旋转字符
        ctx.fillText(captcha[i], 0, 0);  // 绘制字符
        ctx.restore();        // 恢复绘图状态
    }
    
    // 添加5条干扰线
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * width, Math.random() * height);
        ctx.lineTo(Math.random() * width, Math.random() * height);
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    
    // 添加50个干扰点
    for (let i = 0; i < 50; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * width, Math.random() * height, 1, 0, Math.PI * 2);
        ctx.fillStyle = '#ccc';
        ctx.fill();
    }
    
    // 将验证码存储到canvas的dataset属性中，供后续验证使用
    canvas.dataset.captcha = captcha;
}

// 处理用户登录
function handleLogin() {
    if (loginLockoutTime > Date.now()) {
        const remainingTime = Math.ceil((loginLockoutTime - Date.now()) / 1000);
        alert(`账户已被锁定，请 ${remainingTime} 秒后再试`);
        return;
    }
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const captcha = document.getElementById('captcha').value;
    
    if (!username || !password || !captcha) {
        alert('请填写所有必填字段');
        return;
    }
    
    // SQL注入检测
    const usernameResult = detectSQLInjection(username);
    const passwordResult = detectSQLInjection(password);
    
    if (!usernameResult.isSafe || !passwordResult.isSafe) {
        showSQLInjectionWarning();
        return;
    }
    
    if (captcha !== 'success') {
        alert('请完成拖动验证');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    // 验证用户名和密码是否正确
    if (users[username] && users[username].password === password) {
        // 登录成功
        alert('登录成功');
        // 重置登录失败次数计数器
        loginAttempts = 0;
        // 保存登录状态到localStorage
        localStorage.setItem('loggedInUser', username);
        // 跳转到个人中心页面
        window.location.href = 'profile.html';
    } else {
        // 登录失败
        loginAttempts++;  // 增加失败次数
        alert('用户名或密码错误');
        
        // 检查是否达到锁定条件（失败3次）
        if (loginAttempts >= 3) {
            // 设置5秒锁定时间
            loginLockoutTime = Date.now() + 5 * 1000;
            alert('登录失败次数过多，账户已被锁定5秒');
        }
    }
}

// 显示SQL注入警告
function showSQLInjectionWarning() {
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: linear-gradient(135deg, #ff4444 0%, #cc0000 100%);
        color: white;
        padding: 15px 20px;
        text-align: center;
        font-weight: bold;
        z-index: 9999;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        animation: slideDown 0.3s ease-out;
    `;
    warningDiv.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
            <span style="font-size: 18px;">⚠️</span>
            <span>检测到SQL注入攻击！请输入合法的用户名和密码</span>
        </div>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDown {
            from { transform: translateY(-100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(warningDiv);
    
    setTimeout(() => {
        warningDiv.style.animation = 'slideDown 0.3s ease-in reverse';
        setTimeout(() => {
            warningDiv.remove();
            style.remove();
        }, 300);
    }, 3000);
    
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    if (usernameInput) {
        usernameInput.style.borderColor = '#ff4444';
        usernameInput.style.boxShadow = '0 0 10px rgba(255, 68, 68, 0.5)';
    }
    if (passwordInput) {
        passwordInput.style.borderColor = '#ff4444';
        passwordInput.style.boxShadow = '0 0 10px rgba(255, 68, 68, 0.5)';
    }
    
    setTimeout(() => {
        if (usernameInput) {
            usernameInput.style.borderColor = '';
            usernameInput.style.boxShadow = '';
        }
        if (passwordInput) {
            passwordInput.style.borderColor = '';
            passwordInput.style.boxShadow = '';
        }
    }, 3000);
}

// 处理用户注册
function handleRegister() {
    // 获取用户输入的注册信息
    const username = document.getElementById('reg-username').value;           // 用户名
    const password = document.getElementById('reg-password').value;           // 密码
    const confirmPassword = document.getElementById('reg-confirm-password').value; // 确认密码
    const captcha = document.getElementById('reg-captcha').value;             // 验证码
    
    // 获取验证码图片元素
    const canvas = document.querySelector('#reg-captcha-image canvas');
    // 获取存储的正确验证码
    const storedCaptcha = canvas ? canvas.dataset.captcha : '';
    
    // 验证所有字段是否填写完整
    if (!username || !password || !confirmPassword || !captcha) {
        alert('请填写所有必填字段');
        return;
    }
    
    // 验证两次输入的密码是否一致
    if (password !== confirmPassword) {
        alert('两次输入的密码不一致');
        return;
    }
    
    // 验证验证码是否正确（不区分大小写）
    if (captcha.toUpperCase() !== storedCaptcha.toUpperCase()) {
        alert('验证码错误');
        // 刷新验证码
        generateCaptcha('reg-captcha-image');
        return;
    }
    
    // 从localStorage获取所有用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    
    // 检查用户名是否已存在
    if (users[username]) {
        alert('用户名已存在');
        return;
    }
    
    // 创建新用户数据
    users[username] = {
        password: password  // 存储密码（实际项目中应加密存储）
    };
    // 保存用户数据到localStorage
    localStorage.setItem('users', JSON.stringify(users));
    
    // 注册成功提示
    alert('注册成功！请登录');
    
    // 导出用户信息到文件（备份）
    exportUsersToFile();
    
    // 跳转到登录页面
    window.location.href = 'login.html';
}

// 导出用户信息到JSON文件
function exportUsersToFile() {
    // 从localStorage获取所有用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    // 将用户数据转换为格式化的JSON字符串
    const data = JSON.stringify(users, null, 2);
    // 创建Blob对象
    const blob = new Blob([data], { type: 'application/json' });
    // 创建下载URL
    const url = URL.createObjectURL(blob);
    
    // 创建临时下载链接
    const a = document.createElement('a');
    a.href = url;           // 设置下载链接
    a.download = 'users.json';  // 设置下载文件名
    document.body.appendChild(a);  // 添加到页面
    a.click();              // 触发点击下载
    document.body.removeChild(a);  // 移除临时元素
    URL.revokeObjectURL(url);  // 释放URL资源
}

// 从JSON文件导入用户信息
function importUsersFromFile() {
    // 创建文件选择输入框
    const input = document.createElement('input');
    input.type = 'file';           // 文件类型
    input.accept = '.json';        // 只接受JSON文件
    
    // 文件选择事件处理
    input.onchange = function(e) {
        const file = e.target.files[0];
        // 如果没有选择文件，直接返回
        if (!file) return;
        
        // 创建文件读取器
        const reader = new FileReader();
        
        // 文件读取完成事件
        reader.onload = function(e) {
            try {
                // 解析JSON数据
                const users = JSON.parse(e.target.result);
                // 保存到localStorage
                localStorage.setItem('users', JSON.stringify(users));
                alert('用户信息导入成功！');
            } catch (error) {
                // JSON解析失败
                alert('导入失败：文件格式错误');
            }
        };
        
        // 以文本方式读取文件
        reader.readAsText(file);
    };
    
    // 触发文件选择对话框
    input.click();
}

// 清空所有用户信息
function clearUsers() {
    // 确认是否清空
    if (confirm('确定要清空所有用户信息吗？此操作不可恢复！')) {
        // 移除用户数据
        localStorage.removeItem('users');
        // 移除登录状态
        localStorage.removeItem('loggedInUser');
        alert('用户信息已清空！');
        // 跳转到登录页面
        window.location.href = 'login.html';
    }
}

// 处理用户退出登录
function handleLogout() {
    // 确认是否退出登录
    if (confirm('确定要退出登录吗？')) {
        // 移除登录状态
        localStorage.removeItem('loggedInUser');
        // 跳转到登录页面
        window.location.href = 'login.html';
    }
}

// 处理账户设置更新（用户名和密码）
function handleAccountUpdate() {
    // 获取表单输入值
    const username = document.getElementById('username').value;                  // 新用户名
    const currentPassword = document.getElementById('current-password').value;    // 当前密码
    const newPassword = document.getElementById('new-password').value;            // 新密码
    const confirmNewPassword = document.getElementById('confirm-new-password').value; // 确认新密码
    
    // 获取当前登录用户
    const loggedInUser = localStorage.getItem('loggedInUser');
    // 如果未登录，提示并返回
    if (!loggedInUser) {
        alert('请先登录！');
        return;
    }
    
    // 从localStorage获取所有用户数据
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    // 获取当前用户的详细信息
    const userData = users[loggedInUser];
    
    // 如果用户数据存在
    if (userData) {
        // 更新用户名（如果填写了）
        if (username) {
            userData.displayName = username;
        }
        
        // 如果有任何密码相关字段填写，说明要修改密码
        if (currentPassword || newPassword || confirmNewPassword) {
            // 验证当前密码
            if (!currentPassword) {
                alert('请输入当前密码');
                return;
            }
            // 检查当前密码是否正确
            if (currentPassword !== userData.password) {
                alert('当前密码错误');
                return;
            }
            // 验证新密码填写完整
            if (!newPassword || !confirmNewPassword) {
                alert('请填写新密码和确认新密码');
                return;
            }
            // 验证两次输入的新密码一致
            if (newPassword !== confirmNewPassword) {
                alert('两次输入的新密码不一致');
                return;
            }
            // 更新密码
            userData.password = newPassword;
        }
        
        // 保存更新后的用户数据到localStorage
        localStorage.setItem('users', JSON.stringify(users));
        
        // 验证密码是否保存成功
        const savedUsers = JSON.parse(localStorage.getItem('users') || '{}');
        if (savedUsers[loggedInUser].password !== userData.password) {
            alert('密码保存失败，请重试');
            return;
        }
        
        // 更新页面显示的用户资料
        loadUserProfile();
        
        // 提示更新成功
        alert('账户设置更新成功！');
        
        // 清空密码表单
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-new-password').value = '';
    }
}

// 处理个人资料更新
function handleProfileUpdate() {
    const username = document.getElementById('username').value;
    const fullName = document.getElementById('full-name').value;
    const bio = document.getElementById('bio').value;
    
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (!loggedInUser) {
        alert('请先登录！');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const userData = users[loggedInUser];
    
    if (userData) {
        userData.displayName = username;
        userData.fullName = fullName;
        userData.bio = bio;
        
        // 保存到localStorage
        localStorage.setItem('users', JSON.stringify(users));
        
        // 更新页面显示
        loadUserProfile();
        
        // 提示更新成功
        alert('个人资料更新成功！');
    }
}

// 处理密码更新（备用函数）
function handlePasswordUpdate() {
    // 获取表单输入值
    const currentPassword = document.getElementById('current-password').value;    // 当前密码
    const newPassword = document.getElementById('new-password').value;            // 新密码
    const confirmNewPassword = document.getElementById('confirm-new-password').value; // 确认新密码
    
    // 验证所有字段是否填写
    if (!currentPassword || !newPassword || !confirmNewPassword) {
        alert('请填写所有必填字段');
        return;
    }
    
    // 验证两次输入的新密码一致
    if (newPassword !== confirmNewPassword) {
        alert('两次输入的新密码不一致');
        return;
    }
    
    // 获取当前登录用户
    const loggedInUser = localStorage.getItem('loggedInUser');
    // 如果未登录，提示并返回
    if (!loggedInUser) {
        alert('请先登录！');
        return;
    }
    
    // 获取用户数据并验证当前密码
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[loggedInUser].password !== currentPassword) {
        alert('当前密码错误');
        return;
    }
    
    // 更新密码
    users[loggedInUser].password = newPassword;
    // 保存到localStorage
    localStorage.setItem('users', JSON.stringify(users));
    
    // 提示更新成功
    alert('密码更新成功！');
    
    // 清空表单
    document.getElementById('current-password').value = '';
    document.getElementById('new-password').value = '';
    document.getElementById('confirm-new-password').value = '';
}

// 初始化拖动滑块验证码
function initDragCaptcha() {
    // 获取验证码相关元素
    const dragButton = document.getElementById('drag-button');  // 拖动按钮
    const dragSlider = document.getElementById('drag-slider');  // 滑块容器
    const captcha = document.getElementById('captcha');          // 验证码隐藏输入框
    const dragText = document.getElementById('drag-text');      // 提示文字
    
    // 如果关键元素不存在，直接返回
    if (!dragButton || !dragSlider) return;
    
    // 拖动状态变量
    let isDragging = false;  // 是否正在拖动
    let startX = 0;          // 拖动起始X坐标
    // 计算滑块可移动的最大距离
    let sliderWidth = dragSlider.offsetWidth - dragButton.offsetWidth;
    
    // 获取拼图缺口元素
    const puzzle = document.getElementById('captcha-puzzle');
    if (puzzle) {
        // 随机生成拼图位置（距离左侧50px到最大宽度-50px之间）
        const randomLeft = Math.floor(Math.random() * (sliderWidth - 50)) + 50;
        puzzle.style.left = randomLeft + 'px';
    }
    
    // 鼠标按下事件 - 开始拖动
    dragButton.addEventListener('mousedown', function(e) {
        isDragging = true;           // 标记为正在拖动
        startX = e.clientX;          // 记录鼠标起始位置
        dragButton.style.transition = 'none';  // 取消过渡效果，使拖动更流畅
    });
    
    // 鼠标移动事件 - 拖动中
    document.addEventListener('mousemove', function(e) {
        // 如果不是拖动状态，忽略
        if (!isDragging) return;
        
        // 计算鼠标移动距离
        const moveX = e.clientX - startX;
        let newLeft = moveX;
        
        // 限制拖动范围在滑块内
        if (newLeft < 0) newLeft = 0;                           // 不能拖出左边
        if (newLeft > sliderWidth) newLeft = sliderWidth;        // 不能拖出右边
        
        // 更新按钮位置
        dragButton.style.left = newLeft + 'px';
    });
    
    // 鼠标释放事件 - 结束拖动
    document.addEventListener('mouseup', function() {
        // 如果不是拖动状态，忽略
        if (!isDragging) return;
        isDragging = false;  // 标记为停止拖动
        dragButton.style.transition = 'all 0.3s ease';  // 恢复过渡效果
        
        // 获取拼图元素
        const puzzle = document.getElementById('captcha-puzzle');
        if (!puzzle) return;
        
        // 获取拼图和按钮的位置
        const puzzleLeft = parseInt(puzzle.style.left);
        const buttonLeft = parseInt(dragButton.style.left);
        
        // 验证是否成功（误差范围10px）
        if (Math.abs(buttonLeft - puzzleLeft) < 10) {
            // 验证成功
            dragSlider.classList.add('drag-success');  // 添加成功样式
            dragText.textContent = '验证成功';         // 更新提示文字
            captcha.value = 'success';                 // 设置验证值
            dragButton.style.left = puzzleLeft + 'px'; // 精确定位按钮
        } else {
            // 验证失败
            dragButton.style.left = '0px';             // 按钮复位
            dragText.textContent = '验证失败，请重试'; // 更新提示文字
            captcha.value = '';                        // 清空验证值
            
            // 1秒后重新生成拼图位置
            setTimeout(function() {
                const randomLeft = Math.floor(Math.random() * (sliderWidth - 50)) + 50;
                puzzle.style.left = randomLeft + 'px';
                dragText.textContent = '向右拖动滑块完成验证';
            }, 1000);
        }
    });
}

// SQL注入检测函数
function detectSQLInjection(input) {
    const result = {
        isSafe: true,
        detected: [],
        message: '输入安全'
    };
    
    if (!input || typeof input !== 'string') {
        result.message = '无效输入';
        return result;
    }
    
    const dangerousChars = [
        { pattern: /['"]/, name: '引号字符', desc: '单引号或双引号，可能用于闭合SQL语句' },
        { pattern: /;/, name: '分号', desc: 'SQL语句结束符' },
        { pattern: /--/, name: '注释符', desc: 'SQL注释符' },
        { pattern: /UNION[\s\n]+SELECT/i, name: 'UNION SELECT', desc: '联合查询注入' },
        { pattern: /INSERT[\s\n]+INTO/i, name: 'INSERT INTO', desc: '插入语句注入' },
        { pattern: /UPDATE[\s\n]+\w+/i, name: 'UPDATE语句', desc: '更新语句注入' },
        { pattern: /DELETE[\s\n]+FROM/i, name: 'DELETE FROM', desc: '删除语句注入' },
        { pattern: /DROP[\s\n]+TABLE/i, name: 'DROP TABLE', desc: '删除表注入' },
        { pattern: /OR[\s\n]+1[\s\n]*=[\s\n]*1/i, name: '恒真条件', desc: '万能密码注入' }
    ];
    
    dangerousChars.forEach(item => {
        if (item.pattern.test(input)) {
            result.isSafe = false;
            result.detected.push({
                pattern: item.pattern.toString(),
                name: item.name,
                description: item.desc
            });
        }
    });
    
    if (!result.isSafe) {
        const count = result.detected.length;
        result.message = count === 1 ? `检测到1个潜在SQL注入风险: ${result.detected[0].name}` : `检测到${count}个潜在SQL注入风险`;
    }
    
    return result;
}

// 验证输入安全性
function validateInput(input, fieldName = '输入') {
    const result = detectSQLInjection(input);
    if (!result.isSafe) {
        console.warn(`[SQL注入检测] ${fieldName}存在安全风险:`);
        result.detected.forEach(item => console.warn(`  - ${item.name}: ${item.description}`));
    }
    return result;
}
