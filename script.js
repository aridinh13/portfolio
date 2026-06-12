// 1. TYPING ANIMATION ENGINE (PREVENTS VERTICAL LAYOUT JUMPING)
const words = ["E-Commerce Brands.", "Advanced Web Apps.", "Local Businesses.", "Custom Dashboards."];
let i = 0;
let timer;

function typingEffect() {
    const typingElement = document.getElementById('typing-text');
    if (!typingElement) return;
    
    let word = words[i].split("");
    var loopTyping = function() {
        if (word.length > 0) {
            typingElement.innerHTML += word.shift();
        } else {
            setTimeout(deletingEffect, 2000);
            return false;
        }
        timer = setTimeout(loopTyping, 100);
    };
    loopTyping();
}

function deletingEffect() {
    const typingElement = document.getElementById('typing-text');
    if (!typingElement) return;

    let word = words[i].split("");
    var loopDeleting = function() {
        if (word.length > 0) {
            word.pop();
            typingElement.innerHTML = word.join("") || "&nbsp;";
        } else {
            if (words.length > (i + 1)) {
                i++;
            } else {
                i = 0;
            }
            setTimeout(typingEffect, 500);
            return false;
        }
        timer = setTimeout(loopDeleting, 50);
    };
    loopDeleting();
}

// Global Preference theme (Default Appearance is Dark Mode for new users)
function applySavedTheme() {
    const user = JSON.parse(localStorage.getItem('user'));
    let targetTheme = 'dark'; 
    
    if (user && user.isLoggedIn && user.theme) {
        targetTheme = user.theme;
    }
    document.documentElement.setAttribute('data-theme', targetTheme);
}

applySavedTheme();

