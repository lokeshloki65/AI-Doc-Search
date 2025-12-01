// Authentication helper functions

// Check if user is authenticated
async function checkAuth() {
    const user = await getCurrentUser();
    return user;
}

// Update navbar based on authentication status
async function updateNavbar() {
    const user = await checkAuth();
    const authLinks = document.getElementById('authLinks');
    
    if (!authLinks) return;

    if (user) {
        authLinks.innerHTML = `
            <a href="dashboard.html" data-i18n="navDashboard">Dashboard</a>
            <a href="#" id="logoutBtn" data-i18n="navLogout">Logout</a>
        `;
        
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                logout();
            });
        }
    } else {
        authLinks.innerHTML = `
            <a href="login.html" data-i18n="navLogin">Login</a>
            <a href="register.html" data-i18n="navRegister">Register</a>
        `;
    }

    // Re-apply translations
    if (typeof applyTranslations === 'function') {
        applyTranslations();
    }
}

// Protect page (redirect to login if not authenticated)
async function protectPage() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Logout button handler
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            logout();
        });
    }
});