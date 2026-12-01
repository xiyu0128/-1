if (!requireAuth()) {
    throw new Error('Authentication required');
}

setupNav();
