# 🤖 AGENTS.md — Hướng Dẫn Kiến Trúc & Quy Chuẩn Bắt Buộc Cho Mọi AI Assistant

> **⚠️ BẮT BUỘC ĐỌC TOÀN BỘ TÀI LIỆU NÀY TRƯỚC KHI THỰC HIỆN BẤT KỲ THAO TÁC NÀO.**
> Đây là **Nguồn Sự Thật Duy Nhất (Single Source of Truth)** về kiến trúc, cấu trúc thư mục, quy tắc phân quyền mã nguồn, và chuẩn mực TypeScript của dự án `agency-shipping-fe`.
> Mọi AI Assistant (Antigravity, Cursor, Claude, Copilot, ChatGPT, Gemini...) và lập trình viên **PHẢI TUÂN THỦ 100%**.
> **TUYỆT ĐỐI KHÔNG ĐƯỢC tự ý thay đổi kiến trúc hoặc phá vỡ các quy tắc đã thiết lập.**

---

## 1. Tổng Quan Công Nghệ Hệ Thống

| Thành phần             | Công nghệ / Thư viện chuẩn                                              | Ghi chú kiến trúc                                                |
| :--------------------- | :---------------------------------------------------------------------- | :--------------------------------------------------------------- |
| **Framework**          | Vite 8 + React Router 8                                                 | Kiến trúc SPA Client-Side Routing, lazy route modules            |
| **UI Library**         | React 19                                                                | Hooks, Suspense, Error Boundary                                  |
| **Language**           | TypeScript 7                                                            | **`strict: true`, `noImplicitAny: true`**                        |
| **Styling**            | Tailwind CSS 4 (`@tailwindcss/vite`) + Radix UI + CVA + `cn()`          | CSS token variables (`src/index.css`), Dark mode, Fonts          |
| **HTTP Client**        | Axios (`src/lib/api-client.ts`)                                         | Interceptor gắn credentials, xử lý lỗi & bắn notification tự động |
| **Server State**       | TanStack React Query 5                                                  | Cache, staleTime, mutation hooks                                 |
| **Client State**       | Zustand 5 (persist middleware)                                          | Filters store, Settings store, Locale store, Notifications       |
| **Forms & Validation** | React Hook Form 7 + Zod 4 + `@hookform/resolvers`                       | Strict typing, runtime schema validation (`validation.*` keys)   |
| **i18n (Bilingual)**   | TypeScript Dictionaries (`src/locales/{vi,en}.ts`) + `src/lib/i18n.tsx` | Song ngữ VI / EN, Zustand persist + `document.documentElement.lang` |
| **SEO / Head**         | `react-helmet-async` (`src/components/seo/head.tsx`)                    | Quản lý `<title>` và meta tags phía client                       |
| **Testing**            | Vitest 4 + Testing Library + Playwright                                 | Unit & Integration tests                                         |
| **Package Manager**    | Yarn 1.x (`node >= 20`)                                                 | —                                                                |
| **Path Alias**         | `@/*` → `./src/*`                                                       | Tuyệt đối dùng alias, không dùng relative path dài               |

---

## 2. ⛔ QUY TẮC BẮT BUỘC SỐ 0: TRIỆT TIÊU LỖI `noImplicitAny`

> [!CAUTION]
> **Lỗi thường gặp:** `Parameter 'value' implicitly has an 'any' type` hoặc `Parameter 'e' implicitly has an 'any' type`.
> **Nguyên nhân:** Dự án kích hoạt `"strict": true` trong `tsconfig.json`. Mọi tham số không khai báo type sẽ bị TypeScript báo lỗi và làm gãy build ngay lập tức.

### Các nguyên tắc vàng chống lỗi `noImplicitAny`:

1. **100% Tham Số Phải Được Khai Báo Type Tường Minh (Explicit Typing):**
   - Mọi hàm, arrow function, callback trong `.map()`, `.filter()`, `.reduce()`, `.find()` bắt buộc phải có type nếu TypeScript không tự suy luận được từ nguồn dữ liệu.
2. **Tuyệt Đối Cấm Dùng Kiểu `any`:**
   - Nếu chưa xác định chắc chắn kiểu dữ liệu, bắt buộc dùng `unknown` kết hợp Type Narrowing (`typeof`, `instanceof`, Custom Type Guards) hoặc Generic `<T>`.
3. **React Event Handlers Phải Dùng Đúng Event Type:**
   - `onChange={(e: React.ChangeEvent<HTMLInputElement>) => ...}`
   - `onClick={(e: React.MouseEvent<HTMLButtonElement>) => ...}`
   - `onSubmit={(e: React.FormEvent<HTMLFormElement>) => ...}`
4. **Zod Custom Validations (`.refine()`, `.transform()`):**
   - Luôn chỉ định type tham số trong callback: `.refine((val: string) => ...)` hoặc `.refine((data: SchemaType) => ...)`.
5. **State Updaters (React useState & Zustand):**
   - Cung cấp generic type rõ ràng: `setFilters((prev: FilterRecord) => ({ ...prev, [field]: value }))`.

### Bảng đối chiếu Code Sai ❌ vs Code Đúng ✅:

