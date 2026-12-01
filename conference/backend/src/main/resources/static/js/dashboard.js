async function loadDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById('welcomeMsg').textContent = `欢迎回来，${user.username}`;

    try {
        const [roomsResult, bookingsResult, myBookingsResult, unreadResult] = await Promise.all([
            apiGet('/rooms/available'),
            apiGet('/bookings/all'),
            apiGet('/bookings', { userId: user.id }),
            apiGet('/notifications/unread-count', { userId: user.id })
        ]);

        if (roomsResult.code === 200) {
            document.getElementById('roomCount').textContent = roomsResult.data.length;
        }

        if (myBookingsResult.code === 200) {
            const activeBookings = myBookingsResult.data.filter(b => b.status === 'APPROVED');
            document.getElementById('myBookings').textContent = activeBookings.length;
        }

        if (unreadResult.code === 200 && unreadResult.data != null) {
            document.getElementById('unreadCount').textContent = unreadResult.data;
        }

        if (bookingsResult.code === 200) {
            const today = new Date().toISOString().split('T')[0];
            const todayBookings = bookingsResult.data.filter(b => {
                const startDate = b.startTime ? b.startTime.split('T')[0] : '';
                return startDate === today && b.status === 'APPROVED';
            });
            document.getElementById('todayBookings').textContent = todayBookings.length;

            const tbody = document.querySelector('#todayTable tbody');
            if (todayBookings.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">暂无今日会议</td></tr>';
            } else {
                tbody.innerHTML = todayBookings.map(b => `
                    <tr>
                        <td>${b.title}</td>
                        <td>${b.room.name}</td>
                        <td>${formatDateTime(b.startTime)} - ${formatDateTime(b.endTime)}</td>
                        <td>${b.attendees}人</td>
                        <td>${b.user.username}</td>
                        <td><span class="status-badge status-approved">进行中</span></td>
                    </tr>
                `).join('');
            }
        }
    } catch (e) {
        console.error('Failed to load dashboard', e);
    }
}

document.addEventListener('DOMContentLoaded', loadDashboard);
