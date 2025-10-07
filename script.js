// Made by Hitansh Parikh - 23CS054
// FlexCMS - Content Management System

// Global variables
let currentUser = null;
let isLoggedIn = false;
let contentData = [];
let userData = [];
let mediaData = [];
let currentSection = 'dashboard';
let charts = {};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    checkAuthStatus();
});

// Initialize app
function initializeApp() {
    console.log('FlexCMS initialized');
    
    // Load sample data
    loadSampleData();
    
    // Initialize TinyMCE
    initializeTinyMCE();
    
    // Show login modal initially
    showLoginModal();
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('href').replace('#', '');
            showSection(section);
        });
    });
    
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Settings form
    document.getElementById('settingsForm').addEventListener('submit', handleSettingsSave);
    
    // Content editor form
    document.getElementById('contentEditorForm').addEventListener('submit', handleContentSave);
    
    // Content filters
    document.querySelectorAll('input[name="contentFilter"]').forEach(radio => {
        radio.addEventListener('change', filterContent);
    });
    
    // Search functionality
    document.getElementById('contentSearch').addEventListener('input', searchContent);
    
    // Select all checkbox
    document.getElementById('selectAll').addEventListener('change', toggleSelectAll);
}

// Authentication
function checkAuthStatus() {
    const savedUser = localStorage.getItem('cmsUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        isLoggedIn = true;
        hideLoginModal();
        initializeDashboard();
    } else {
        showLoginModal();
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Demo authentication
    if ((username === 'admin' && password === 'admin') || 
        (username === 'editor' && password === 'editor')) {
        
        currentUser = {
            username: username,
            role: username,
            name: username === 'admin' ? 'Administrator' : 'Editor',
            email: `${username}@example.com`,
            avatar: `https://ui-avatars.com/api/?name=${username}&background=0d6efd&color=fff`
        };
        
        isLoggedIn = true;
        
        if (rememberMe) {
            localStorage.setItem('cmsUser', JSON.stringify(currentUser));
        }
        
        hideLoginModal();
        initializeDashboard();
        showNotification('Login successful!', 'success');
        
    } else {
        showNotification('Invalid credentials. Please try demo credentials.', 'error');
    }
}

function logout() {
    localStorage.removeItem('cmsUser');
    currentUser = null;
    isLoggedIn = false;
    showLoginModal();
    showNotification('Logged out successfully', 'info');
}

function showLoginModal() {
    const modal = new bootstrap.Modal(document.getElementById('loginModal'));
    modal.show();
}

function hideLoginModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
    if (modal) {
        modal.hide();
    }
    document.getElementById('currentUser').textContent = currentUser.name;
}

// Dashboard initialization
function initializeDashboard() {
    updateUserInterface();
    loadDashboardData();
    initializeCharts();
    updateStatistics();
}

function updateUserInterface() {
    // Update current user display
    document.getElementById('currentUser').textContent = currentUser.name;
    
    // Show/hide elements based on user role
    if (currentUser.role === 'editor') {
        // Hide some admin-only features
        const adminOnlyElements = document.querySelectorAll('.admin-only');
        adminOnlyElements.forEach(el => el.style.display = 'none');
    }
}

// Section navigation
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionName + 'Section').classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    document.querySelector(`[href="#${sectionName}"]`).classList.add('active');
    
    currentSection = sectionName;
    
    // Load section-specific data
    loadSectionData(sectionName);
}

function loadSectionData(section) {
    switch(section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'content':
            loadContentData();
            break;
        case 'media':
            loadMediaData();
            break;
        case 'users':
            loadUsersData();
            break;
        case 'settings':
            loadSettingsData();
            break;
    }
}

// Dashboard data loading
function loadDashboardData() {
    loadRecentActivity();
    loadLatestContent();
    updateStatistics();
}