```ts
// ❌ SAI: Gây lỗi Parameter 'item' implicitly has an 'any' type
const ids = items.map((item) => item.id);

// ✅ ĐÚNG: Khai báo type rõ ràng cho mảng hoặc tham số
const ids = items.map((item: ListItem) => item.id);
// hoặc đảm bảo items được định kiểu mảng chuẩn: const items: ListItem[] = ...;

// ❌ SAI: Gây lỗi Parameter 'e' / 'value' implicitly has an 'any' type
<input onChange={(e) => setValue(e.target.value)} />
<CustomSelect onChange={(value) => handleSelect(value)} />

// ✅ ĐÚNG:
<input onChange={(e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value)} />
<CustomSelect onChange={(value: string) => handleSelect(value)} />

// ❌ SAI: Zod refine không định kiểu tham số
z.object({ password: z.string(), confirm: z.string() })
  .refine((val) => val.password === val.confirm);

// ✅ ĐÚNG:
z.object({ password: z.string(), confirm: z.string() })
  .refine((val: { password: string; confirm: string }) => val.password === val.confirm, {
    message: 'validation.passwordMismatch',
    path: ['confirm'],
  });

// ❌ SAI: Hàm helper không định kiểu tham số
export const formatCurrency = (amount) => `${amount} đ`;

// ✅ ĐÚNG:
export const formatCurrency = (amount: number | string): string => {
  const numeric = typeof amount === 'string' ? Number(amount) : amount;
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(numeric);
};
```

---

## 3. 🎯 QUY TẮC BẮT BUỘC SỐ 1: VIẾT CODE ĐƠN GIẢN, TƯỜNG MINH & TRÁNH TẠO HÀM THỪA THÃI (KISS & YAGNI)

> [!IMPORTANT]
> **Nguyên tắc tối thượng:** Code phải đơn giản, tường minh (explicit), dễ đọc, dễ hiểu, và dễ bảo trì.
> Tuyệt đối **KHÔNG OVER-ENGINEERING**, không tạo các tầng trừu tượng (abstraction layers) giả lập, và không viết thêm các hàm/hook không cần thiết khi không mang lại giá trị thực tế.

### Các nguyên tắc cốt lõi:

1. **Tuyệt Đối Tránh Tạo Hàm / Hook Không Cần Thiết:**
   - **Không viết wrapper functions vô nghĩa:** Tuyệt đối không tạo hàm bọc chỉ để gọi lại một hàm sẵn có của framework/thư viện mà không thêm bất kỳ logic nào (pass-through functions).
   - **Ưu tiên Inline cho logic 1–2 dòng:** Nếu logic đơn giản và chỉ dùng tại một chỗ duy nhất, hãy viết trực tiếp tại vị trí gọi thay vì tách thành một file helper hay function riêng gây phân mảnh mã nguồn.
   - **Chỉ tách hàm khi có nhu cầu tái sử dụng thực tế (Reuse):** Chỉ tạo helper function hoặc custom hook khi logic đó được gọi từ **từ 2–3 nơi trở lên** hoặc logic nghiệp vụ quá dài (> 20–30 dòng) cần tách biệt để dễ unit test.

2. **Code Phải Tường Minh (Explicit Over Clever):**
   - Viết code rõ nghĩa, thẳng thắn (straightforward); tuyệt đối không lạm dụng "clever code", toán tử 3 ngôi lồng nhau phức tạp (`a ? b ? c : d : e`), hay metaprogramming rườm rà.
   - Đặt tên biến, hàm, component thể hiện đúng 100% mục đích nghiệp vụ (`isCreateOrderDialogOpen`, `handleSubmitOrder`).

