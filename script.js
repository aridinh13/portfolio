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

// STABILIZED ENFORCED THEME CHECKER
function applySavedTheme() {
    const user = JSON.parse(localStorage.getItem('user'));
    let targetTheme = 'dark'; // Strictly defaults to dark mode for unauthenticated visits
    
    if (user && user.isLoggedIn && user.theme) {
        targetTheme = user.theme;
    }
    document.documentElement.setAttribute('data-theme', targetTheme);
}

// Fire theme validation immediately to block light-mode layout flashing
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

        // Render target active screen segment
        const activeTarget = document.getElementById(targetId);
        if (activeTarget) {
            activeTarget.classList.add('active-view');
        }

        // Collapse Hamburger menu tracking components smoothly
        const dropdownMenu = document.getElementById('dropdown-menu');
        const menuBtn = document.getElementById('menu-btn');
        if (dropdownMenu && dropdownMenu.classList.contains('active')) {
            dropdownMenu.classList.remove('active');
            menuBtn.classList.remove('active');
        }
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // --- RE-CLICK TO CLOSE HAMBURGER MENU SYSTEM ---
    const menuBtn = document.getElementById('menu-btn');
    const dropdownMenu = document.getElementById('dropdown-menu');

    if (menuBtn && dropdownMenu) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Stops event bubbling triggers
            menuBtn.classList.toggle('active');
            dropdownMenu.classList.toggle('active');
        });
    }

    // Capture user click targets natively
    document.body.addEventListener('click', (e) => {
        const targetLink = e.target.closest('[data-target]');
        if (targetLink) {
            e.preventDefault();
            const destination = targetLink.getAttribute('data-target');
            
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

    // Close header dropdown menu array elements safely when clicking outward
    document.addEventListener('click', (e) => {
        const profileMenuWrapper = document.getElementById('profile-menu-wrapper');
        const subDropdown = document.getElementById('avatar-sub-dropdown');
        if (profileMenuWrapper && subDropdown && !profileMenuWrapper.contains(e.target)) {
            subDropdown.classList.remove('show');
        }
    });

    // --- RE-RENDER HEADER AND PORTS REFRESH ACCOUNT STATES ---
    function refreshClientLayoutState() {
        const user = JSON.parse(localStorage.getItem('user'));
        const rightActionsContainer = document.querySelector('.right-actions');
        
        const loginView = document.getElementById('login-view');
        const signupView = document.getElementById('signup-view');
        const dashboardView = document.getElementById('dashboard-view');

        if (user && user.isLoggedIn) {
            const avatarHtmlSrc = user.avatarData ? `<img src="${user.avatarData}" alt="Avatar Photo">` : `<span class="placeholder-icon">👤</span>`;
            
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

                // Re-bind click handlers following dynamic content injection loops
                document.getElementById('header-avatar-trigger').addEventListener('click', (ev) => {
                    ev.stopPropagation();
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

    // DISCONNECT ACTIVE SESSION FUNCTION (RESETS TO DARK THEME DEFAULT)
    function executeSessionTermination() {
        const userSession = JSON.parse(localStorage.getItem('user'));
        if (userSession) {
            userSession.isLoggedIn = false;
            localStorage.setItem('user', JSON.stringify(userSession));
        }
        
        // Forces the active visual layout back to default dark mode on logout
        document.documentElement.setAttribute('data-theme', 'dark');
        
        refreshClientLayoutState();
        navigateToSection('home-view');
    }

    refreshClientLayoutState();

    // --- REGISTRATION / LOGIN AUTH FORMS CONTROLLERS ---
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

        // Email uniqueness validation submission check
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

            // Create account registry record matrix entry line
            const newUserData = { 
                email: emailValue,
                theme: 'dark',
                avatarData: null
            };
            accountsDb.push(newUserData);
            localStorage.setItem('accountsDatabase', JSON.stringify(accountsDb));

            // Setup session tokens matching user preference profile parameters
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
            
            let accountsDb = JSON.parse(localStorage.getItem('accountsDatabase')) || [];
            let existingAccount = accountsDb.find(acc => acc.email === emailValue);
            
            // If account registry does not exist, automatically construct profile configuration rows
            if (!existingAccount) {
                existingAccount = { email: emailValue, theme: 'dark', avatarData: null };
                accountsDb.push(existingAccount);
                localStorage.setItem('accountsDatabase', JSON.stringify(accountsDb));
            }

            // Pull profile preferences straight out of permanent database storage arrays
            localStorage.setItem('user', JSON.stringify({
                email: emailValue,
                isLoggedIn: true,
                theme: existingAccount.theme || 'dark',
                avatarData: existingAccount.avatarData || null
            }));

            applySavedTheme();
            refreshClientLayoutState();
        });

        // Theme adjustments commit instantly to database arrays and active session records
        document.getElementById('dashboard-theme-select').addEventListener('change', (e) => {
            const currentSelectedValue = e.target.value;
            const currentUser = JSON.parse(localStorage.getItem('user')) || {};
            
            currentUser.theme = currentSelectedValue;
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Sync preferences array line inside permanent matrix storage database
            let accountsDb = JSON.parse(localStorage.getItem('accountsDatabase')) || [];
            let currentDbRow = accountsDb.find(acc => acc.email === currentUser.email);
            if (currentDbRow) {
                currentDbRow.theme = currentSelectedValue;
                localStorage.setItem('accountsDatabase', JSON.stringify(accountsDb));
            }
            
            applySavedTheme();
            refreshClientLayoutState();
        });

        // Photo uploads commit instantly to database arrays and active session records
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
                        
                        // Sync preference details inside permanent matrix storage database
                        let accountsDb = JSON.parse(localStorage.getItem('accountsDatabase')) || [];
                        let currentDbRow = accountsDb.find(acc => acc.email === currentUser.email);
                        if (currentDbRow) {
                            currentDbRow.avatarData = base64String;
                            localStorage.setItem('accountsDatabase', JSON.stringify(accountsDb));
                        }
                        
                        refreshClientLayoutState();
                    };
                    dataReader.readAsDataURL(imgFile);
                }
            });
        }

        // Dashboard card sign-out listeners anchor point setup
        document.getElementById('logout-btn').addEventListener('click', () => {
            executeSessionTermination();
        });
    }

    // --- TEXTAREA VERTICAL EXPANSION ENGINE ---
    const visionTextarea = document.getElementById('vision-textarea');
    if (visionTextarea) {
        visionTextarea.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
        });
    }

    // --- FORMSPREE CONTACT FORM SUBMISSION ENGINE ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const successBox = document.getElementById('form-success');
            const submitBtn = document.getElementById('submit-btn');

            submitBtn.textContent = "Sending Brief...";
            submitBtn.disabled = true;

            const formData = new FormData(contactForm);

            try {
                // Formspree connection active endpoint token configured below
                const response = await fetch('https://formspree.io/f/xkoapjky', {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    contactForm.style.display = 'none';
                    successBox.style.display = 'block';
                } else {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Error, Try Again";
                    setTimeout(() => { submitBtn.textContent = "Submit Project Brief"; }, 3000);
                }
            } catch (error) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Error, Try Again";
                setTimeout(() => { submitBtn.textContent = "Submit Project Brief"; }, 3000);
            }
        });
    }
});