function loadRecentActivity() {
    const activities = [
        {
            icon: 'fas fa-file-alt',
            iconBg: 'bg-primary',
            title: 'New post published',
            time: '2 minutes ago'
        },
        {
            icon: 'fas fa-user',
            iconBg: 'bg-success',
            title: 'New user registered',
            time: '5 minutes ago'
        },
        {
            icon: 'fas fa-comment',
            iconBg: 'bg-info',
            title: 'Comment received',
            time: '10 minutes ago'
        },
        {
            icon: 'fas fa-edit',
            iconBg: 'bg-warning',
            title: 'Page updated',
            time: '15 minutes ago'
        },
        {
            icon: 'fas fa-upload',
            iconBg: 'bg-secondary',
            title: 'Media uploaded',
            time: '20 minutes ago'
        }
    ];
    
    const activityList = document.getElementById('activityList');
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon ${activity.iconBg} text-white">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.title}</div>
                <div class="activity-time">${activity.time}</div>
            </div>
        </div>
    `).join('');
}

function loadLatestContent() {
    const latestContent = contentData.slice(0, 5);
    const contentList = document.getElementById('latestContent');
    
    contentList.innerHTML = latestContent.map(content => `
        <div class="content-item">
            <div class="activity-icon bg-primary text-white">
                <i class="fas fa-${content.type === 'post' ? 'newspaper' : 'file-alt'}"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${content.title}</div>
                <div class="activity-time">
                    ${content.author} • ${formatDate(content.date)}
                </div>
            </div>
        </div>
    `).join('');
}

// Charts initialization
function initializeCharts() {
    initializePerformanceChart();
    initializeContentTypesChart();
}

function initializePerformanceChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    charts.performance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Page Views',
                data: [1200, 1900, 3000, 5000, 2000, 3000],
                borderColor: '#0d6efd',
                backgroundColor: 'rgba(13, 110, 253, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Unique Visitors',
                data: [800, 1200, 2000, 3000, 1500, 2200],
                borderColor: '#198754',
                backgroundColor: 'rgba(25, 135, 84, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function initializeContentTypesChart() {
    const ctx = document.getElementById('contentTypesChart').getContext('2d');
    
    charts.contentTypes = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Posts', 'Pages', 'Articles', 'Drafts'],
            datasets: [{
                data: [12, 5, 8, 3],
                backgroundColor: [
                    '#0d6efd',
                    '#198754',
                    '#ffc107',
                    '#6c757d'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            cutout: '60%'
        }
    });
}

// Content management
function loadContentData() {
    renderContentTable();
    updateContentCounts();
}

function renderContentTable() {
    const filteredContent = getFilteredContent();
    const tbody = document.getElementById('contentTable');
    
    tbody.innerHTML = filteredContent.map(content => `
        <tr>
            <td>
                <input type="checkbox" class="form-check-input content-checkbox" value="${content.id}">
            </td>
            <td>
                <strong>${content.title}</strong>
                <br>
                <small class="text-muted">/${content.slug}</small>
            </td>
            <td>
                <span class="badge bg-secondary">${content.type}</span>
            </td>
            <td>
                <span class="status-badge status-${content.status}">${content.status}</span>
            </td>
            <td>${content.author}</td>
            <td>${formatDate(content.date)}</td>
            <td>${content.views.toLocaleString()}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editContent(${content.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-success" onclick="viewContent(${content.id})" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteContent(${content.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getFilteredContent() {
    const filter = document.querySelector('input[name="contentFilter"]:checked').value;
    const searchTerm = document.getElementById('contentSearch').value.toLowerCase();
    
    let filtered = contentData;
    
    // Filter by status
    if (filter !== 'all') {
        filtered = filtered.filter(content => content.status === filter);
    }
    
    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(content => 
            content.title.toLowerCase().includes(searchTerm) ||
            content.author.toLowerCase().includes(searchTerm) ||
            content.type.toLowerCase().includes(searchTerm)
        );
    }
    
    return filtered;
}

function filterContent() {
    renderContentTable();
}

function searchContent() {
    renderContentTable();
}

function updateContentCounts() {
    const posts = contentData.filter(c => c.type === 'post').length;
    const pages = contentData.filter(c => c.type === 'page').length;
    const drafts = contentData.filter(c => c.status === 'draft').length;
    
    document.getElementById('postsCount').textContent = posts;
    document.getElementById('pagesCount').textContent = pages;
    document.getElementById('draftsCount').textContent = drafts;
}

// Content CRUD operations
function showAddContent() {
    clearContentEditor();
    document.querySelector('#contentEditorModal .modal-title').innerHTML = 
        '<i class="fas fa-plus me-2"></i>Add New Content';
    
    const modal = new bootstrap.Modal(document.getElementById('contentEditorModal'));
    modal.show();
}

function editContent(id) {
    const content = contentData.find(c => c.id === id);
    if (content) {
        populateContentEditor(content);
        document.querySelector('#contentEditorModal .modal-title').innerHTML = 
            '<i class="fas fa-edit me-2"></i>Edit Content';
        
        const modal = new bootstrap.Modal(document.getElementById('contentEditorModal'));
        modal.show();
    }
}

function viewContent(id) {
    const content = contentData.find(c => c.id === id);
    if (content) {
        window.open(`/content/${content.slug}`, '_blank');
    }
}

function deleteContent(id) {
    if (confirm('Are you sure you want to delete this content?')) {
        contentData = contentData.filter(c => c.id !== id);
        renderContentTable();
        updateContentCounts();
        showNotification('Content deleted successfully', 'success');
    }
}

function clearContentEditor() {
    document.getElementById('contentTitle').value = '';
    document.getElementById('contentSlug').value = '';
    document.getElementById('contentType').value = 'post';
    document.getElementById('contentStatus').value = 'draft';
    document.getElementById('contentCategory').value = 'general';
    document.getElementById('contentTags').value = '';
    document.getElementById('contentExcerpt').value = '';
    
    if (tinymce.get('contentEditor')) {
        tinymce.get('contentEditor').setContent('');
    }
}

function populateContentEditor(content) {
    document.getElementById('contentTitle').value = content.title;
    document.getElementById('contentSlug').value = content.slug;
    document.getElementById('contentType').value = content.type;
    document.getElementById('contentStatus').value = content.status;
    document.getElementById('contentCategory').value = content.category;
    document.getElementById('contentTags').value = content.tags.join(', ');
    document.getElementById('contentExcerpt').value = content.excerpt;
    
    if (tinymce.get('contentEditor')) {
        tinymce.get('contentEditor').setContent(content.content);
    }
}

function handleContentSave(e) {
    e.preventDefault();
    saveContent('draft');
}

function saveAsDraft() {
    saveContent('draft');
}

function publishContent() {
    saveContent('published');
}

function saveContent(status) {
    const title = document.getElementById('contentTitle').value;
    const slug = document.getElementById('contentSlug').value || generateSlug(title);
    const type = document.getElementById('contentType').value;
    const category = document.getElementById('contentCategory').value;
    const tags = document.getElementById('contentTags').value.split(',').map(t => t.trim());
    const excerpt = document.getElementById('contentExcerpt').value;
    const content = tinymce.get('contentEditor') ? tinymce.get('contentEditor').getContent() : '';
    
    const contentData = {
        id: Date.now(),
        title: title,
        slug: slug,
        content: content,
        excerpt: excerpt,
        type: type,
        status: status,
        category: category,
        tags: tags,
        author: currentUser.name,
        date: new Date().toISOString(),
        views: 0,
        comments: 0
    };
    
    // Add to content array (in real app, this would be saved to database)
    window.contentData.push(contentData);
    
    // Close modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('contentEditorModal'));
    modal.hide();
    
    // Update UI
    if (currentSection === 'content') {
        loadContentData();
    }
    
    showNotification(`Content ${status} successfully!`, 'success');
}

// Media management
function loadMediaData() {
    renderMediaGrid();
}

function renderMediaGrid() {
    const mediaGrid = document.getElementById('mediaGrid');
    
    mediaGrid.innerHTML = mediaData.map(media => `
        <div class="media-item" onclick="selectMedia(${media.id})">
            <img src="${media.thumbnail}" alt="${media.name}" class="media-thumbnail">
            <div class="media-info">
                <div class="media-name">${media.name}</div>
                <div class="media-details">
                    ${media.type} • ${formatFileSize(media.size)}
                </div>
            </div>
        </div>
    `).join('');
}

function showMediaUpload() {
    // Create file input and trigger click
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = 'image/*,video/*,audio/*,.pdf,.doc,.docx';
    
    input.onchange = function(e) {
        const files = Array.from(e.target.files);
        uploadFiles(files);
    };
    
    input.click();
}

function uploadFiles(files) {
    files.forEach(file => {
        const media = {
            id: Date.now() + Math.random(),
            name: file.name,
            type: file.type,
            size: file.size,
            thumbnail: URL.createObjectURL(file),
            uploadDate: new Date().toISOString(),
            uploader: currentUser.name
        };
        
        mediaData.push(media);
    });
    
    renderMediaGrid();
    showNotification(`${files.length} file(s) uploaded successfully!`, 'success');
}

function selectMedia(id) {
    const media = mediaData.find(m => m.id === id);
    if (media) {
        showNotification(`Selected: ${media.name}`, 'info');
    }
}

// User management
function loadUsersData() {
    renderUsersTable();
}

function renderUsersTable() {
    const tbody = document.getElementById('usersTable');
    
    tbody.innerHTML = userData.map(user => `
        <tr>
            <td>
                <img src="${user.avatar}" alt="${user.name}" class="avatar">
            </td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>
                <span class="badge bg-primary">${user.role}</span>
            </td>
            <td>
                <span class="status-badge status-${user.status}">${user.status}</span>
            </td>
            <td>${formatDate(user.lastLogin)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editUser(${user.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteUser(${user.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function showAddUser() {
    showNotification('Add user functionality would be implemented here', 'info');
}

function editUser(id) {
    showNotification('Edit user functionality would be implemented here', 'info');
}

function deleteUser(id) {
    if (confirm('Are you sure you want to delete this user?')) {
        userData = userData.filter(u => u.id !== id);
        renderUsersTable();
        showNotification('User deleted successfully', 'success');
    }
}

// Settings management
function loadSettingsData() {
    // Settings are already loaded in the form
}

function handleSettingsSave(e) {
    e.preventDefault();
    
    const settings = {
        siteName: document.getElementById('siteName').value,
        siteDescription: document.getElementById('siteDescription').value,
        siteUrl: document.getElementById('siteUrl').value,
        adminEmail: document.getElementById('adminEmail').value,
        timezone: document.getElementById('timezone').value
    };
    
    // Save settings (in real app, would save to database)
    localStorage.setItem('cmsSettings', JSON.stringify(settings));
    
    showNotification('Settings saved successfully!', 'success');
}

// Statistics and utilities
function updateStatistics() {
    const totalContent = contentData.length;
    const totalViews = contentData.reduce((sum, content) => sum + content.views, 0);
    const totalUsers = userData.length;
    const totalComments = contentData.reduce((sum, content) => sum + content.comments, 0);
    
    // Update sidebar stats
    document.getElementById('totalViews').textContent = totalViews.toLocaleString();
    document.getElementById('totalComments').textContent = totalComments.toLocaleString();
    document.getElementById('totalUsers').textContent = totalUsers;
}

function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.content-checkbox');
    
    checkboxes.forEach(checkbox => {
        checkbox.checked = selectAll.checked;
    });
}

// TinyMCE initialization
function initializeTinyMCE() {
    tinymce.init({
        selector: '#contentEditor',
        height: 400,
        menubar: false,
        plugins: [
            'advlist autolink lists link image charmap print preview anchor',
            'searchreplace visualblocks code fullscreen',
            'insertdatetime media table paste code help wordcount'
        ],
        toolbar: 'undo redo | formatselect | bold italic backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | help',
        content_css: '//www.tiny.cloud/css/codepen.min.css'
    });
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function generateSlug(title) {
    return title.toLowerCase()
        .replace(/[^a-zA-Z0-9 ]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim('-');
}

function showNotification(message, type = 'info') {
    // Create toast notification
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : type} border-0`;
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="fas fa-${getIconForType(type)} me-2"></i>
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Remove toast element after hiding
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

function getIconForType(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Load sample data
function loadSampleData() {
    // This would typically come from an API
    // Loading from data.js file
    if (typeof window.sampleContentData !== 'undefined') {
        contentData = window.sampleContentData;
    }
    
    if (typeof window.sampleUserData !== 'undefined') {
        userData = window.sampleUserData;
    }
    
    if (typeof window.sampleMediaData !== 'undefined') {
        mediaData = window.sampleMediaData;
    }
}

// Export for global access
window.FlexCMS = {
    showSection,
    showAddContent,
    editContent,
    deleteContent,
    showMediaUpload,
    showAddUser,
    logout,
    saveAsDraft,
    publishContent
};