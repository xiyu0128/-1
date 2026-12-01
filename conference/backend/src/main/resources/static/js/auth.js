document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const errorEl = document.getElementById('loginError');

            if (!username || !password) {
                errorEl.textContent = '请输入用户名和密码';
                return;
            }

            try {
                const result = await apiPost('/auth/login', { username, password });
                if (result.code === 200) {
                    localStorage.setItem('currentUser', JSON.stringify(result.data));
                    window.location.href = 'index.html';
                } else {
                    errorEl.textContent = result.message || '登录失败';
                }
            } catch (err) {
                errorEl.textContent = '网络错误，请稍后重试';
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const errorEl = document.getElementById('registerError');

            if (password !== confirmPassword) {
                errorEl.textContent = '两次输入的密码不一致';
                return;
            }

            if (password.length < 6) {
                errorEl.textContent = '密码长度不能少于6位';
                return;
            }

            try {
                const result = await apiPost('/auth/register', { username, password, email });
                if (result.code === 200) {
                    showToast('注册成功，请登录');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1000);
                } else {
                    errorEl.textContent = result.message || '注册失败';
                }
            } catch (err) {
                errorEl.textContent = '网络错误，请稍后重试';
            }
        });
    }
});
