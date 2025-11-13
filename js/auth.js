function isLoggedIn() {
    const session = sessionStorage.getItem('currentUser');
    return session !== null;
}

function getCurrentUser() {
    const session = sessionStorage.getItem('currentUser');
    if (session) {
        return JSON.parse(session);
    }
    return null;
}

async function login(email, password) {
    await initializeUsers();
    const users = getUsers();
    
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    
    console.log('Users check:', users.map(u => ({
        email: u.email,
        hasPassword: !!u.password,
        password: u.password ? '***' : 'MISSING'
    })));
    
    const user = users.find(u => 
        u.email && u.password && 
        u.email.trim() === trimmedEmail && 
        u.password.trim() === trimmedPassword
    );
    
    if (user) {
        const { password: _, ...userWithoutPassword } = user;
        sessionStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
        return true;
    }
    return false;
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

function requireLogin() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

function getUsers() {
    const stored = localStorage.getItem('users');
    if (stored) {
        try {
            const users = JSON.parse(stored);
            if (Array.isArray(users) && users.length > 0) {
                const hasPassword = users.some(u => u.password);
                if (!hasPassword) {
                    console.warn('Users in localStorage missing password field, will reload from JSON');
                    return [];
                }
                return users;
            }
        } catch (e) {
            console.error('Error parsing users from localStorage:', e);
        }
    }
    return [];
}

async function initializeUsers() {
    const stored = localStorage.getItem('users');
    if (stored) {
        try {
            const storedUsers = JSON.parse(stored);
            if (Array.isArray(storedUsers) && storedUsers.length > 0) {
                const allHavePassword = storedUsers.every(u => u.password);
                if (allHavePassword) {
                    return storedUsers;
                }
            }
        } catch (e) {
            console.error('Error parsing users from localStorage:', e);
        }
    }
    
    try {
        const response = await fetch('data/users.json');
        if (response.ok) {
            const jsonUsers = await response.json();
            if (Array.isArray(jsonUsers) && jsonUsers.length > 0) {
                let finalUsers = jsonUsers;
                
                if (stored) {
                    try {
                        const storedUsers = JSON.parse(stored);
                        if (Array.isArray(storedUsers) && storedUsers.length > 0) {
                            const storedEmails = new Set(storedUsers.map(u => u.email));
                            const newUsersFromJson = jsonUsers.filter(u => !storedEmails.has(u.email));
                            finalUsers = [...storedUsers, ...newUsersFromJson];
                        }
                    } catch (e) {
                        finalUsers = jsonUsers;
                    }
                }
                
                const validUsers = finalUsers.map(user => {
                    if (!user.password && user.email === 'admin@example.com') {
                        user.password = 'admin123';
                    }
                    return user;
                });
                
                localStorage.setItem('users', JSON.stringify(validUsers));
                return validUsers;
            }
        } else {
            console.error('Failed to load users.json:', response.status);
            if (stored) {
                try {
                    return JSON.parse(stored);
                } catch (e) {
                    console.error('Error parsing users from localStorage:', e);
                }
            }
        }
    } catch (error) {
        console.error('Error loading users from JSON:', error);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing users from localStorage:', e);
            }
        }
    }
    
    return [];
}

function isAdmin() {
    const user = getCurrentUser();
    return user && user.role === 'admin';
}
