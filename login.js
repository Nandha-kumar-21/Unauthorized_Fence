document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const togglePwdIcon = document.getElementById('toggle-pwd');
    const errorMsg = document.getElementById('error-msg');
    const loader = document.getElementById('loader');
    const loginBtn = document.querySelector('.login-btn');

    // Toggle Password Visibility
    togglePwdIcon.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Toggle icon class
        if (type === 'text') {
            togglePwdIcon.classList.remove('fa-eye');
            togglePwdIcon.classList.add('fa-eye-slash');
            togglePwdIcon.style.color = 'var(--primary-accent)';
        } else {
            togglePwdIcon.classList.remove('fa-eye-slash');
            togglePwdIcon.classList.add('fa-eye');
            togglePwdIcon.style.color = 'var(--text-secondary)';
        }
    });

    // Handle Login Submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Ripple effect on click (if not grabbed by CSS already)
        addRipple(e, loginBtn);
        
        // Hide previous errors
        errorMsg.style.display = 'none';

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        // Credentials Check
        if (username === 'admin' && password === 'admin123') {
            handleSuccessfulLogin('admin');
        } else if (username === 'user' && password === 'user123') {
            handleSuccessfulLogin('user');
        } else {
            // Failure - Show error message
            errorMsg.style.display = 'block';
            
            // Add a small shake animation by re-triggering animation reflow
            errorMsg.style.animation = 'none';
            errorMsg.offsetHeight; /* trigger reflow */
            errorMsg.style.animation = null; 

            // Clear password field
            passwordInput.value = '';
            passwordInput.focus();
        }
    });

    function handleSuccessfulLogin(role) {
        // Save role for dashboard to read
        sessionStorage.setItem('fenceAuthRole', role);
        
        // Success - Show loading animation with smooth fade
        loader.style.display = 'flex';
        loader.style.opacity = '0';
        setTimeout(() => loader.style.opacity = '1', 10);
        
        // Simulate network request delay (2.5 seconds for dramatic effect)
        setTimeout(() => {
            // Fade out body before redirecting
            document.body.style.transition = 'opacity 0.5s ease';
            document.body.style.opacity = '0';
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);
        }, 2500);
    }

    // Helper for Ripple Effect (Javascript fallback/enhancement)
    function addRipple(e, btn) {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
        const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
        
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        ripple.style.width = ripple.style.height = `${Math.max(rect.width, rect.height)}px`;
        ripple.style.transform = 'translate(-50%, -50%) scale(0)';
        
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    }
});
