<!--
  NotFound.vue - Trang 404 không tìm thấy
  Hiển thị khi người dùng truy cập đường dẫn không tồn tại
  Cung cấp nút quay về trang chủ
-->
<template>
  <div class="not-found">
    <div class="not-found-content">
      <h1 class="error-code">404</h1>
      <h2 class="error-title">Không tìm thấy trang</h2>
      <p class="error-text">
        Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
      </p>
      <router-link to="/" class="btn btn-primary">
        Về trang chủ
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  min-height: calc(100vh - var(--header-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8);
  text-align: center;
}

.error-code {
  font-size: 120px;
  font-weight: var(--font-bold);
  color: var(--gray-200);
  line-height: 1;
  margin-bottom: var(--space-4);
}

.error-title {
  font-size: var(--text-2xl);
  margin-bottom: var(--space-4);
}

.error-text {
  color: var(--text-secondary);
  margin-bottom: var(--space-8);
  max-width: 400px;
}
</style>
