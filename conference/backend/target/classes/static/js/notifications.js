async function loadNotifications() {
    const user = getCurrentUser();
    if (!user) return;

    try {
        const result = await apiGet('/notifications', { userId: user.id });
        if (result.code === 200) {
            renderNotifications(result.data);
        }
    } catch (e) {
        console.error('Failed to load notifications', e);
    }
}

function renderNotifications(notifications) {
    const list = document.getElementById('notificationList');
    if (!notifications || notifications.length === 0) {
        list.innerHTML = '<div style="text-align:center;padding:60px 20px;color:var(--gray-400);">暂无通知</div>';
        return;
    }

    const typeConfig = {
        BOOKING_CONFIRMED: { icon: '✅', className: 'confirmed' },
        CANCELLED: { icon: '❌', className: 'cancelled' },
        REMINDER: { icon: '🔔', className: 'reminder' }
    };

    list.innerHTML = notifications.map(n => {
        const config = typeConfig[n.type] || { icon: '📋', className: '' };
        return `
            <div class="notification-item ${n.isRead ? '' : 'unread'}" onclick="markAsRead(${n.id})">
                <div class="notification-icon ${config.className}">${config.icon}</div>
                <div class="notification-content">
                    <p>${n.message}</p>
                    <span class="time">${formatDateTime(n.createdAt)}</span>
                </div>
                ${!n.isRead ? '<span style="color:var(--primary);font-size:12px;">未读</span>' : ''}
            </div>
        `;
    }).join('');
}

async function markAsRead(notificationId) {
    try {
        await apiPut(`/notifications/${notificationId}/read`, {});
        loadNotifications();
        updateUnreadBadge();
    } catch (e) {
        console.error('Failed to mark as read', e);
    }
}

async function markAllAsRead() {
    const user = getCurrentUser();
    if (!user) return;

    try {
        await apiPut('/notifications/read-all', {}, { userId: user.id });
        loadNotifications();
        updateUnreadBadge();
        showToast('已全部标记为已读');
    } catch (e) {
        showToast('操作失败', 'error');
    }
}

document.addEventListener('DOMContentLoaded', loadNotifications);
