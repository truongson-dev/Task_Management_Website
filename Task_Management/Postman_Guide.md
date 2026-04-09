# Hướng dẫn sử dụng Postman cho dự án Task Management

Dự án sử dụng các API cơ bản để quản lý Task và User. Dưới đây là các request mẫu.

## 1. Quản lý User

### 1.1. Lấy danh sách tất cả User
- **Method:** GET
- **URL:** `http://localhost:8080/api/v1/users`
- **Description:** Trả về danh sách tất cả các User trong hệ thống.

### 1.2. Lấy thông tin User theo ID
- **Method:** GET
- **URL:** `http://localhost:8080/api/v1/users/{id}`
- **Example:** `http://localhost:8080/api/v1/users/1`

---

## 2. Quản lý Task

### 2.1. Lấy danh sách tất cả Task
- **Method:** GET
- **URL:** `http://localhost:8080/api/v1/tasks`

### 2.2. Lấy thông tin Task theo ID
- **Method:** GET
- **URL:** `http://localhost:8080/api/v1/tasks/{id}`

### 2.3. Tạo mới một Task
- **Method:** POST
- **URL:** `http://localhost:8080/api/v1/tasks`
- **Body (JSON):**
```json
{
    "title": "Học Spring Security",
    "description": "Tìm hiểu về Authentication và Authorization",
    "deadline": "2026-06-15",
    "status": "TODO",
    "urgent": true,
    "important": false,
    "userId": 1
}
```

### 2.4. Cập nhật một Task
- **Method:** PUT
- **URL:** `http://localhost:8080/api/v1/tasks/{id}`
- **Example:** `http://localhost:8080/api/v1/tasks/1`
- **Body (JSON):**
```json
{
    "title": "Học Spring Boot (Updated)",
    "description": "Học về JPA, REST API và Security",
    "deadline": "2026-05-20",
    "status": "IN_PROGRESS",
    "urgent": true,
    "important": true,
    "userId": 1
}
```

### 2.5. Xóa một Task
- **Method:** DELETE
- **URL:** `http://localhost:8080/api/v1/tasks/{id}`
- **Example:** `http://localhost:8080/api/v1/tasks/1`

---

## Lưu ý
- Đảm bảo MySQL đã chạy và cơ sở dữ liệu `TaskManagement` đã được tạo (sử dụng file `Task_Management.sql`).
- Kiểm tra cấu hình kết nối database trong `application.properties`.
- Chạy ứng dụng bằng cách chạy class `TaskManagementApplication.java` hoặc sử dụng lệnh `mvn spring-boot:run`.
