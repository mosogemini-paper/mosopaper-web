/**
 * MOSO — File cấu hình trung tâm (Single Source of Truth cho Website)
 * Chỉnh sửa thông tin thương hiệu, liên hệ, ảnh hoặc link sàn TMĐT tại đây
 * mà không cần chạm vào HTML/CSS/JS.
 */
window.MOSO_CONFIG = {
  brand: {
    name: "MOSO",
    tagline: "Giấy vệ sinh 100% bột tre nguyên sinh — Cotton Softness",
    slogan: "MOSO – Mềm êm từng tờ, an tâm từng giờ",
    domain: "mosopaper.com",
    siteUrl: "https://mosopaper.com"
  },

  contact: {
    email: "hello@mosopaper.com",
    phoneRaw: "0383449998",
    phoneDisplay: "0383 449 998",
    secondaryPhoneDisplay: "0981 117 039",
    zaloUrl: "https://zalo.me/0383449998",
    telUrl: "tel:0383449998",
    workingHours: "Thứ 2 – Thứ 7 | 08:00 – 18:00",
    responseSla: "Phản hồi báo giá & lịch gửi mẫu trong ngày làm việc"
  },

  product: {
    sku: "QT-MS120G",
    fullName: "Giấy vệ sinh cuộn có lõi — Cotton Softness",
    shortName: "Giấy vệ sinh từ tre MOSO",
    material: "100% bột tre nguyên sinh tự nhiên",
    plies: 3,
    gsm: 15,
    sheetSize: "100 mm × 100 mm",
    sheetsPerRoll: 255,
    rollDimensions: "Đường kính 95 ± 1 mm × Cao 104 mm",
    gramsPerRoll: 120,
    rollsPerPack: 6,
    packsPerCarton: 16,
    rollsPerCarton: 96, // 16 lốc × 6 gói (cuộn)
    shelfLife: "03 năm kể từ ngày sản xuất",
    origin: "Trung Quốc",
    standard: "GB/T 20810",
    conformity: "Theo QCVN 09:2015/BCT",
    barcode: "6 975071 142314",
    coreType: "Cuộn có lõi, bọc màng kín riêng từng cuộn"
  },

  legal: {
    importerName: "CÔNG TY TNHH QUYỀN TÔN VIỆT NAM",
    importerAddress:
      "Số 09, đường N1, Khu tái định cư Bắc Sơn, xã Bình Minh, Thành phố Đồng Nai, Việt Nam",
    importerPhones: "0383 449 998 – 0981 117 039",
    manufacturerName: "Sichuan Fengsheng Bamboo NewMaterials Co., Ltd.",
    manufacturerAddress:
      "Building 2, Group 2, Yongping Village, Xiaogu Town, Qianwei County, Leshan City, Sichuan Province, China"
  },

  // Bộ ảnh chuẩn cho Gallery & Lightbox (Prev/Next + alt đồng bộ)
  gallery: [
    {
      src: "./assets/images/pack-b2b-supply.jpg?v=2",
      alt: "Lốc 6 cuộn túi có quai xách 2×3 và thùng carton kraft MOSO 16 lốc (96 cuộn)",
      caption: "Quy cách thực tế B2B — Lốc 6 cuộn túi có quai xách & thùng carton 16 lốc"
    },
    {
      src: "./assets/images/hero-moso-studio.jpg",
      alt: "Bộ ảnh studio nhận diện giấy vệ sinh từ tre MOSO Cotton Softness 120g/cuộn",
      caption: "MOSO Cotton Softness — Dàn dựng studio từ sản phẩm thật QT-MS120G"
    },
    {
      src: "./assets/images/texture-cotton-softness.jpg",
      alt: "Cận cảnh vân giấy vệ sinh 3 lớp dập nổi trắng sạch MOSO",
      caption: "Cận cảnh chất giấy 3 lớp dập nổi — Mềm mịn, ít bụi giấy"
    },
    {
      src: "./assets/images/b2b-hospitality-scene.jpg",
      alt: "Giấy vệ sinh MOSO bọc kín từng cuộn trong phòng tắm khách sạn boutique",
      caption: "Trải nghiệm thực tế tại không gian khách sạn / homestay boutique"
    },
    {
      src: "./assets/images/test-water-dissolve.jpg",
      alt: "Kiểm chứng giấy tre MOSO dễ tan trong nước sạch",
      caption: "Bài test độ tan — Rã sợi tự nhiên trong nước, giảm tắc đường ống"
    }
  ],

  // Điền link gian hàng khi mở sàn — giao diện sẽ tự động hiển thị nút truy cập
  ecommerceChannels: {
    comingSoon: true,
    shopeeUrl: "",
    tiktokUrl: ""
  },

  // Tùy chọn: gắn URL Google Apps Script / Formspree để lưu lead tự động
  webhookUrl: "",

  // Định mức tiêu thụ B2B tham khảo (dùng cho công cụ ước tính sản lượng)
  calculatorPresets: {
    hotel: {
      label: "Khách sạn / Homestay",
      optionValue: "Khách sạn / Homestay",
      unitLabel: "Số phòng lưu trú",
      defaultValue: 20,
      min: 1,
      max: 500,
      rollsPerUnitPerMonth: 9,
      note: "Tham khảo ~9 cuộn 120g/phòng/tháng (tùy công suất phòng & số khách)."
    },
    horeca: {
      label: "Nhà hàng / Cafe",
      optionValue: "Nhà hàng / Cafe",
      unitLabel: "Số bàn phục vụ",
      defaultValue: 25,
      min: 1,
      max: 500,
      rollsPerUnitPerMonth: 4,
      note: "Tham khảo ~4 cuộn 120g/bàn/tháng (tùy lưu lượng khách & số buồng WC)."
    },
    office: {
      label: "Văn phòng / Spa",
      optionValue: "Văn phòng / Spa",
      unitLabel: "Số nhân sự / lượt khách TB ngày",
      defaultValue: 40,
      min: 5,
      max: 2000,
      rollsPerUnitPerMonth: 1.8,
      note: "Tham khảo ~1,8 cuộn 120g/người/tháng (môi trường văn phòng giờ hành chính)."
    },
    dealer: {
      label: "Đại lý / NPP",
      optionValue: "Đại lý / NPP",
      unitLabel: "Số thùng nhập dự kiến/tháng",
      defaultValue: 10,
      min: 1,
      max: 1000,
      isDirectCarton: true,
      note: "1 thùng chuẩn = 16 lốc = 96 gói (cuộn) • 11,52 kg giấy tịnh."
    }
  }
};
