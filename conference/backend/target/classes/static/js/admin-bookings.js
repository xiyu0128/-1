let allAdminBookings = [];

async function loadAdminBookings() {
    try {
        const result = await apiGet('/bookings/all');
        if (result.code === 200) {
            allAdminBookings = result.data;
            renderAdminBookings();
        }
    } catch (e) {
        console.error('Failed to load admin bookings', e);
    }
}

function renderAdminBookings() {
    const tbody = document.getElementById('adminBookingsTbody');
    if (allAdminBookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-cell">暂无预订记录</td></tr>';
        return;
    }

    tbody.innerHTML = allAdminBookings.map(b => `
        <tr>
            <td>${b.title}</td>
            <td>${b.room.name}</td>
            <td>${b.user.username}</td>
            <td>${formatDateTime(b.startTime)}</td>
            <td>${formatDateTime(b.endTime)}</td>
            <td>${b.attendees}人</td>
            <td>
                <span class="status-badge ${b.status === 'APPROVED' ? 'status-approved' : 'status-cancelled'}">
                    ${b.status === 'APPROVED' ? '进行中' : '已取消'}
                </span>
            </td>
            <td>
                ${b.status === 'APPROVED' ? `<button class="btn btn-danger btn-sm" onclick="adminCancelBooking(${b.id})">取消</button>` : '-'}
            </td>
        </tr>
    `).join('');
}

async function adminCancelBooking(bookingId) {
    if (!confirm('确定要取消这个预订吗？')) return;
    const user = getCurrentUser();
    if (!user) return;

    try {
        const result = await apiPut(`/bookings/${bookingId}/cancel`, {}, { userId: user.id });
        if (result.code === 200) {
            showToast('已取消预订');
            loadAdminBookings();
            updateUnreadBadge();
        } else {
            showToast(result.message || '取消失败', 'error');
        }
    } catch (e) {
        showToast('网络错误', 'error');
    }
}

document.addEventListener('DOMContentLoaded', loadAdminBookings);
