async function loadAdminRooms() {
    try {
        const result = await apiGet('/rooms');
        if (result.code === 200) {
            renderAdminRooms(result.data);
        }
    } catch (e) {
        console.error('Failed to load rooms', e);
    }
}

function renderAdminRooms(rooms) {
    const grid = document.getElementById('adminRoomGrid');
    if (rooms.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--gray-400);">暂无会议室</div>';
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
                    <span class="room-meta-item">
                        <span class="status-badge ${room.status === 'AVAILABLE' ? 'status-available' : 'status-unavailable'}">
                            ${room.status === 'AVAILABLE' ? '可用' : '不可用'}
                        </span>
                    </span>
                </div>
                <div class="room-meta" style="margin-bottom:16px;">
                    <span class="room-meta-item"><span class="icon">🛠️</span>${room.equipment || '无特殊设备'}</span>
                </div>
                <div class="room-card-actions">
                    <button class="btn btn-outline btn-sm" onclick="editRoom(${room.id}, '${room.name}', ${room.capacity}, '${room.location || ''}', '${(room.equipment || '').replace(/'/g, "\\'")}', '${room.imageUrl || ''}', '${room.status}')">编辑</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteRoom(${room.id}, '${room.name}')">删除</button>
                </div>
            </div>
        </div>
    `).join('');
}

function showAddRoomModal() {
    document.getElementById('editRoomId').value = '';
    document.getElementById('roomModalTitle').textContent = '添加会议室';
    document.getElementById('roomName').value = '';
    document.getElementById('roomCapacity').value = '';
    document.getElementById('roomLocation').value = '';
    document.getElementById('roomEquipment').value = '';
    document.getElementById('roomImageUrl').value = '';
    document.getElementById('roomFormError').textContent = '';
    document.getElementById('roomModal').classList.add('show');
}

function editRoom(id, name, capacity, location, equipment, imageUrl, status) {
    document.getElementById('editRoomId').value = id;
    document.getElementById('roomModalTitle').textContent = '编辑会议室';
    document.getElementById('roomName').value = name;
    document.getElementById('roomCapacity').value = capacity;
    document.getElementById('roomLocation').value = location;
    document.getElementById('roomEquipment').value = equipment;
    document.getElementById('roomImageUrl').value = imageUrl;
    document.getElementById('roomFormError').textContent = '';
    document.getElementById('roomModal').classList.add('show');
}

function closeRoomModal() {
    document.getElementById('roomModal').classList.remove('show');
}

async function deleteRoom(id, name) {
    if (!confirm(`确定要删除会议室"${name}"吗？`)) return;

    try {
        const result = await apiDelete(`/rooms/${id}`);
        if (result.code === 200) {
            showToast('删除成功');
            loadAdminRooms();
        } else {
            showToast(result.message || '删除失败', 'error');
        }
    } catch (e) {
        showToast('网络错误', 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadAdminRooms();

    const roomForm = document.getElementById('roomForm');
    if (roomForm) {
        roomForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('editRoomId').value;
            const name = document.getElementById('roomName').value.trim();
            const capacity = parseInt(document.getElementById('roomCapacity').value);
            const location = document.getElementById('roomLocation').value.trim();
            const equipment = document.getElementById('roomEquipment').value.trim();
            const imageUrl = document.getElementById('roomImageUrl').value.trim();
            const errorEl = document.getElementById('roomFormError');

            if (!name || !capacity) {
                errorEl.textContent = '请填写名称和容量';
                return;
            }

            const data = { name, capacity, location, equipment, imageUrl };

            try {
                let result;
                if (id) {
                    result = await apiPut(`/rooms/${id}`, data);
                } else {
                    result = await apiPost('/rooms', data);
                }

                if (result.code === 200) {
                    showToast(id ? '更新成功' : '添加成功');
                    closeRoomModal();
                    loadAdminRooms();
                } else {
                    errorEl.textContent = result.message || '操作失败';
                }
            } catch (err) {
                errorEl.textContent = '网络错误，请稍后重试';
            }
        });
    }

    document.getElementById('roomModal').addEventListener('click', function(e) {
        if (e.target === this) closeRoomModal();
    });
});
