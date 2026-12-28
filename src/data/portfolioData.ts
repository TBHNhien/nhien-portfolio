export type Lang = 'vi' | 'en';

export interface ProjectItem {
  id: 'mebihr' | 'bod-crm' | 'apollo-ptx' | 'ecommerce-homelab';
  period: { vi: string; en: string };
  category: { vi: string; en: string };
  title: { vi: string; en: string };
  role: { vi: string; en: string };
  summary: { vi: string; en: string };
  highlights: { vi: string[]; en: string[] };
  metrics: { label: { vi: string; en: string }; value: string }[];
  stack: string[];
  accentColor: string;
}

export interface TimelineItem {
  id: string;
  period: { vi: string; en: string };
  role: { vi: string; en: string };
  subtitle: { vi: string; en: string };
  location: { vi: string; en: string };
  badge: { vi: string; en: string };
  bullets: { vi: string[]; en: string[] };
  tags: string[];
}

export interface SkillGroup {
  id: 'backend' | 'frontend-ai' | 'database-devops' | 'infra-hardware';
  title: { vi: string; en: string };
  subtitle: { vi: string; en: string };
  items: { name: string; level: number; note?: { vi: string; en: string } }[];
}

export const PROFILE = {
  fullName: {
    vi: 'Thái Bảo Hạo Nhiên',
    en: 'Thai Bao Hao Nhien',
  },
  shortName: 'Hao Nhien',
  handle: 'TBHNhien',
  role: {
    vi: 'Software Developer (.NET / PHP / Full-Stack & AI)',
    en: 'Software Developer (.NET / PHP / Full-Stack & AI)',
  },
  heroTagline: {
    vi: 'Xây dựng hệ thống phần mềm doanh nghiệp bền bỉ, tích hợp AI thực chiến & làm chủ trọn vẹn từ Code đến Hạ tầng.',
    en: 'Engineering resilient enterprise software, applied AI workflows, and end-to-end systems from production code to bare-metal infrastructure.',
  },
  location: {
    vi: 'Bình Tân, TP. Hồ Chí Minh',
    en: 'Binh Tan, Ho Chi Minh City',
  },
  birthYear: '1995',
  email: 'thaibaohaonhien1995@gmail.com',
  phone: '0384 877 304',
  phoneHref: 'tel:+84384877304',
  githubUrl: 'https://github.com/TBHNhien',
  avatarPath: '/images/portrait.jpeg',
  cvPaths: {
    vi: '/cv/CV-ThaiBaoHaoNhien-VI.pdf',
    en: '/cv/CV-ThaiBaoHaoNhien-EN.pdf',
  },
  education: {
    school: {
      vi: 'Đại học Công nghệ TP. Hồ Chí Minh (HUTECH)',
      en: 'Ho Chi Minh City University of Technology (HUTECH)',
    },
    degree: {
      vi: 'Cử nhân Công nghệ Phần mềm · Tốt nghiệp loại Giỏi',
      en: "B.Sc. Software Engineering · Graduated with Distinction",
    },
    period: '2021 – 2024',
    gpa: '3.64 / 4.0',
    english: {
      vi: 'Tiếng Anh B1 — Đọc hiểu tốt tài liệu kỹ thuật, phần mềm & thiết bị',
      en: 'English B1 — Strong reading comprehension of technical & IT documentation',
    },
  },
};

