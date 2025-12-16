// FAQ Data - Câu hỏi thường gặp và trả lời tự động
// Bot sẽ tìm kiếm keywords trong tin nhắn của khách

const faqData = [
  {
    keywords: ['gio', 'giờ', 'mo cua', 'mở cửa', 'lam viec', 'làm việc', 'hoat dong', 'hoạt động', 'dong cua', 'đóng cửa'],
    answer: 'Cửa hàng hoạt động từ 8:00 - 22:00 hàng ngày, kể cả cuối tuần và ngày lễ.'
  },
  {
    keywords: ['dia chi', 'địa chỉ', 'o dau', 'ở đâu', 'cua hang', 'cửa hàng', 'showroom', 'chi nhanh', 'chi nhánh'],
    answer: 'Cửa hàng chính: 123 Đường 3/2, Quận Ninh Kiều, Cần Thơ. Bạn có thể xem bản đồ trên website.'
  },
  {
    keywords: ['ship', 'giao hang', 'giao hàng', 'van chuyen', 'vận chuyển', 'delivery', 'phi ship', 'phí ship', 'phi giao', 'phí giao'],
    answer: 'Chúng tôi giao hàng toàn quốc. Miễn phí ship cho đơn từ 500.000đ. Đơn dưới 500.000đ phí ship 30.000đ nội thành, 50.000đ ngoại thành.'
  },
  {
    keywords: ['doi tra', 'đổi trả', 'tra hang', 'trả hàng', 'hoan tien', 'hoàn tiền', 'bao hanh', 'bảo hành', 'doi san pham', 'đổi sản phẩm'],
    answer: 'Chính sách đổi trả trong 7 ngày nếu sản phẩm còn nguyên seal. Vui lòng giữ hóa đơn và liên hệ hotline để được hỗ trợ.'
  },
  {
    keywords: ['thanh toan', 'thanh toán', 'tra tien', 'trả tiền', 'payment', 'chuyen khoan', 'chuyển khoản', 'cod', 'tien mat', 'tiền mặt'],
    answer: 'Chúng tôi hỗ trợ: COD (thanh toán khi nhận hàng), chuyển khoản ngân hàng, và VNPay. Tất cả đều an toàn và bảo mật.'
  },
  {
    keywords: ['giam gia', 'giảm giá', 'khuyen mai', 'khuyến mãi', 'voucher', 'ma giam', 'mã giảm', 'sale', 'uu dai', 'ưu đãi'],
    answer: 'Bạn có thể xem các chương trình khuyến mãi trên trang chủ. Đăng ký thành viên để nhận voucher giảm 10% cho đơn hàng đầu tiên!'
  },
  {
    keywords: ['chinh hang', 'chính hãng', 'that', 'thật', 'gia', 'giả', 'fake', 'auth', 'authentic'],
    answer: 'Tất cả sản phẩm tại Perfume Shop đều là hàng chính hãng, nhập khẩu trực tiếp. Chúng tôi cam kết 100% authentic và có thể kiểm tra barcode.'
  },
  {
    keywords: ['tu van', 'tư vấn', 'goi y', 'gợi ý', 'nen mua', 'nên mua', 'phu hop', 'phù hợp', 'chon', 'chọn'],
    answer: 'Bạn muốn tìm nước hoa cho nam hay nữ? Hương nào bạn thích (hoa, trái cây, gỗ, ...)? Cho tôi biết để tư vấn tốt hơn, hoặc nhấn "Chat với nhân viên" để được hỗ trợ trực tiếp.'
  },
  {
    keywords: ['don hang', 'đơn hàng', 'theo doi', 'theo dõi', 'tracking', 'trang thai', 'trạng thái', 'dang o dau', 'đang ở đâu'],
    answer: 'Bạn có thể theo dõi đơn hàng tại mục "Đơn hàng của tôi" sau khi đăng nhập. Nếu cần hỗ trợ thêm, vui lòng cung cấp mã đơn hàng.'
  },
  {
    keywords: ['lien he', 'liên hệ', 'hotline', 'so dien thoai', 'số điện thoại', 'email', 'contact'],
    answer: 'Hotline: 1900.xxxx (8:00-22:00). Email: support@perfumeshop.vn. Hoặc chat trực tiếp với nhân viên tại đây!'
  },
  {
    keywords: ['dang ky', 'đăng ký', 'tai khoan', 'tài khoản', 'thanh vien', 'thành viên', 'sign up', 'register'],
    answer: 'Bạn có thể đăng ký tài khoản tại trang Đăng ký. Thành viên sẽ được tích điểm, nhận voucher và nhiều ưu đãi khác.'
  },
  {
    keywords: ['nam', 'nuoc hoa nam', 'nước hoa nam', 'cho nam', 'men', 'masculine'],
    answer: 'Nước hoa nam bán chạy: Dior Sauvage, Bleu de Chanel, Acqua di Gio. Bạn có thể xem thêm tại danh mục "Nước hoa Nam" trên menu.'
  },
  {
    keywords: ['nu', 'nữ', 'nuoc hoa nu', 'nước hoa nữ', 'cho nu', 'cho nữ', 'women', 'feminine'],
    answer: 'Nước hoa nữ bán chạy: Coco Mademoiselle, Miss Dior, Lancome La Vie Est Belle. Xem thêm tại danh mục "Nước hoa Nữ".'
  },
  {
    keywords: ['unisex', 'ca nam va nu', 'cả nam và nữ', 'dung chung', 'dùng chung'],
    answer: 'Nước hoa unisex phổ biến: CK One, Jo Malone, Le Labo Santal 33. Phù hợp cho cả nam và nữ!'
  }
];

// Hàm tìm câu trả lời dựa trên tin nhắn
const findAnswer = (message) => {
  const lowerMessage = message.toLowerCase();

  for (const faq of faqData) {
    for (const keyword of faq.keywords) {
      if (lowerMessage.includes(keyword)) {
        return {
          found: true,
          answer: faq.answer
        };
      }
    }
  }

  return {
    found: false,
    answer: null
  };
};

// Tin nhắn chào mừng
const welcomeMessage = 'Xin chào! Tôi là trợ lý ảo của Perfume Shop. Tôi có thể giúp bạn về:\n\n• Thông tin sản phẩm\n• Chính sách giao hàng, đổi trả\n• Chương trình khuyến mãi\n• Hỗ trợ đặt hàng\n\nHãy nhập câu hỏi hoặc chọn "Chat với nhân viên" nếu cần hỗ trợ trực tiếp!';

// Tin nhắn khi không hiểu
const fallbackMessage = 'Xin lỗi, tôi chưa hiểu câu hỏi của bạn. Bạn có thể:\n\n1. Thử diễn đạt lại câu hỏi\n2. Chat trực tiếp với nhân viên';

module.exports = {
  faqData,
  findAnswer,
  welcomeMessage,
  fallbackMessage
};
