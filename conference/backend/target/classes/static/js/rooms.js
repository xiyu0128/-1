async function searchRooms() {
    const date = document.getElementById('filterDate').value;
    const startTime = document.getElementById('filterStartTime').value;
    const endTime = document.getElementById('filterEndTime').value;
    const capacity = document.getElementById('filterCapacity').value;

    let startDateTime = null;
    let endDateTime = null;
    if (date && startTime && endTime) {
        startDateTime = `${date}T${startTime}:00`;
        endDateTime = `${date}T${endTime}:00`;
    }

    try {
        const result = await apiGet('/rooms/available', { capacity: capacity || undefined });
        if (result.code !== 200) {
            showToast('加载失败', 'error');
            return;
        }

        let rooms = result.data;
        let bookingsForDate = [];

        if (startDateTime && endDateTime) {
            const bookingsResult = await apiGet('/bookings/all');
            if (bookingsResult.code === 200) {
                const checkStart = new Date(startDateTime).getTime();
                const checkEnd = new Date(endDateTime).getTime();
                bookingsForDate = bookingsResult.data.filter(b => {
                    if (b.status !== 'APPROVED') return false;
                    const bStart = new Date(b.startTime).getTime();
                    const bEnd = new Date(b.endTime).getTime();
                    return bStart < checkEnd && bEnd > checkStart;
                });
            }

            const bookedRoomIds = new Set(bookingsForDate.map(b => b.room.id));
            rooms = rooms.filter(r => !bookedRoomIds.has(r.id));
        }

        renderRoomGrid(rooms, bookingsForDate.length > 0);
    } catch (e) {
        console.error('Failed to search rooms', e);
        showToast('搜索失败', 'error');
    }
}

function renderRoomGrid(rooms, hasFiltered) {
    const grid = document.getElementById('roomGrid');
    if (rooms.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--gray-400);">
            <div style="font-size:48px;margin-bottom:16px;">🏢</div>
            <p>${hasFiltered ? '该时段没有可用会议室，请调整筛选条件' : '暂无可用会议室'}</p>
        </div>`;
        return;
    }

    grid.innerHTML = rooms.map(room => `
        <div class="room-card">
            <div class="room-card-image">🏢</div>
            <div class="room-card-body">
                <h3>${room.name}</h3>
                <div class="room-meta">
                    <span class="room-meta-item"><span class="icon">👥</span>${room.capacity}人</span>
                    <span class="room-meta-item"><span class="icon">📍</span>${room.location || '-'}</span>
                </div>
                <div class="room-meta" style="margin-bottom:16px;">
                    <span class="room-meta-item"><span class="icon">🛠️</span>${room.equipment || '无特殊设备'}</span>
                </div>
                <div class="room-card-actions">
                    <button class="btn btn-primary btn-sm" onclick="openBookingModal(${room.id}, '${room.name}', ${room.capacity}, '${room.location || ''}')">预订</button>
                </div>
            </div>
        </div>
    `).join('');
}

function openBookingModal(roomId, roomName, capacity, location) {
    document.getElementById('bookingRoomId').value = roomId;
    const preview = document.getElementById('roomPreview');
    preview.innerHTML = `<h3>${roomName}</h3><p>容量：${capacity}人 | 位置：${location}</p>`;

    const dateInput = document.getElementById('filterDate').value;
    const startTimeInput = document.getElementById('filterStartTime').value;
    const endTimeInput = document.getElementById('filterEndTime').value;

    if (dateInput && startTimeInput && endTimeInput) {
        document.getElementById('bookingStartTime').value = `${dateInput}T${startTimeInput}`;
        document.getElementById('bookingEndTime').value = `${dateInput}T${endTimeInput}`;
    }

    document.getElementById('bookingError').textContent = '';
    document.getElementById('bookingModal').classList.add('show');
}

function closeBookingModal() {
    document.getElementById('bookingModal').classList.remove('show');
}

document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('filterDate').value = today;

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const user = getCurrentUser();
            if (!user) return;

            const roomId = parseInt(document.getElementById('bookingRoomId').value);
            const title = document.getElementById('bookingTitle').value.trim();
            const attendees = parseInt(document.getElementById('bookingAttendees').value);
            const startTime = document.getElementById('bookingStartTime').value;
            const endTime = document.getElementById('bookingEndTime').value;
            const errorEl = document.getElementById('bookingError');

            if (!title || !attendees || !startTime || !endTime) {
                errorEl.textContent = '请填写所有必填项';
                return;
            }
            if (new Date(endTime) <= new Date(startTime)) {
                errorEl.textContent = '结束时间必须晚于开始时间';
                return;
            }

            try {
                const result = await apiPost('/bookings', {
                    roomId, title, attendees, startTime, endTime
                }, { userId: user.id });

                if (result.code === 200) {
                    showToast('预订成功');
                    closeBookingModal();
                    searchRooms();
                    updateUnreadBadge();
                } else {
                    errorEl.textContent = result.message || '预订失败';
                }
            } catch (err) {
                errorEl.textContent = '网络错误，请稍后重试';
            }
        });
    }

    document.getElementById('bookingModal').addEventListener('click', function(e) {
        if (e.target === this) closeBookingModal();
    });

    searchRooms();
});
