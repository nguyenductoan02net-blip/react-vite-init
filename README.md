# 🚀 Customer Rasa FE (React + Vite)

Dự án này clone của a này: https://github.com/alan2207/bulletproof-react
Dự án Frontend cho ứng dụng Customer Rasa, được xây dựng trên nền tảng **React 19**, **Vite**, **TypeScript**, và tổ chức theo kiến trúc **Bulletproof React** (Modular Feature-based Architecture).

---

## 🛠️ Công nghệ & Thư viện chính (Tech Stack)

- **Core**: [React 19](https://react.dev/), [TypeScript 5/7](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Styling & UI**: [Tailwind CSS v4](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Lucide React Icons](https://lucide.dev/), [Class Variance Authority (CVA)](https://cva.style/docs)
- **State Management & Data Fetching**: [TanStack React Query v5](https://tanstack.com/query/latest), [Zustand](https://zustand-demo.pmnd.rs/)
- **Forms & Validation**: [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/)
- **Routing**: [React Router](https://reactrouter.com/)
- **Testing & Tooling**:
  - Unit/Integration Testing: [Vitest](https://vitest.dev/), [Testing Library](https://testing-library.com/)
  - E2E Testing: [Playwright](https://playwright.dev/)
  - Component Documentation: [Storybook 10](https://storybook.js.org/)
  - Code Generator: [Plop.js](https://plopjs.com/)

---

## 📂 Cấu trúc thư mục (Project Structure)

Dự án áp dụng mô hình tổ chức theo tính năng (Feature-based module):

src/features/my-feature/
├── api/ # Các hàm gọi API & Custom React Query hooks (useGetItems, useCreateItem...)
├── components/ # Các UI Component riêng cho tính năng này
├── hooks/ # Custom hooks riêng cho tính năng này
├── types/ # TypeScript interfaces/types riêng cho tính năng này
└── index.ts # Entry point xuất ra các thành phần dùng ngoài module

---

## 🚀 Hướng dẫn khởi chạy (Getting Started)

### Yêu cầu tiên quyết (Prerequisites)

- **Node.js**: >= 20.0.0
- **Yarn**: >= 1.22.0

### Các bước cài đặt (Installation)

1. **Clone repository và di chuyển vào thư mục dự án:**
   ```bash
   git clone <repository-url>
   cd customer-rasa-fe

   ```

cp .env.example .env
VITE_APP_API_URL=https://api.bulletproofapp.com
VITE_APP_ENABLE_API_MOCKING=true

yarn install
yarn dev

🤝 Đóng góp & Quy chuẩn Code (Code Style & Best Practices)
Tuân thủ kiểm tra type của TypeScript trước khi commit code (yarn check-types).
Luôn kiểm tra code style (yarn lint) và định dạng tự động với Prettier.
Husky & lint-staged đã được thiết lập tự động để kiểm tra code trước mỗi lượt commit.
