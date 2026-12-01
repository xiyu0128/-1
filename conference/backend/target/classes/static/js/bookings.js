let currentTab = 'all';
let allBookings = [];

async function loadBookings() {
    const user = getCurrentUser();
    if (!user) return;

    try {
        const result = await apiGet('/bookings', { userId: user.id });
        if (result.code === 200) {
            allBookings = result.data;
            renderBookings();
        }
    } catch (e) {
        console.error('Failed to load bookings', e);
    }
}

function renderBookings() {
    let filtered = allBookings;
    if (currentTab === 'active') {
        filtered = allBookings.filter(b => b.status === 'APPROVED');
    } else if (currentTab === 'cancelled') {
        filtered = allBookings.filter(b => b.status === 'CANCELLED');
    }

    const tbody = document.getElementById('bookingsTbody');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-cell">暂无预订记录</td></tr>';
        return;
    }

    tbody.innerHTML = filtered.map(b => `
        <tr>
            <td>${b.title}</td>
            <td>${b.room.name}</td>
            <td>${b.room.location || '-'}</td>
            <td>${formatDateTime(b.startTime)}</td>
            <td>${formatDateTime(b.endTime)}</td>
            <td>${b.attendees}人</td>
            <td>
                <span class="status-badge ${b.status === 'APPROVED' ? 'status-approved' : 'status-cancelled'}">
                    ${b.status === 'APPROVED' ? '进行中' : '已取消'}
                </span>
            </td>
            <td>
                ${b.status === 'APPROVED' ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${b.id})">取消</button>` : '-'}
            </td>
        </tr>
    `).join('');
}

async function cancelBooking(bookingId) {
    if (!confirm('确定要取消这个预订吗？')) return;
    const user = getCurrentUser();
    if (!user) return;

    try {
        const result = await apiPut(`/bookings/${bookingId}/cancel`, {}, { userId: user.id });
        if (result.code === 200) {
            showToast('取消成功');
            loadBookings();
            updateUnreadBadge();
        } else {
            showToast(result.message || '取消失败', 'error');
        }
    } catch (e) {
        showToast('网络错误', 'error');
    }
}

function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => {
        if (t.textContent.includes(tab === 'all' ? '全部' : tab === 'active' ? '进行中' : '已取消')) {
            t.classList.add('active');
        }
    });
    renderBookings();
}

document.addEventListener('DOMContentLoaded', loadBookings);