export const HERO_METRICS = [
  {
    value: 3,
    suffix: '+',
    label: { vi: 'Năm Lập trình Phần mềm', en: 'Years Software Dev' },
    detail: { vi: '.NET Core · PHP · React/Next.js · AI', en: '.NET Core · PHP · React/Next.js · AI' },
  },
  {
    value: 3,
    suffix: ' yrs',
    label: { vi: 'Hạ tầng, PC & Camera', en: 'Infra, Hardware & CCTV' },
    detail: { vi: 'Linux VPS · Docker · VPN · LAN/CCTV', en: 'Linux VPS · Docker · VPN · LAN/CCTV' },
  },
  {
    value: 3.64,
    decimals: 2,
    suffix: '/4.0',
    label: { vi: 'GPA Loại Giỏi HUTECH', en: 'HUTECH Distinction GPA' },
    detail: { vi: 'Cử nhân CNPM (2021–2024)', en: 'B.Sc. Software Eng. (2021–2024)' },
  },
  {
    value: 4,
    suffix: '+',
    label: { vi: 'Hệ thống Production', en: 'Production Systems' },
    detail: { vi: 'HRM/AI · BOD Finance · CRM · Retail', en: 'HRM/AI · BOD Finance · CRM · Retail' },
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mebihr',
    period: { vi: '01/2026 – Hiện tại', en: '01/2026 – Present' },
    category: { vi: 'Enterprise AI & HRM Platform', en: 'Enterprise AI & HRM Platform' },
    title: {
      vi: 'MebiHR — Nền tảng HRM, Tuyển dụng & Tích hợp AI Doanh nghiệp',
      en: 'MebiHR — Enterprise HRM, Recruitment & AI Platform',
    },
    role: {
      vi: 'Backend / Full-Stack .NET & AI Developer',
      en: 'Backend / Full-Stack .NET & AI Developer',
    },
    summary: {
      vi: 'Nền tảng quản trị nhân sự & tuyển dụng doanh nghiệp tích hợp Azure OpenAI / RAG tự động sàng lọc CV, tạo bài kiểm tra ứng viên, phân tích chấm công và kiểm toán vận hành hệ thống theo thời gian thực.',
      en: 'Enterprise HR and recruitment platform powered by Azure OpenAI / RAG for automated CV screening, candidate test generation, attendance analytics, and real-time operational auditing.',
    },
    highlights: {
      vi: [
        'Kiến trúc Backend ASP.NET Core (OOP, CQRS, REST API), EF Core trên MS SQL Server & PostgreSQL kết hợp Redis caching; tích hợp Microsoft Graph & Azure Blob, triển khai Docker trên Linux.',
        'Tích hợp Azure OpenAI / RAG: Tự động lọc & chấm điểm CV, sinh bài kiểm tra ứng viên, phân tích dữ liệu chấm công và nạp dữ liệu nội bộ để rà soát lỗi hệ thống.',
        'Frontend React 19 + TypeScript (Vite), TanStack Query, Zustand, đăng nhập Entra ID SSO, phân quyền RBAC & thông báo realtime SignalR; đào tạo trực tiếp phòng HR vận hành.',
      ],
      en: [
        'Architected ASP.NET Core backend (OOP, CQRS, REST API) with EF Core on MS SQL Server & PostgreSQL, Redis caching, Microsoft Graph, Azure Blob, and Linux Docker deployment.',
        'Built Azure OpenAI / RAG pipelines for automated CV screening, dynamic candidate test generation, attendance analytics, and internal system anomaly auditing.',
        'Delivered React 19 + TypeScript (Vite) frontend with TanStack Query, Zustand, Entra ID SSO, RBAC, and SignalR realtime updates alongside end-to-end HR onboarding.',
      ],
    },
    metrics: [
      { label: { vi: 'Kiến trúc', en: 'Architecture' }, value: 'CQRS + RAG' },
      { label: { vi: 'Realtime', en: 'Realtime' }, value: 'SignalR + SSO' },
      { label: { vi: 'Triển khai', en: 'Deployment' }, value: 'Docker / Linux' },
    ],
    stack: [
      'C#',
      'ASP.NET Core',
      'EF Core',
      'MS SQL Server',
      'PostgreSQL',
      'Redis',
      'Azure OpenAI',
      'RAG',
      'React 19',
      'TypeScript',
      'SignalR',
      'Docker',
    ],
    accentColor: '#2E5E4A',
  },
  {
    id: 'bod-crm',
    period: { vi: '09/2025 – Hiện tại', en: '09/2025 – Present' },
    category: { vi: 'Executive Finance & AI CRM', en: 'Executive Finance & AI CRM' },
    title: {
      vi: 'Cổng Báo cáo Tài chính BOD, AI Bán hàng & HRM/CRM',
      en: 'BOD Annual Financial Reporting Portal & AI Sales CRM',
    },
    role: {
      vi: 'Full-Stack / Next.js & AI Developer',
      en: 'Full-Stack / Next.js & AI Developer',
    },
    summary: {
      vi: 'Hệ thống báo cáo thu – chi cuối năm trực quan dành cho Ban Giám đốc (BOD) kết hợp trợ lý AI tư vấn bán hàng và quy trình quản trị khách hàng CRM kéo-thả thời gian thực.',
      en: 'Executive year-end revenue and expense reconciliation portal for the Board of Directors paired with an AI Sales Assistant and real-time drag-and-drop CRM Kanban workflows.',
    },
    highlights: {
      vi: [
        'Xây dựng cổng báo cáo thu – chi trên Next.js (App Router), TypeScript, Ant Design & Tailwind CSS giúp Nhân sự & Kế toán nhập liệu, đối soát và xuất báo cáo Excel/PDF kèm biểu đồ Recharts trình BOD.',
        'Tích hợp trợ lý AI tư vấn & gợi ý bán hàng cho khách hàng, tối ưu tốc độ phản hồi và tỷ lệ chuyển đổi.',
        'Thiết kế bảng Kanban kéo-thả mượt mà, quản lý trạng thái bằng TanStack Query/Zustand, xác thực NextAuth và cảnh báo tức thì qua SignalR.',
      ],
      en: [
        'Engineered executive financial portal in Next.js (App Router), TypeScript, Ant Design & Tailwind CSS enabling HR & Accounting reconciliation with Recharts dashboards and Excel/PDF exports.',
        'Integrated an AI Sales Assistant delivering automated product consultation and recommendations for customers.',
        'Built responsive drag-and-drop CRM Kanban pipelines powered by TanStack Query, Zustand, NextAuth, REST APIs, and SignalR live notifications.',
      ],
    },
    metrics: [
      { label: { vi: 'Xuất báo cáo', en: 'Reporting' }, value: 'Excel & PDF' },
      { label: { vi: 'Biểu đồ', en: 'Analytics' }, value: 'Recharts Live' },
      { label: { vi: 'Trợ lý AI', en: 'AI Engine' }, value: 'AI Sales Bot' },
    ],
    stack: [
      'Next.js',
      'ReactJS',
      'TypeScript',
      'Tailwind CSS',
      'Ant Design',
      'Recharts',
      'AI Sales',
      'NextAuth',
      'SignalR',
      'REST API',
    ],
    accentColor: '#1F5068',
  },
  {
    id: 'apollo-ptx',
    period: { vi: '2022 – 2026', en: '2022 – 2026' },
    category: { vi: 'Enterprise Retail & Web Operations', en: 'Enterprise Retail & Web Operations' },
    title: {
      vi: 'Website Công ty & Hệ thống Local/Retail (Apollo, PTX)',
      en: 'Corporate Website & Local/Retail Systems (Apollo, PTX)',
    },
    role: {
      vi: 'Full-Stack .NET & PHP Developer',
      en: 'Full-Stack .NET & PHP Developer',
    },
    summary: {
      vi: 'Phát triển, tối ưu hiệu năng website chính thức công ty bằng HTML5/CSS3/Vanilla JS chuẩn SEO đồng thời nâng cấp, bảo trì các hệ thống vận hành bán lẻ Apollo & PTX trên .NET Framework, PHP và đa CSDL.',
      en: 'Built and optimized the fast, SEO-ready corporate website in pure HTML5/CSS3/JS while maintaining and upgrading live retail operations platforms (Apollo & PTX) across .NET Framework, PHP, and multi-database stacks.',
    },
    highlights: {
      vi: [
        'Quản trị & tối ưu Website chính thức công ty viết bằng HTML5, CSS3, JavaScript thuần — tải trang cực nhanh, chuẩn SEO, responsive trên mọi thiết bị và tích hợp API bán hàng.',
        'Nâng cấp nghiệp vụ trên hệ thống Local/Retail Apollo & PTX (.NET Framework / ASP.NET WebForm & PHP), tối ưu truy vấn MS SQL Server, MySQL & MongoDB.',
        'Xây dựng CMS kết nối API bên thứ 3, tiếp nhận chuyển giao phần mềm từ Vendor và viết công cụ PowerShell tự động hóa vận hành.',
      ],
      en: [
        'Built and maintained the official corporate website in vanilla HTML5, CSS3, and JavaScript — lightweight, SEO-optimized, responsive, and integrated with order/product APIs.',
        'Upgraded live Local/Retail business logic on Apollo & PTX (.NET Framework / ASP.NET WebForm & PHP) and tuned MS SQL Server, MySQL, and MongoDB queries.',
        'Developed third-party API CMS integrations, led vendor software handovers, and authored PowerShell operational automation tools.',
      ],
    },
    metrics: [
      { label: { vi: 'Đa CSDL', en: 'Databases' }, value: 'MSSQL · MySQL · Mongo' },
      { label: { vi: 'Tối ưu Web', en: 'Web Core' }, value: 'Vanilla SEO' },
      { label: { vi: 'Vận hành', en: 'Operations' }, value: 'Vendor + PS1' },
    ],
    stack: [
      'HTML5 / CSS3',
      'Vanilla JS',
      'C#',
      '.NET / WebForm',
      'PHP',
      'MS SQL Server',
      'MySQL',
      'MongoDB',
      'PowerShell',
      'Git',
    ],
    accentColor: '#5F3F6B',
  },
  {
    id: 'ecommerce-homelab',
    period: { vi: '2018 – 2026', en: '2018 – 2026' },
    category: { vi: 'E-Commerce & Bare-Metal Home Server', en: 'E-Commerce & Bare-Metal Home Server' },
    title: {
      vi: 'TMĐT Bán Giày Dép & Hạ tầng Linux VPS Tự Vận Hành',
      en: 'Footwear E-Commerce Store & Self-Hosted Linux Infrastructure',
    },
    role: {
      vi: 'Founder · Full-Stack & Systems Engineer',
      en: 'Founder · Full-Stack & Systems Engineer',
    },
    summary: {
      vi: '2 năm tự xây dựng và vận hành thực tế trang Thương mại điện tử bán giày dép song song bậc Đại học, kết hợp năng lực tự triển khai hệ thống Linux Server/VPS, DrayTek SSL VPN, Wake-on-LAN, Cloudflare Tunnel và mạng/CCTV.',
      en: '2 years building and operating a live footwear e-commerce store alongside university, combined with hands-on bare-metal Linux VPS, DrayTek SSL VPN, Wake-on-LAN, Cloudflare Tunnel, and network/CCTV engineering.',
    },
    highlights: {
      vi: [
        'Tự lập trình & vận hành website TMĐT bán giày dép (C#/.NET, PHP, SQL Server/MySQL, HTML/CSS/JS): quản lý biến thể size/màu, giỏ hàng, tồn kho – đơn hàng & báo cáo doanh thu thực tế.',
        'Tự thiết kế hạ tầng Home Server chạy chính trang Portfolio này: Ubuntu Server 24.04 LTS Dual-Boot + Hyper-V Pass-through, DrayTek Vigor2915ac SSL VPN, DrayDDNS, Wake-on-LAN & Cloudflare Zero-Trust Tunnel HTTPS.',
        '3 năm trực tiếp sửa chữa/nâng cấp phần cứng PC/Laptop, triển khai hệ thống mạng LAN/Wi-Fi/Switch và lắp đặt, cấu hình giám sát từ xa Camera CCTV.',
      ],
      en: [
        'Designed, coded, and ran a real footwear e-commerce store (C#/.NET, PHP, SQL Server/MySQL) with size/color SKU variants, shopping cart, inventory/order tracking, and retail analytics.',
        'Architected the bare-metal Home Lab powering this very portfolio: Ubuntu Server 24.04 LTS Dual-Boot + Hyper-V pass-through, DrayTek SSL VPN, DrayDDNS, Wake-on-LAN, and Cloudflare Tunnel HTTPS.',
        '3 years of hands-on PC/Laptop hardware engineering, enterprise LAN/Switch/Wi-Fi deployment, and remote-view CCTV surveillance installations.',
      ],
    },
    metrics: [
      { label: { vi: 'TMĐT thực tế', en: 'Live Retail' }, value: '2 Years Ops' },
      { label: { vi: 'Self-Hosted', en: 'Self-Hosted' }, value: 'Ubuntu + CF Tunnel' },
      { label: { vi: 'Bảo mật mạng', en: 'Zero-Trust Net' }, value: 'SSL VPN + WoL' },
    ],
    stack: [
      'C# / PHP',
      'Ubuntu Server',
      'Docker',
      'Cloudflare Tunnel',
      'DrayTek SSL VPN',
      'Wake-on-LAN',
      'Hyper-V',
      'LAN / CCTV',
      'GitHub Actions',
    ],
    accentColor: '#8F5F1A',
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    id: 'exp-current',
    period: { vi: '06/2024 – Hiện tại', en: '06/2024 – Present' },
    role: {
      vi: 'Lập trình Phần mềm (.NET / PHP) & IT Nội bộ',
      en: 'Software Developer (.NET / PHP) & IT Support',
    },
    subtitle: { vi: 'Phát triển Phần mềm Doanh nghiệp · Tích hợp AI · Hạ tầng', en: 'Enterprise Software · Applied AI · Infrastructure' },
    location: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City' },
    badge: { vi: 'Hiện tại', en: 'Current' },
    bullets: {
      vi: [
        'Phát triển mới & bảo trì hệ thống Local/Retail, HRM (MebiHR), CRM, cổng báo cáo BOD và website công ty bằng C#/.NET Core, PHP, ReactJS, Next.js, HTML/CSS/JS thuần & quản trị MS SQL, PostgreSQL, MySQL, MongoDB, Redis.',
        'Triển khai sản phẩm thực tế, đào tạo người dùng, tiếp nhận chuyển giao phần mềm Vendor; tích hợp Azure OpenAI (RAG lọc CV, tạo bài test, phân tích chấm công, AI Sales).',
        'Quản trị Windows, Linux Server/VPS, Docker; hỗ trợ xử lý sự cố LAN/Wi-Fi, máy in, máy chấm công và giám sát hệ thống Camera.',
      ],
      en: [
        'Built and maintained enterprise Local/Retail, HRM (MebiHR), CRM, BOD reporting portal, and corporate sites using C#/.NET Core, PHP, ReactJS, Next.js, and vanilla HTML/CSS/JS across MS SQL, PostgreSQL, MySQL, MongoDB & Redis.',
        'Led production rollouts, user training, and vendor handovers; integrated Azure OpenAI (RAG CV screening, automated testing, attendance analytics, AI Sales).',
        'Administered Windows, Linux Server/VPS, and Docker; resolved LAN/Wi-Fi, printer, time-attendance, and CCTV incidents.',
      ],
    },
    tags: ['C# / ASP.NET Core', 'PHP', 'React 19 / Next.js', 'Azure OpenAI', 'Docker / Linux'],
  },
  {
    id: 'exp-ecommerce',
    period: { vi: '2022 – 2024', en: '2022 – 2024' },
    role: {
      vi: 'Lập trình & Vận hành Web TMĐT Bán Giày Dép',
      en: 'Footwear E-Commerce Web Developer & Operator',
    },
    subtitle: { vi: 'Song song bậc Đại học HUTECH (GPA 3.64/4.0 — Loại Giỏi)', en: 'Built & Operated Alongside HUTECH B.Sc. (GPA 3.64/4.0)' },
    location: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City' },
    badge: { vi: '2 năm TMĐT', en: '2 Yrs Retail' },
    bullets: {
      vi: [
        'Tự thiết kế, lập trình và vận hành thực tế trang TMĐT bán giày dép bằng C#/.NET, PHP, SQL Server/MySQL và HTML/CSS/JS.',
        'Xây dựng trọn gói quản lý biến thể size/màu, giỏ hàng, tồn kho – đơn hàng – báo cáo bán hàng và tối ưu trải nghiệm mua lẻ.',
        'Hoàn thành Cử nhân Công nghệ Phần mềm tại Đại học Công nghệ TP. HCM (HUTECH) xếp loại Giỏi (GPA 3.64/4.0).',
      ],
      en: [
        'Designed, coded, and operated a live footwear e-commerce store using C#/.NET, PHP, SQL Server/MySQL, and HTML/CSS/JS.',
        'Implemented size/color SKU matrix, cart, inventory & order fulfillment workflows, sales reports, and retail UX optimization.',
        'Earned B.Sc. in Software Engineering with Distinction (GPA 3.64/4.0) from HUTECH.',
      ],
    },
    tags: ['E-Commerce', 'C# / .NET', 'PHP', 'SQL Server / MySQL', 'HUTECH 3.64 GPA'],
  },
  {
    id: 'exp-founder',
    period: { vi: '2018 – 2021', en: '2018 – 2021' },
    role: {
      vi: 'Chủ cơ sở & Kỹ thuật viên PC/Laptop, Mạng & Camera',
      en: 'Founder & Hardware, Network & CCTV Technician',
    },
    subtitle: { vi: 'Nền tảng vững chắc về Phần cứng, Hệ điều hành & Mạng nội bộ', en: 'Deep Foundation in Hardware, OS & On-Premise Networking' },
    location: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City' },
    badge: { vi: '3 năm Hạ tầng', en: '3 Yrs Infra' },
    bullets: {
      vi: [
        'Cài đặt Windows, Linux, driver và phần mềm chuyên dụng; sửa chữa, nâng cấp phần cứng PC/Laptop, sao lưu & khôi phục dữ liệu, hỗ trợ xử lý sự cố trực tiếp cho khách hàng.',
        'Khảo sát mặt bằng, thi công đi dây mạng, cấu hình Router/Switch/Wi-Fi; lắp đặt, cấu hình xem từ xa và bảo trì hệ thống Camera giám sát (CCTV).',
      ],
      en: [
        'Installed Windows/Linux OS, drivers, and apps; repaired and upgraded PC/Laptop hardware, performed data backup/recovery, and provided direct user support.',
        'Surveyed sites, ran structured network cabling, configured Routers/Switches/Wi-Fi, and deployed remote-view CCTV camera systems.',
      ],
    },
    tags: ['Windows / Linux', 'PC Hardware', 'Router / Switch / VPN', 'CCTV Surveillance', 'Root-Cause Debug'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'backend',
    title: { vi: 'Backend & Lập trình (.NET / PHP)', en: 'Backend & Programming (.NET / PHP)' },
    subtitle: { vi: 'Kiến trúc API bền bỉ, OOP, CQRS & nghiệp vụ doanh nghiệp', en: 'Resilient APIs, OOP, CQRS & enterprise business systems' },
    items: [
      { name: 'C# / .NET / ASP.NET Core', level: 92, note: { vi: 'CQRS, EF Core, REST API', en: 'CQRS, EF Core, REST API' } },
      { name: 'ASP.NET Framework / WebForm', level: 88, note: { vi: 'Apollo, PTX Local/Retail', en: 'Apollo, PTX Local/Retail' } },
      { name: 'PHP & Web Services', level: 84, note: { vi: 'CMS, Retail & 3rd-party API', en: 'CMS, Retail & 3rd-party API' } },
      { name: 'SignalR & Entra ID SSO / RBAC', level: 86, note: { vi: 'Realtime & bảo mật doanh nghiệp', en: 'Realtime & enterprise auth' } },
      { name: 'PowerShell & Automation', level: 80, note: { vi: 'Tool vận hành & chuyển giao', en: 'Ops automation & handover' } },
    ],
  },
  {
    id: 'frontend-ai',
    title: { vi: 'Frontend Hiện đại & Ứng dụng AI', en: 'Modern Frontend & Applied AI' },
    subtitle: { vi: 'Giao diện mượt mà chuẩn UX kết hợp Azure OpenAI / RAG', en: 'Responsive UX paired with Azure OpenAI & RAG workflows' },
    items: [
      { name: 'React 19 / Next.js (App Router)', level: 90, note: { vi: 'TanStack Query, Zustand, Vite', en: 'TanStack Query, Zustand, Vite' } },
      { name: 'TypeScript & JavaScript (ES6+)', level: 88, note: { vi: 'Strict typing & Vanilla SEO', en: 'Strict typing & Vanilla SEO' } },
      { name: 'Azure OpenAI / RAG & AI Audit', level: 86, note: { vi: 'Lọc CV, sinh đề test, AI Sales', en: 'CV screening, AI test, AI Sales' } },
      { name: 'Tailwind CSS / Ant Design / Recharts', level: 90, note: { vi: 'Dashboard BOD, Kanban', en: 'BOD dashboards, Kanban' } },
      { name: 'HTML5 / CSS3 / AJAX', level: 94, note: { vi: 'Chuẩn SEO & tốc độ tải cao', en: 'SEO & fast load performance' } },
    ],
  },
  {
    id: 'database-devops',
    title: { vi: 'CSDL, Caching & DevOps', en: 'Databases, Caching & DevOps' },
    subtitle: { vi: 'Tối ưu truy vấn đa hệ quản trị & tự động hóa CI/CD', en: 'Multi-engine query tuning & automated CI/CD delivery' },
    items: [
      { name: 'MS SQL Server', level: 90, note: { vi: 'EF Core & tối ưu truy vấn', en: 'EF Core & query tuning' } },
      { name: 'PostgreSQL & MySQL', level: 86, note: { vi: 'HRM, TMĐT & báo cáo', en: 'HRM, E-Commerce & analytics' } },
      { name: 'Redis & MongoDB', level: 82, note: { vi: 'Caching & NoSQL linh hoạt', en: 'Caching & flexible NoSQL' } },
      { name: 'Docker & Linux Server (Ubuntu)', level: 86, note: { vi: 'Triển khai VPS & Home Lab', en: 'VPS & Home Lab deployment' } },
      { name: 'Git / GitHub / CI-CD Actions', level: 88, note: { vi: 'Quản lý mã nguồn & auto-deploy', en: 'Source control & auto-deploy' } },
    ],
  },
  {
    id: 'infra-hardware',
    title: { vi: 'Hạ tầng, Mạng, Phần cứng & Camera', en: 'Infrastructure, Network, Hardware & CCTV' },
    subtitle: { vi: 'Chẩn đoán lỗi tận gốc từ phần mềm xuống tới phần cứng', en: 'Root-cause troubleshooting from code down to bare metal' },
    items: [
      { name: 'Router DrayTek / SSL VPN / DDNS', level: 92, note: { vi: 'VLAN, Wake-on-LAN, Mesh Bridge', en: 'VLAN, Wake-on-LAN, Mesh Bridge' } },
      { name: 'Cloudflare Tunnel & Zero-Trust', level: 88, note: { vi: 'HTTPS không mở port router', en: 'Portless HTTPS delivery' } },
      { name: 'Windows / Linux / Hyper-V', level: 92, note: { vi: 'Dual-Boot, Pass-through, Backup', en: 'Dual-Boot, Pass-through, Backup' } },
      { name: 'PC / Laptop / Máy in / Chấm công', level: 94, note: { vi: 'Sửa chữa, nâng cấp & Support', en: 'Repair, upgrade & user support' } },
      { name: 'Hệ thống Camera giám sát (CCTV)', level: 90, note: { vi: 'Thi công, xem từ xa & bảo trì', en: 'Installation, remote view & ops' } },
    ],
  },
];

export const SOFT_STRENGTHS = {
  vi: [
    'Triển khai trọn gói từ code đến sản phẩm thực tế, đào tạo & hỗ trợ người dùng tận tâm.',
    'Tiếp nhận chuyển giao phần mềm và phối hợp hiệu quả với nhà cung cấp (Vendor / ISP).',
    'Chẩn đoán lỗi gốc rễ xuyên suốt cả Phần mềm, CSDL lẫn Phần cứng / Mạng / Camera.',
    'Chủ động học công nghệ mới cực nhanh (WinForms, Python, Bitbucket, Docker/CI-CD khi cần).',
  ],
  en: [
    'End-to-end production delivery paired with attentive user onboarding and support.',
    'Smooth software handover and effective coordination with external vendors and ISPs.',
    'Full-spectrum root-cause debugging across application code, databases, hardware, LAN & CCTV.',
    'Rapid self-learner ready to pick up WinForms, Python, Bitbucket, or DevOps stacks on demand.',
  ],
};

export const UI_COPY = {
  vi: {
    nav: {
      about: 'Tổng quan',
      projects: 'Dự án',
      experience: 'Kinh nghiệm',
      skills: 'Kỹ năng',
      contact: 'Liên hệ',
      downloadCv: 'Tải CV',
    },
    hero: {
      status: 'Sẵn sàng cho cơ hội Software / Full-Stack & AI',
      eyebrow: '01 · PORTFOLIO KỸ SƯ PHẦN MỀM',
      ctaPrimary: 'Khám phá dự án',
      ctaSecondary: 'Tải CV (PDF)',
      ctaContact: 'Liên hệ ngay',
      scrollHint: 'Cuộn xuống để khám phá hành trình',
      liveNode: 'Self-hosted trên Ubuntu VPS · Cloudflare HTTPS',
    },
    impact: {
      eyebrow: '02 · NĂNG LỰC CỐT LÕI',
      title: 'Kỹ sư Phần mềm Full-Stack có tư duy Hạ tầng thực chiến',
      subtitle:
        'Kết hợp tư duy xây dựng phần mềm doanh nghiệp (.NET, PHP, React/Next.js, AI) với 3 năm kinh nghiệm thực tế phần cứng, mạng nội bộ, Linux Server & Camera — làm chủ trọn vòng đời sản phẩm.',
    },
    projects: {
      eyebrow: '03 · DỰ ÁN TIÊU BIỂU',
      title: 'Sản phẩm đã triển khai & vận hành thực tế',
      subtitle: 'Lăn chuột để khám phá chi tiết kiến trúc, công nghệ và giá trị thực tế của từng hệ thống.',
      inspectBtn: 'Xem chi tiết kiến trúc',
      closeBtn: 'Đóng',
      highlightsTitle: 'Điểm nhấn kỹ thuật & triển khai',
      stackTitle: 'Công nghệ sử dụng',
    },
    experience: {
      eyebrow: '04 · HÀNH TRÌNH NGHỀ NGHIỆP',
      title: 'Từ Phần cứng & Mạng đến Phần mềm Doanh nghiệp & AI',
      subtitle: 'Hành trình tích lũy liên tục giúp mình hiểu sâu cách phần mềm chạy trên hạ tầng thực tế.',
      educationTitle: 'Học vấn & Chứng chỉ',
      strengthsTitle: 'Phong cách làm việc & Thế mạnh',
    },
    skills: {
      eyebrow: '05 · HỆ SINH THÁI KỸ NĂNG',
      title: 'Ma trận Công nghệ Toàn diện',
      subtitle: 'Lọc theo từng mảng chuyên môn để xem độ thành thạo và phạm vi triển khai thực tế.',
      filterAll: 'Tất cả',
    },
    contact: {
      eyebrow: '06 · KẾT NỐI & HỢP TÁC',
      title: 'Sẵn sàng đồng hành cùng đội ngũ của bạn',
      subtitle:
        'Đang tìm kiếm cơ hội phát triển các sản phẩm .NET / Full-Stack / AI hoặc vai trò kỹ thuật kết hợp Phần mềm & Hạ tầng tại TP. Hồ Chí Minh.',
      copyEmail: 'Sao chép Email',
      copyPhone: 'Sao chép SĐT',
      copied: 'Đã sao chép!',
      sendEmail: 'Gửi Email trực tiếp',
      downloadVi: 'Tải CV Tiếng Việt (PDF)',
      downloadEn: 'Tải CV Tiếng Anh (PDF)',
      githubLabel: 'Xem mã nguồn GitHub',
      footerNote: 'Thiết kế bằng chuẩn UI/UX Pro Max · React 19 + GSAP ScrollTrigger + Lenis · Tự host trên Ubuntu Server & Cloudflare Tunnel.',
    },
  },
  en: {
    nav: {
      about: 'Overview',
      projects: 'Projects',
      experience: 'Journey',
      skills: 'Skills',
      contact: 'Contact',
      downloadCv: 'Resume',
    },
    hero: {
      status: 'Open to Software / Full-Stack & AI Roles',
      eyebrow: '01 · SOFTWARE ENGINEER PORTFOLIO',
      ctaPrimary: 'Explore Projects',
      ctaSecondary: 'Download CV (PDF)',
      ctaContact: 'Get in Touch',
      scrollHint: 'Scroll down to explore the journey',
      liveNode: 'Self-hosted on Ubuntu VPS · Cloudflare HTTPS',
    },
    impact: {
      eyebrow: '02 · CORE CAPABILITIES',
      title: 'Full-Stack Software Engineer with Hands-On Systems Depth',
      subtitle:
        'Combining enterprise software engineering (.NET, PHP, React/Next.js, AI) with 3 years of hardware, networking, Linux Server & CCTV operations — owning the entire lifecycle from code to production.',
    },
    projects: {
      eyebrow: '03 · SELECTED CASE STUDIES',
      title: 'Systems Built & Delivered to Production',
      subtitle: 'Scroll through each chapter to inspect architecture, real-world impact, and interactive previews.',
      inspectBtn: 'Inspect Architecture',
      closeBtn: 'Close',
      highlightsTitle: 'Engineering & Delivery Highlights',
      stackTitle: 'Technology Stack',
    },
    experience: {
      eyebrow: '04 · CAREER TIMELINE',
      title: 'From Hardware & Networking to Enterprise Software & AI',
      subtitle: 'A hands-on trajectory uniting bare-metal reliability with modern full-stack software craft.',
      educationTitle: 'Education & Honors',
      strengthsTitle: 'Work Ethic & Strengths',
    },
    skills: {
      eyebrow: '05 · TECHNICAL MATRIX',
      title: 'Full-Spectrum Technology Stack',
      subtitle: 'Filter by discipline to inspect depth across backend, frontend/AI, databases, and infrastructure.',
      filterAll: 'All',
    },
    contact: {
      eyebrow: '06 · LET’S CONNECT',
      title: 'Ready to Ship Impact with Your Team',
      subtitle:
        'Open to .NET / Full-Stack / AI Developer roles or hybrid Software & Systems Engineering positions in Ho Chi Minh City.',
      copyEmail: 'Copy Email',
      copyPhone: 'Copy Phone',
      copied: 'Copied!',
      sendEmail: 'Send Direct Email',
      downloadVi: 'Download Vietnamese CV (PDF)',
      downloadEn: 'Download English CV (PDF)',
      githubLabel: 'View GitHub Profile',
      footerNote: 'Crafted with UI/UX Pro Max · React 19 + GSAP ScrollTrigger + Lenis · Self-hosted on Ubuntu Server & Cloudflare Tunnel.',
    },
  },
} as const;