document.addEventListener("DOMContentLoaded", () => {
    typingEffect();

    // --- CLIENT SPA APP ROUTER MODULE ---
    function navigateToSection(targetId) {
        const subDropdown = document.getElementById('avatar-sub-dropdown');
        if (subDropdown) subDropdown.classList.remove('show');

        // Close out view screens
        const views = document.querySelectorAll('.spa-view');
        views.forEach(view => view.classList.remove('active-view'));

        // Render designated template block layout view
        const activeTarget = document.getElementById(targetId);
        if (activeTarget) {
            activeTarget.classList.add('active-view');
        }

        // Collapse Hamburger layout components smoothly
        const dropdownMenu = document.getElementById('dropdown-menu');
        const menuBtn = document.getElementById('menu-btn');
        if (dropdownMenu && dropdownMenu.classList.contains('active')) {
            dropdownMenu.classList.remove('active');
            menuBtn.classList.remove('active');
        }
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Capture standard link data-targets parameter elements natively
    document.body.addEventListener('click', (e) => {
        const targetLink = e.target.closest('[data-target]');
        if (targetLink) {
            e.preventDefault();
            const destination = targetLink.getAttribute('data-target');
            
            // Check gating validation rules: Force login redirection for unverified quote request hits
            if (destination === 'quote-view') {
                const user = JSON.parse(localStorage.getItem('user'));
                if (!user || !user.isLoggedIn) {
                    navigateToSection('portal-view');
                    return;
                }
            }
            navigateToSection(destination);
        }
    });

    // Close header dropdown lists safely when a click is intercepted outside parameters bounds area
    document.addEventListener('click', (e) => {
        const profileMenuWrapper = document.getElementById('profile-menu-wrapper');
        const subDropdown = document.getElementById('avatar-sub-dropdown');
        if (profileMenuWrapper && subDropdown && !profileMenuWrapper.contains(e.target)) {
            subDropdown.classList.remove('show');
        }
    });

    // --- RE-CLICK REINFORCED HAMBURGER TOGGLE MODULE ---
    const menuBtn = document.getElementById('menu-btn');
    const dropdownMenu = document.getElementById('dropdown-menu');

    if (menuBtn && dropdownMenu) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('active');
            dropdownMenu.classList.toggle('active');
        });
    }

    // --- RE-RENDER HEADER AND PORTS REFRESH ACCOUNT STATES ---
    function refreshClientLayoutState() {
        const user = JSON.parse(localStorage.getItem('user'));
        const rightActionsContainer = document.querySelector('.right-actions');
        
        const loginView = document.getElementById('login-view');
        const signupView = document.getElementById('signup-view');
        const dashboardView = document.getElementById('dashboard-view');

        if (user && user.isLoggedIn) {
            const avatarHtmlSrc = user.avatarData ? `<img src="${user.avatarData}" alt="User Avatar">` : `<span class="placeholder-icon">👤</span>`;
            
            if (rightActionsContainer) {
                rightActionsContainer.innerHTML = `
                    <div class="header-profile-menu" id="profile-menu-wrapper">
                        <button type="button" class="header-avatar-btn" id="header-avatar-trigger">
                            ${avatarHtmlSrc}
                        </button>
                        <div class="profile-sub-dropdown" id="avatar-sub-dropdown">
                            <button type="button" id="header-settings-trigger">Settings</button>
                            <button type="button" id="header-logout-trigger">Log Out</button>
                        </div>
                    </div>
                `;

                // Set dynamic listeners for header parameters
                document.getElementById('header-avatar-trigger').addEventListener('click', () => {
                    document.getElementById('avatar-sub-dropdown').classList.toggle('show');
                });

                document.getElementById('header-settings-trigger').addEventListener('click', () => {
                    navigateToSection('portal-view');
                });

                document.getElementById('header-logout-trigger').addEventListener('click', () => {
                    executeSessionTermination();
                });
            }

            if (loginView && signupView && dashboardView) {
                loginView.style.display = 'none';
                signupView.style.display = 'none';
                dashboardView.style.display = 'block';

                document.getElementById('welcome-user').textContent = user.email;
                document.getElementById('dashboard-theme-select').value = user.theme || "dark";
                
                const dashboardAvatarFrame = document.getElementById('avatar-display-icon');
                if (user.avatarData) {
                    dashboardAvatarFrame.innerHTML = `<img src="${user.avatarData}" alt="Uploaded Avatar">`;
                } else {
                    dashboardAvatarFrame.innerHTML = `<span class="placeholder-icon">👤</span>`;
                }
            }
        } else {
            // Default Fallback Layout settings for unregistered visitors
            if (rightActionsContainer) {
                rightActionsContainer.innerHTML = `
                    <button type="button" class="btn" data-target="portal-view" style="padding: 10px 24px; font-size: 0.85rem;">🔑 Access Portal</button>
                `;
            }

            if (loginView && signupView && dashboardView) {
                dashboardView.style.display = 'none';
                signupView.style.display = 'none';
                loginView.style.display = 'block';
            }
        }
    }

    function executeSessionTermination() {
        const userSession = JSON.parse(localStorage.getItem('user'));
        if (userSession) {
            userSession.isLoggedIn = false;
            localStorage.setItem('user', JSON.stringify(userSession));
        }
        applySavedTheme();
        refreshClientLayoutState();
        navigateToSection('home-view');
    }

    refreshClientLayoutState();

    // --- REGISTRATION / LOGIN CONTROLLERS SUBSYSTEM ---
    if (document.getElementById('login-view')) {
        document.getElementById('show-signup').addEventListener('click', () => {
            document.getElementById('signup-email-input').style.borderColor = '';
            document.getElementById('signup-error-hint').style.display = 'none';
            document.getElementById('login-view').style.display = 'none';
            document.getElementById('signup-view').style.display = 'block';
        });
        document.getElementById('show-login').addEventListener('click', () => {
            document.getElementById('signup-view').style.display = 'none';
            document.getElementById('login-view').style.display = 'block';
        });

        // Email verification validation constraints check
        document.getElementById('signup-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('signup-email-input');
            const errorHint = document.getElementById('signup-error-hint');
            const emailValue = emailInput.value.trim().toLowerCase();
            
            let accountsDb = JSON.parse(localStorage.getItem('accountsDatabase')) || [];
            const emailExists = accountsDb.some(account => account.email === emailValue);
            
            if (emailExists) {
                emailInput.style.borderColor = '#c92a2a';
                errorHint.style.display = 'block';
                return;
            }

            emailInput.style.borderColor = '';
            errorHint.style.display = 'none';

            accountsDb.push({ email: emailValue });
            localStorage.setItem('accountsDatabase', JSON.stringify(accountsDb));

            localStorage.setItem('user', JSON.stringify({
                email: emailValue,
                isLoggedIn: true,
                theme: 'dark',
                avatarData: null
            }));

            applySavedTheme();
            refreshClientLayoutState();
        });

        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const emailValue = e.target.email.value.trim().toLowerCase();
            
            localStorage.setItem('user', JSON.stringify({
                email: emailValue,
                isLoggedIn: true,
                theme: 'dark',
                avatarData: null
            }));
            
            let accountsDb = JSON.parse(localStorage.getItem('accountsDatabase')) || [];
            if (!accountsDb.some(acc => acc.email === emailValue)) {
                accountsDb.push({ email: emailValue });
                localStorage.setItem('accountsDatabase', JSON.stringify(accountsDb));
            }

            applySavedTheme();
            refreshClientLayoutState();
        });

        // Theme commitments applies under-the-hood instantly without alert banners
        document.getElementById('dashboard-theme-select').addEventListener('change', (e) => {
            const currentSelectedValue = e.target.value;
            const currentUser = JSON.parse(localStorage.getItem('user')) || {};
            currentUser.theme = currentSelectedValue;
            
            localStorage.setItem('user', JSON.stringify(currentUser));
            applySavedTheme();
            refreshClientLayoutState();
        });

        // Photo loading byte stream captures commitments applies under-the-hood instantly
        const avatarInputSystem = document.getElementById('avatar-file-input');
        if (avatarInputSystem) {
            avatarInputSystem.addEventListener('change', function(event) {
                const imgFile = event.target.files[0];
                if (imgFile) {
                    const dataReader = new FileReader();
                    dataReader.onload = function(e) {
                        const base64String = e.target.result;
                        
                        const currentUser = JSON.parse(localStorage.getItem('user')) || {};
                        currentUser.avatarData = base64String;
                        
                        localStorage.setItem('user', JSON.stringify(currentUser));
                        refreshClientLayoutState();
                    };
                    dataReader.readAsDataURL(imgFile);
                }
            });
        }

        // Connect central logging view button hooks
        document.getElementById('logout-btn').addEventListener('click', () => {
            executeSessionTermination();
        });
    }

    // --- TEXTAREA EXPANSER CALCULATION ENGINE ---
    const visionTextarea = document.getElementById('vision-textarea');
    if (visionTextarea) {
        visionTextarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    }

    // --- SUBMISSIONS SIMULATOR ENGINE ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const successBox = document.getElementById('form-success');
            const submitBtn = document.getElementById('submit-btn');

            submitBtn.textContent = "Processing Brief...";
            submitBtn.disabled = true;

            setTimeout(() => {
                contactForm.style.display = 'none';
                successBox.style.display = 'block';
            }, 1200);
        });
    }
});