3. **Triệt Để Tuân Thủ Triết Lý YAGNI (You Aren't Gonna Need It):**
   - Chỉ giải quyết đúng bài toán và phạm vi yêu cầu hiện tại dựa trên hợp đồng API backend.
   - Không tự ý phỏng đoán tính năng trong tương lai để sinh ra các hàm "dự phòng", các generic quá phức tạp, hoặc các tham số cấu hình thừa thãi mà hiện tại không ai sử dụng.

4. **Giữ Component Gọn Gàng, Tránh Phân Tách Thái Quá:**
   - Không tách nhỏ component thành nhiều sub-components vụn vặt (3–5 dòng) nếu chúng chỉ render vài thẻ HTML và chỉ thuộc về riêng component cha đó.
   - Giữ luồng dữ liệu (props, state) phẳng và trực quan nhất có thể để người đọc trace code dễ dàng.

5. **Tuyệt Đối Không Tự Ý Viết Hoặc Sửa Các Module Không Liên Quan Trong Prompt (Strict Scope Boundary):**
   - Chỉ được phép tạo mới hoặc chỉnh sửa đúng các file, component, API, module được chỉ định trực tiếp trong prompt của người dùng.
   - Tuyệt đối **CẤM**: Tự ý sinh ra các module mới không được yêu cầu, "tiện tay" sửa đổi hoặc refactor các module khác, tự ý cài thêm thư viện hay tạo các abstraction không liên quan.
   - Tuân thủ nguyên tắc: _"Làm đúng và đủ những gì được yêu cầu trong prompt — không thừa, không thiếu"_.

6. **Tự Rà Soát Lệch Dòng & Vỡ Giao Diện Sau Khi Test (Post-Test UI Alignment & Visual Inspection):**
   - Sau khi hoàn thành kiểm thử logic (Unit test, type check), **BẮT BUỘC** phải tự rà soát lại hiển thị trực quan của UI để phát hiện và khắc phục ngay các lỗi lệch dòng, vỡ khung:
     - **Thẳng hàng trục tọa độ (Flex/Grid Alignment):** Luôn dùng `items-center` khi kết hợp Icon + Text + Badge + Button. Đảm bảo baseline không bị giật, icon không lệch lên/xuống so với chữ.
     - **Chống tràn văn bản & vỡ độ rộng (Text Overflow):** Luôn dùng `truncate`, `line-clamp-1` kết hợp `min-w-0` cho các trường thông tin dễ bị dài (tên, mã, email, địa chỉ), không để văn bản làm đẩy bung chiều rộng container hoặc che khuất các nút thao tác.
     - **Căn chỉnh bảng Table ngay ngắn:** Tiêu đề cột `<th>` và dữ liệu dòng `<td>` phải căn lề đồng nhất (văn bản căn trái, trạng thái/badge/số căn giữa, nút hành động căn phải `text-right`). Padding đồng nhất (`px-3 py-2.5`).
     - **Độ cao & Scroll đồng bộ:** Các cột song song trong Dashboard/Split layout phải có cùng độ cao cố định (`h-[...]`) và vùng scroll độc lập (`overflow-y-auto`), không để một cột quá dài làm xô lệch toàn trang.

### Bảng đối chiếu Code Thừa Thãi ❌ vs Code Đơn Giản, Tường Minh ✅:

```tsx
// ❌ SAI: Tạo hàm wrapper chỉ để forward lệnh gọi (vô nghĩa, rườm rà)
const navigateToDiscussions = () => {
  navigate(paths.app.discussions.getHref());
};
// ❌ SAI: Tách helper 1 dòng chỉ dùng đúng 1 lần trong component
const renderOrderTitle = (order: OrderItem) => `Đơn hàng #${order.id}`;

// ✅ ĐÚNG: Gọi trực tiếp và viết inline tường minh, đơn giản:
const navigate = useNavigate();
<Button onClick={() => navigate(paths.app.discussions.getHref())}>Xem danh sách</Button>
<span className="font-semibold">Đơn hàng #{order.id}</span>

// ❌ SAI: Tạo custom hook rườm rà chỉ để bọc 1 state Boolean đơn giản
const useModalState = () => {
  const [open, setOpen] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  return { open, handleOpen, handleClose };
};

// ✅ ĐÚNG: Dùng hook useDisclosure có sẵn của dự án hoặc useState cơ bản:
const createDialog = useDisclosure(); // Đã có sẵn trong src/hooks/use-disclosure.ts

// ❌ SAI: Over-engineering viết logic phức tạp xử lý các case viển vông chưa có
const processFilter = <T extends Record<string, unknown>>(data: T, mapper?: (val: unknown) => unknown, fallbackStrategy?: 'default' | 'strict') => { ... };

// ✅ ĐÚNG: Viết logic xử lý tập trung, đúng trọng tâm yêu cầu:
const filterParams = { search: search.trim() || undefined, page, limit };
```

---

## 4. 🌐 QUY TẮC BẮT BUỘC SỐ 2: CHUẨN HÓA SONG NGỮ (VI / EN) — CẤM HARDCODE TEXT UI

> [!IMPORTANT]
> **Nguyên tắc bắt buộc:** Ứng dụng hỗ trợ chuyển đổi song ngữ trực tiếp **Tiếng Việt (`vi`) ↔ Tiếng Anh (`en`)**.
> Mọi AI Assistant và lập trình viên khi thêm mới hoặc chỉnh sửa giao diện **PHẢI tuân thủ 100% chuẩn i18n**, tuyệt đối **KHÔNG hardcode text hiển thị**.

### Các quy chuẩn bắt buộc về i18n:

1. **100% Chuỗi Hiển Thị UI Phải Dùng `useI18n()` / `t(...)`:**
   - Tuyệt đối **CẤM** viết cứng chuỗi tiếng Việt hoặc tiếng Anh trong JSX, `placeholder`, `title`, `aria-label`, `label`, nút bấm, dialog/modal confirm, thông báo toast, trạng thái rỗng (empty state), hoặc tiêu đề cột bảng.
   - Trong React components, dùng `const { t } = useI18n();` và gọi `t('namespace.key')` hoặc `t('namespace.key', { param: value })`.
   - Ứng dụng là Vite SPA (client-side), toàn bộ cây component được bọc trong `<LocaleProvider>` tại `src/app/provider.tsx`.

2. **Đồng Bộ Tuyệt Đối Hai Từ Điển `src/locales/vi.ts` & `src/locales/en.ts`:**
   - Mọi key mới thêm vào `src/locales/vi.ts` **BẮT BUỘC** phải có bản dịch Tiếng Anh tương ứng tại đúng cấu trúc lồng nhau trong `src/locales/en.ts`.
   - Type `TranslationDictionary` (suy từ `vi`) được kiểm tra compile-time bởi TypeScript để đảm bảo `en.ts` không bao giờ thiếu hoặc lệch key.
   - Hỗ trợ nội suy biến bằng cú pháp `{{varName}}` (ví dụ: `'Tổng {{count}} đơn hàng'`).

3. **Zod Validation Schemas Phải Trả Về Translation Key (`validation.*`):**
   - Trong `src/schemas/*.ts`, **KHÔNG** viết thông báo lỗi hardcode; phải dùng key thuộc nhóm `validation.*` (ví dụ: `'validation.required'`, `'validation.invalidEmail'`).
   - Component `<Error />` (`src/components/ui/form/error.tsx`) hoặc chỗ hiển thị `error?.message` sẽ tự động kiểm tra `isTranslationKey(msg) ? t(msg) : msg`, giúp thông báo lỗi tự đổi ngôn ngữ ngay lập tức khi người dùng chuyển VI ↔ EN.

4. **Cấu Hình Navigation & State Phải Thuần Serialized Keys:**
   - Khi cấu hình menu điều hướng hoặc lưu trạng thái lỗi cục bộ trong React state, ưu tiên dùng translation key (`TranslationKey | null`) và render `t(errorKey)` thay vì lưu chuỗi cứng.

5. **Giữ Nguyên URL & Đồng Bộ `document.documentElement.lang`:**
   - Không thay đổi URL route (`/app/*`, `/auth/*`) theo locale. Ngôn ngữ được lưu trong Zustand persist (`app-locale`) và tự động đồng bộ vào `document.documentElement.lang` và cookie `app_locale` qua `syncLocaleToDom`.

### Bảng đối chiếu Hardcode ❌ vs Chuẩn i18n ✅:

```tsx
// ❌ SAI: Hardcode chuỗi hiển thị, Zod message và state lỗi
<Button>Tạo đơn hàng</Button>
<input placeholder="Tìm theo mã đơn..." />
z.string().min(1, 'Vui lòng nhập tên khách hàng')
setErrorMsg('Vui lòng chọn chi nhánh');

// ✅ ĐÚNG: Dùng từ điển src/locales/{vi,en}.ts + useI18n() + validation keys
const { t } = useI18n();
<Button>{t('common.save')}</Button>
<input placeholder={t('common.search')} />
z.string().min(1, 'validation.required')
setErrorKey('validation.required');
```

---

## 5. Kiến Trúc Thư Mục & Phân Định Trách Nhiệm Chi Tiết

Mọi file mới tạo **BẮT BUỘC** phải đặt đúng thư mục theo bảng phân quyền sau:

```
src/
├── app/         # ═══ TẦNG ROUTING, PROVIDER & PAGES (React Router SPA) ═══
├── features/    # ═══ TẦNG TÍNH NĂNG NGHIỆP VỤ (Đóng gói module độc lập) ═══
├── components/  # ═══ TẦNG GIAO DIỆN DÙNG CHUNG (UI Design System, Layouts, SEO) ═══
├── lib/         # ═══ TẦNG WRAPPER CẤU HÌNH THƯ VIỆN BÊN NGOÀI & I18N ═══
├── locales/     # ═══ TẦNG TỪ ĐIỂN SONG NGỮ (vi.ts, en.ts, index.ts) ═══
├── schemas/     # ═══ TẦNG ZOD VALIDATION SCHEMAS (Xác thực Input) ═══
├── types/       # ═══ TẦNG TYPES & CONTRACTS TOÀN CỤC (API DTOs & Features) ═══
├── constants/   # ═══ TẦNG HẰNG SỐ & ENUMS DÙNG CHUNG (constants/enums/*.enum.ts) ═══
├── hooks/       # ═══ TẦNG CUSTOM HOOKS DÙNG CHUNG ═══
├── utils/       # ═══ TẦNG HÀM TIỆN ÍCH THUẦN TÚY (Pure Helpers) ═══
├── config/      # ═══ TẦNG CẤU HÌNH HỆ THỐNG (env, paths) ═══
├── assets/      # ═══ TẦNG TÀI NGUYÊN TĨNH (SVG, Lottie JSON, ảnh) ═══
└── testing/     # ═══ TẦNG TIỆN ÍCH KIỂM THỬ (Test Utilities & setup) ═══
```

### 5.1. `src/lib/` — Tầng Wrapper Các Thư Viện Bên Ngoài & i18n

- **Nhiệm vụ:** Là nơi duy nhất được cấu hình, bọc (wrap), và khởi tạo các thư viện bên ngoài (third-party libraries) để tái sử dụng toàn app.
- **Bao gồm:**
  - `api-client.ts`: Axios instance dùng chung (gắn credentials, interceptor trả `response.data`, bắn notification lỗi & xử lý 401 redirect).
  - `react-query.ts`: Cấu hình TanStack QueryClient, `queryConfig`, `MutationConfig` types.
  - `i18n.tsx`: `LocaleProvider`, `useI18n()`, `useLocaleStore`, `translate()`, `isTranslationKey()` quản lý chuyển đổi `vi` / `en`.
  - `auth.tsx`: Cấu hình xác thực `react-query-auth`, `ProtectedRoute`, `AuthLoader`.
  - `authorization.tsx`: Helpers kiểm tra quyền hiện có (`Authorization`, `useAuthorization`, `POLICIES`).
- **Điều cấm:**
  - ❌ **KHÔNG** viết UI Component dùng chung chung tại `src/lib/`.
  - ❌ **KHÔNG** viết nghiệp vụ riêng biệt của một feature cụ thể tại đây.

### 5.2. `src/schemas/` — Tầng Runtime Zod Validation Schemas

- **Nhiệm vụ:** Nơi tập trung toàn bộ các Zod schemas dùng để xác thực dữ liệu đầu vào của người dùng (Form inputs, Search filters, Query parameters, URL params, Mutation payloads).
- **Quy chuẩn bắt buộc:**
  - Thông báo lỗi trong schema **bắt buộc dùng key `validation.*`** từ `src/locales/` (không hardcode chữ).
  - Type suy diễn từ schema (`z.infer`) **bắt buộc phải được export ngay cùng file**:
    ```ts
    // src/schemas/auth.ts
    import { z } from 'zod';

    export const loginInputSchema = z.object({
      identifier: z.string().trim().min(1, 'validation.required'),
      password: z.string().min(1, 'validation.required'),
    });

    export type LoginInput = z.infer<typeof loginInputSchema>;
    ```
- **Điều cấm:**
  - ❌ **KHÔNG** chứa code gọi API hay logic UI.
  - ❌ **KHÔNG** định nghĩa pure interface mà không có schema runtime đi kèm.

### 5.3. `src/types/` — Tầng Hợp Đồng Dữ Liệu & Types Toàn Cục

- **Nhiệm vụ:** Định nghĩa tập trung toàn bộ TypeScript `interface` và `type` của API, Hợp đồng dữ liệu (API response / request DTOs), và types của bất kỳ feature nào.
- **Quy chuẩn bắt buộc:**
  1. **Tất cả các trường nhận từ Backend NestJS BẮT BUỘC dùng `snake_case`**:
     - `status_code`, `total_pages`, `created_at`, `updated_at`, `full_name`, `department_id`...
  2. **Chuẩn hóa Envelope `ApiResponse` từ Backend:**
     ```ts
     // src/types/api.ts
     export interface PaginationMeta {
       page?: number;
       limit?: number;
       total?: number;
       total_pages?: number;
       next_cursor?: string | null;
       has_more?: boolean;
     }

     export interface ApiResponse<T = unknown> {
       success: boolean;
       status_code: number;
       data: T;
       message?: string;
       metadata?: PaginationMeta;
     }

     export type PaginatedApiResponse<T> = ApiResponse<T[]> & {
       metadata: PaginationMeta;
     };
     ```
  3. **Mọi feature khi có Type/Interface API:** Khai báo tập trung trong `src/types/` (ví dụ `types/shipments.ts`, `types/upload.ts`).
- **Điều cấm:**
  - ❌ **KHÔNG** khai báo `enum` tại `src/types/` — toàn bộ `enum` bắt buộc đặt tại `src/constants/enums/` (xem mục 5.8).

### 5.4. `src/utils/` — Tầng Hàm Tiện Ích Thuần Túy (Pure Helpers)

- **Nhiệm vụ:** Chứa các hàm tính toán, chuyển đổi dữ liệu không có side-effect (pure functions) áp dụng cho các ca chung chung.
- **Bao gồm:**
  - `cn.ts`: Kết hợp `clsx` và `twMerge` cho CSS classes.
  - `format.ts`: Định dạng ngày tháng (`DD/MM/YYYY HH:mm`), định dạng & parse số (`formatNumberDisplay`, `parseFormattedNumber`).
  - `image-optimization.ts`: Tối ưu hóa nén ảnh sang WebP trước khi upload.
  - `permission.ts`: Helpers thuần kiểm tra quyền (`hasPermission`, `isAdminUser`).
- **Điều cấm:**
  - ❌ **KHÔNG** chứa React Hooks (`useState`, `useEffect`...) tại `src/utils/`.
  - ❌ **KHÔNG** trực tiếp gọi API hay trigger side-effects.

### 5.5. `src/hooks/` — Tầng Custom Hooks Dùng Chung

- **Nhiệm vụ:** Chứa các React hooks có thể tái sử dụng cho nhiều màn hình/feature khác nhau.
- **Bao gồm:**
  - `use-filters.tsx`: Quản lý bộ lọc, tìm kiếm, phân trang đa năng phân vùng namespace bằng Zustand.
  - `use-disclosure.ts`: Quản lý trạng thái đóng/mở dialog, modal, drawer (`isOpen`, `open`, `close`, `toggle`).
  - `use-form-invalid-handler.ts`: Thu thập lỗi React Hook Form, bắn toast cảnh báo i18n và cuộn tới trường lỗi đầu tiên.
  - `use-image-upload.ts` & `use-document-upload.ts`: Hooks upload tệp qua Axios `api.post`.
- **Điều cấm:**
  - ❌ **KHÔNG** viết hooks gắn chặt với nghiệp vụ riêng của một màn hình đơn lẻ.

### 5.6. `src/features/` — Phân Cấp Theo Chức Năng (BẮT BUỘC)

- **Phạm vi:** Áp dụng cho mọi feature mới và mọi AI. Cấu trúc này thay thế mẫu thư mục phẳng cũ; không lấy feature starter chưa chuyển đổi làm mẫu.
- **Cấu trúc chuẩn** (ví dụ `orders`; chỉ tạo nhóm có chức năng thực tế):
  ```text
  src/features/orders/
  ├── constants/                    # Hằng số theo mục đích, trong các file .ts
  │   ├── order-status.ts
  │   └── create-order.ts
  ├── apis/
  │   ├── list/                     # Danh sách, tìm kiếm, bộ lọc, phân trang
  │   │   ├── get-orders.ts
  │   │   └── __tests__/
  │   ├── detail/
  │   │   └── get-order-detail.ts
  │   ├── create/
  │   │   └── create-order.ts
  │   ├── update/
  │   │   └── update-order.ts
  │   ├── options/                  # API danh mục dùng trong nhiều luồng
  │   │   └── get-service-options.ts
  │   └── index.ts                  # Chỉ re-export khi cần
  ├── components/
  │   ├── list/
  │   │   ├── order-list.tsx
  │   │   └── __tests__/
  │   ├── detail/
  │   │   └── order-detail.tsx
  │   ├── create/
  │   │   ├── create-order-dialog.tsx
  │   │   └── order-general-section.tsx
  │   ├── update/
  │   │   └── update-order-dialog.tsx
  │   └── shared/                   # UI dùng chung trong chính feature
  └── index.ts                      # Public API cho tầng bên ngoài
  ```
- **Quy tắc phân nhóm bắt buộc:**
  1. **API và component phân cấp tương ứng:** `apis/list/` đi cùng `components/list/`, `apis/detail/` đi cùng `components/detail/`; tương tự `create`, `update`, `delete`. Không đặt các file nghiệp vụ trực tiếp dưới `apis/` hoặc `components/`, không gom mọi chức năng vào một file.
  2. **Nhóm theo nghiệp vụ thực tế:** Feature có nhiều miền con dùng thêm cấp như `apis/groups/members/` và `components/groups/members/`. Auth dùng `login/`, `logout/`, `profile/`, `change-password/`. Form dùng chung tạo/sửa đặt trong `components/form/`; không nhân đôi form chỉ để khớp tên thư mục API. Nhóm chỉ có API hoặc chỉ có UI không cần tạo thư mục đối ứng rỗng.
  3. **Danh sách và chi tiết tách riêng:** API lấy danh sách/phân trang ở `apis/list/`, API lấy một bản ghi ở `apis/detail/`. Component danh sách không chứa toàn bộ triển khai chi tiết, tạo mới, chỉnh sửa. Mỗi request và hook liên quan đặt trong file có tên rõ mục đích; không bắt buộc tách request khỏi hook thành hai file.
  4. **Constant thuộc feature:** Bảng ánh xạ trạng thái, lựa chọn tĩnh, giá trị mặc định và cấu hình nghiệp vụ ở `constants/<purpose>.ts`. Không gom tất cả vào một file `constants.ts` lớn, không nhúng các bảng cấu hình dài trong component/API. Giá trị cục bộ đơn giản có thể giữ inline theo KISS. Constant UI lưu translation key, không lưu chuỗi đã dịch; không gọi API, hook hoặc import component trong `constants/`.
  5. **Tách Data Fetching khỏi UI:** Request và TanStack React Query (`useQuery`, `useMutation`) chỉ ở `apis/` (thống nhất tên số nhiều, không dùng `api/`). Component gọi các hook này; API không import component. API danh mục dùng chung trong feature ở `apis/options/`.
  6. **Component theo chức năng:** Các section của form/detail nằm cùng nhóm chức năng. Chỉ đưa vào `components/shared/` khi dùng chung thực tế giữa các nhóm. Không tách JSX vụn vặt, không tạo wrapper pass-through, thư mục rỗng hoặc abstraction dự phòng.
  7. **Popup / Modal:** Tạo/sửa qua popup dùng `React.forwardRef` và `useImperativeHandle` với methods `open`, `close`; không tự tách thành trang độc lập.
  8. **Imports và Public API:** `index.ts` gốc chỉ re-export phần public; `src/app/` import qua `@/features/<feature-name>`. Trong feature, import trực tiếp module bằng alias `@/features/<feature-name>/...`, không import ngược từ barrel gốc gây vòng lặp. `index.ts` trong nhóm chỉ re-export khi cần, không chứa logic nghiệp vụ.
  9. **Types, schemas và tests:** Types/DTOs vẫn ở `src/types/`, Zod schemas ở `src/schemas/`; không định nghĩa chúng trong constants. Test ở `__tests__/` cạnh nhóm được kiểm thử. Test tích hợp nhiều nhóm có thể ở `<feature>/__tests__/`. Khi di chuyển phải cập nhật import, re-export và mock path, giữ public exports và hành vi hiện có.
  10. **Áp dụng có phạm vi:** Feature mới bắt buộc theo mẫu này. Khi sửa feature cũ, tổ chức phần chức năng đang được yêu cầu theo chuẩn; không tự refactor feature khác. Khi người dùng yêu cầu tổ chức lại toàn bộ `src/features/`, áp dụng đồng bộ tất cả feature.
- **Ranh giới bất khả xâm phạm:**
  - ⛔ **CẤM IMPORT CHÉO GIỮA CÁC FEATURE.** Phần dùng chung giữa các feature phải ở shared layers phù hợp.
  - ⛔ **Feature KHÔNG ĐƯỢC import từ `src/app/`; shared layers không import feature.**

### 5.7. `src/app/` — Tầng React Router SPA (Entry, Providers & Routes)

- **Nhiệm vụ:** Định nghĩa cấu hình providers toàn cục, router lazy loading và compose giao diện các trang từ `features` và `components`.
  - `index.tsx`: Root component bọc `AppProvider` và `AppRouter`.
  - `provider.tsx`: `LocaleProvider`, `SettingsInitializer`, `ErrorBoundary`, `HelmetProvider`, `QueryClientProvider`, `Notifications`, `AuthLoader`.
  - `router.tsx`: `createBrowserRouter` với lazy route modules (`convert(queryClient)`).
  - `routes/landing.tsx`, `routes/not-found.tsx`: Trang chủ và fallback 404.
  - `routes/auth/*`: Route đăng nhập, đăng ký.
  - `routes/app/*`: Route chính sau đăng nhập (`root.tsx`, `dashboard.tsx`, ...).
- **Điều cấm:**
  - ❌ **KHÔNG** viết logic xử lý dữ liệu phức tạp trực tiếp trong route components (chỉ gọi components từ `features` hoặc `components`).
  - ❌ **KHÔNG** dùng Next.js APIs (`next/link`, `next/image`, `next/navigation`, `next/dynamic`, `'use client'`).

### 5.8. `src/constants/` & `src/constants/enums/` — Tầng Hằng Số & Enum Dùng Chung (BẮT BUỘC)

- **Nhiệm vụ:** Tập trung các hằng số dùng chung toàn hệ thống và đặc biệt thư mục **`src/constants/enums/`** là **nơi duy nhất** khai báo các `enum` TypeScript trong dự án.
- **Quy chuẩn bắt buộc cho `src/constants/enums/`:**
  1. **100% `enum` phải đặt trong `src/constants/enums/`:** Mọi khai báo `export enum ...` bắt buộc đặt trong `src/constants/enums/<domain>.enum.ts` (ví dụ: `src/constants/enums/upload.enum.ts`).
  2. **Quy ước đặt tên & import:**
     - Tên file dùng hậu tố `.enum.ts` theo domain nghiệp vụ (`upload.enum.ts`, `pagination.enum.ts`...).
     - Tên `enum` dùng tiền tố `E` theo chuẩn `PascalCase` (ví dụ: `EUploadFolder`, `EStorageProvider`, `EUploadStatus`, `EUploadModuleType`).
     - Luôn import qua path alias `@/constants/enums/<domain>.enum`.
  3. **Phân tách rõ với `src/types/` và `src/features/*/constants/`:**
     - `src/types/` chỉ chứa `interface` và `type` (DTOs, contracts), không chứa `enum`.
     - `src/features/<feature>/constants/` chỉ chứa bảng ánh xạ cấu hình/UI cục bộ của feature (như status label/color map); nếu cần `enum`, khai báo ở `src/constants/enums/` rồi import vào dùng.
- **Điều cấm:**
  - ❌ **KHÔNG** khai báo `enum` trong `src/types/`, `src/schemas/`, `src/components/`, hoặc `src/features/`.
  - ❌ **KHÔNG** đặt React Hooks, lời gọi API hay UI component trong `src/constants/`.

---

## 6. Các Quy Chuẩn Dùng Chung Đã Chuẩn Hóa

### 6.1. `src/components/` (Design System Primitives, Layouts, Auth & SEO)

- **Design System Primitives (`src/components/ui/`):** `Button`, `CountryFlag`, `DatePicker`, `Dialog`, `ConfirmationDialog`, `Drawer`, `Dropdown`, `Form` (`Input`, `Password`, `Select`, `Autocomplete`, `Checkbox`, `Radio`, `Switch`, `Textarea`, `FormDrawer`, `Error`, `FieldWrapper`, `Label`), `Link` (React Router), `MDPreview` (browser `dompurify`), `Notifications`, `Sidebar`, `Slider`, `Spinner`, `Table` & `TablePagination`, `Tabs`, `Upload` (`ImageUpload`, `DocumentUpload`).
- **Shared Layouts (`src/components/layouts/`):** `AuthLayout`, `DashboardLayout`, `ContentLayout`, `ForbiddenPage` & `RoutePermissionGuard`, `LanguageSwitcher`, `NotificationDrawerShell`, `PageLoading` (Lottie animation) & `PageTransitionProvider` & `TransitionLink`, `SettingsDialog` & `SettingsInitializer`.
- **Auth Gate (`src/components/auth/`):** `Can` component dùng chung (`permissions`, `permission`, `any`, `all`, `fallback`, render prop).
- **SEO (`src/components/seo/`):** `Head` component dùng `react-helmet-async`.
- **Quy chuẩn W3C Accessibility (BẮT BUỘC):**
  - Mọi trường nhập liệu khi có nhãn `Label` **BẮT BUỘC** phải liên kết với control thông qua `id` và `htmlFor`:
    ```tsx
    // Chuẩn đã được tối ưu hóa trong src/components/ui/form/field-wrapper.tsx
    <FieldWrapper id={inputId} label={label} error={error}>
      <input id={inputId} {...props} />
    </FieldWrapper>
    ```

### 6.2. `src/config/` (Cấu Hình Hệ Thống Tập Trung)

- **Tuyệt đối cấm hardcode URL hay pathname rải rác trong code.**
- `paths.ts`: Nguồn sự thật duy nhất về route dictionary toàn hệ thống. Mọi điều hướng `navigate(...)` hay thẻ `<Link to={...}>` (React Router) đều phải dùng `paths.app.<feature>.getHref()`.
- `env.ts`: Cấu hình biến môi trường Vite (`VITE_*`) được validate bằng Zod.

### 6.3. `src/testing/` & Quy Chuẩn Unit Test (`__tests__/`)

- Mọi hàm tiện ích (`src/utils`), custom hook (`src/hooks`), Zod schema (`src/schemas`), hoặc Form component mới khi tạo **PHẢI có file test đi kèm trong thư mục `__tests__/`**.
- Chạy test kiểm thử bằng Vitest: `yarn test --run`.

### 6.4. Quy Chuẩn Tailwind CSS v4 (Canonical Classes — Tránh Warning `suggestCanonicalClasses`)

Dự án sử dụng **Tailwind CSS v4** (`@tailwindcss/vite`). Khi viết hoặc chỉnh sửa class trong JSX/TSX, **BẮT BUỘC** dùng cú pháp canonical mới của Tailwind v4 để không phát sinh cảnh báo `tailwindcss(suggestCanonicalClasses)`:

- **Word wrap / Overflow:** Dùng `wrap-break-word` thay cho `break-words`.
- **Flex:** Dùng `shrink-0`, `shrink`, `grow`, `grow-0` thay cho `flex-shrink-0`, `flex-shrink`, `flex-grow`, `flex-grow-0`.
- **Gradient:** Dùng `bg-linear-to-*` thay cho `bg-gradient-to-*`.
- **Outline / Blur / Shadow / Radius:** Dùng `outline-hidden` thay cho `outline-none`; ưu tiên `shadow-xs` / `shadow-2xs`, `rounded-xs` thay cho `shadow-sm` / `rounded-sm` kiểu v3 khi có cảnh báo tương ứng.
- **Spacing, Z-index & Kích thước:** Dùng utility chuẩn thay cho arbitrary value dư thừa (ví dụ `z-70` thay cho `z-[70]`, `max-w-135` thay cho `max-w-[540px]`, `size-4` thay cho `w-4 h-4`).
- **Important modifier:** Đặt dấu `!` ở cuối class (`block!`, `bg-red-500!`) thay vì ở đầu (`!block`).

---

## 7. Ranh Giới Import (Unidirectional Dependency Flow)

```
╔══════════════════════════════════════════════════════════════════╗
║                     LUỒNG PHỤ THUỘC MỘT CHIỀU                  ║
║                                                                  ║
║   src/app/  ──── can import ────▶  src/features/*               ║
║   src/app/  ──── can import ────▶  shared layers                ║
║                                                                  ║
║   src/features/*  ── can import ──▶  shared layers              ║
║   src/features/*  ── CANNOT ──▶  src/app/                       ║
║   src/features/*  ── CANNOT ──▶  other src/features/*           ║
║                                                                  ║
║   shared layers  ── CANNOT ──▶  src/features/* hoặc src/app/    ║
║                                                                  ║
║   Shared layers = components, constants, hooks, lib, locales,    ║
║                   schemas, types, utils, config, testing         ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 8. Checklist Kiểm Tra Cho AI Trước Khi Kết Thúc Nhiệm Vụ

Mọi AI sau khi viết hoặc sửa code **PHẢI** tự kiểm tra:

- [ ] Code viết đơn giản, tường minh, không over-engineering, không tạo hàm wrapper/helper thừa thãi (tuân thủ KISS & YAGNI).
- [ ] Phạm vi chuẩn 100%: Tuyệt đối không tự ý viết hoặc sửa các module không liên quan trong prompt.
- [ ] **Không dùng API Next.js:** Dùng `react-router` (`Link to={...}`, `useNavigate`, `useLocation`), thẻ `<img>` chuẩn, `React.lazy`, không thêm `'use client'`.
- [ ] **Chuẩn song ngữ VI / EN:** 100% text UI, label, placeholder, title, modal confirm và validation error dùng `t(...)` / `validation.*`; đã cập nhật đồng bộ cả `src/locales/vi.ts` và `src/locales/en.ts`, tuyệt đối không hardcode chuỗi hiển thị.
- [ ] **Chuẩn Tailwind CSS v4:** Sử dụng canonical classes (`wrap-break-word`, `shrink-0`, `bg-linear-to-*`, `outline-hidden`, `size-*`, hậu tố `!`...) thay cho class cũ/arbitrary dư thừa gây warning `suggestCanonicalClasses`.
- [ ] Tự rà soát UI Layout: Không bị lệch dòng, không vỡ flex/grid, text dài không làm bung layout, bảng table căn chỉnh ngay ngắn.
- [ ] Không có bất kỳ tham số nào dính lỗi `Parameter 'xxx' implicitly has an 'any' type`.
- [ ] Không dùng kiểu `any` tùy tiện; ưu tiên `unknown` hoặc generic `<T>`.
- [ ] Interface backend DTOs tuân thủ 100% chuẩn `snake_case`.
- [ ] Các Zod schemas đặt tại `src/schemas/`, types/interfaces đặt tại `src/types/`, và toàn bộ `enum` đặt tại `src/constants/enums/<domain>.enum.ts`.
- [ ] Không import chéo giữa các feature trong `src/features/`.
- [ ] Feature phân nhóm chức năng tương ứng trong `apis/` và `components/` theo mục 5.6; list/phân trang tách detail, constant ở `constants/*.ts`, popup dùng `forwardRef`.
- [ ] Đã cập nhật import, public exports, vị trí test và mock path khi di chuyển file.
- [ ] Chạy `yarn check-types` đạt 0 lỗi trước khi bàn giao cho người dùng.
