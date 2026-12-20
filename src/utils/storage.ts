import { CommunityPost, PomodoroState, StudyDoc, StudyTask, UserProfile } from '../types';

const memStore: Record<string, unknown> = {};

export const Store = {
  get<T>(key: string, fallback: T): T {
    try {
      const val = localStorage.getItem(key);
      return val ? (JSON.parse(val) as T) : fallback;
    } catch {
      return memStore[key] !== undefined ? (memStore[key] as T) : fallback;
    }
  },
  set<T>(key: string, value: T): void {
    memStore[key] = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Fallback to memory store if storage is restricted
    }
  },
  remove(key: string): void {
    delete memStore[key];
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};

export function getInitials(name?: string): string {
  const parts = (name || 'U').trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (parts[0][0] || 'U').toUpperCase();
}

export function sanitizePostHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'CODE', 'BR', 'P', 'DIV', 'SPAN']);

  const cleanNode = (node: Node): Node | null => {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();
    const container = allowedTags.has(tag)
      ? document.createElement(tag.toLowerCase())
      : document.createDocumentFragment();

    Array.from(el.childNodes).forEach((child) => {
      const cleaned = cleanNode(child);
      if (cleaned) container.appendChild(cleaned);
    });
    return container;
  };

  const wrapper = document.createElement('div');
  Array.from(doc.body.childNodes).forEach((child) => {
    const cleaned = cleanNode(child);
    if (cleaned) wrapper.appendChild(cleaned);
  });
  return wrapper.innerHTML;
}

export function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  return doc.body.textContent || '';
}

const SEED_VERSION = 'v2';

function buildDefaultDocs(): StudyDoc[] {
  return [
    // ===== LỚP 11 (giữ nguyên 4 tài liệu ban đầu + bổ sung thêm) =====
    {
      id: 'd-1',
      title: 'Bộ 10 đề thi giữa HK1 Toán 11 (Có đáp án)',
      subject: 'Toán',
      grade: '11',
      type: 'exam',
      fileType: 'PDF',
      downloads: 142,
      author: 'Nguyễn Minh Anh',
      preview:
        'Câu 1: Giải phương trình sin(x) + cos(x) = sqrt(2).\nCâu 2: Tìm tập xác định của hàm số y = tan(2x - pi/3).\nCâu 3: Cho cấp số cộng (u_n) có u_1 = 3, d = 4. Tính tổng 10 số hạng đầu tiên.',
    },
    {
      id: 'd-2',
      title: 'Tổng hợp công thức Vật Lý 11 Chương Dao động',
      subject: 'Lý',
      grade: '11',
      type: 'theory',
      fileType: 'PDF',
      downloads: 98,
      author: 'Trần Hoàng Nam',
      preview:
        '1. Phương trình dao động: x = A.cos(wt + phi)\n2. Vận tốc cực đại: vmax = wA | Gia tốc cực đại: amax = w^2.A\n3. Hệ thức độc lập thời gian: A^2 = x^2 + (v/w)^2\n4. Chu kỳ con lắc lò xo: T = 2pi.sqrt(m/k).',
    },
    {
      id: 'd-3',
      title: 'Ngữ pháp Tiếng Anh 11 - Linking Verbs & Modals',
      subject: 'Anh',
      grade: '11',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 76,
      author: 'Lê Thảo Vy',
      preview:
        'Linking verbs: seem, look, sound, feel, taste, become + Adj.\nModal verbs: must (bắt buộc chủ quan), have to (bắt buộc khách quan), should/ought to (lời khuyên).\nVí dụ: You must wear a helmet when riding a motorbike.',
    },
    {
      id: 'd-4',
      title: '50 bài tập Hóa học 11 Cân bằng hóa học',
      subject: 'Hóa',
      grade: '11',
      type: 'exercise',
      fileType: 'PDF',
      downloads: 83,
      author: 'Học sinh Demo',
      preview:
        'Bài 1: Tính hằng số cân bằng Kc của phản ứng tổng hợp NH3: N2 + 3H2 ⇌ 2NH3.\nBài 2: Vận dụng nguyên lý chuyển dịch cân bằng Le Chatelier khi tăng áp suất.\nBài 3: Tính pH của dung dịch HCl 0,01M và NaOH 0,001M.',
    },
    {
      id: 'd-11-toan-2',
      title: 'Bộ đề ôn tập HK1 Toán 11 - Dãy số & Hình học không gian',
      subject: 'Toán',
      grade: '11',
      type: 'exam',
      fileType: 'PDF',
      downloads: 118,
      author: 'Phạm Gia Huy',
      preview:
        'Câu 1: Chứng minh dãy số u_n = (2n + 1)/(n + 2) bị chặn.\nCâu 2: Cho hình chóp S.ABCD có đáy là hình bình hành. Tìm giao tuyến của (SAC) và (SBD).\nCâu 3: Tính giới hạn lim (3n^2 - n)/(n^2 + 5).',
    },
    {
      id: 'd-11-van-1',
      title: 'Đề cương nghị luận văn học lớp 11 - Chữ người tử tù',
      subject: 'Văn',
      grade: '11',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 91,
      author: 'Đỗ Ngọc Hân',
      preview:
        'I. Mở bài: Giới thiệu Nguyễn Tuân và truyện ngắn "Chữ người tử tù".\nII. Thân bài:\n- Vẻ đẹp tài hoa, khí phách, thiên lương của Huấn Cao.\n- Cảnh cho chữ — "một cảnh tượng xưa nay chưa từng có".\nIII. Kết bài: Khẳng định giá trị tư tưởng và nghệ thuật.',
    },
    {
      id: 'd-11-van-2',
      title: 'Bộ 5 đề kiểm tra đọc hiểu & viết nghị luận Văn 11',
      subject: 'Văn',
      grade: '11',
      type: 'exam',
      fileType: 'PDF',
      downloads: 67,
      author: 'Vũ Bảo Trâm',
      preview:
        'Phần I. Đọc hiểu (3,0 điểm): Xác định thể thơ và biện pháp tu từ trong đoạn trích.\nPhần II. Làm văn (7,0 điểm): Viết bài văn nghị luận phân tích hình tượng người phụ nữ trong bài thơ "Tự tình II".',
    },
    {
      id: 'd-11-anh-2',
      title: 'Bộ 8 đề kiểm tra Tiếng Anh 11 HK1 kèm đáp án chi tiết',
      subject: 'Anh',
      grade: '11',
      type: 'answer',
      fileType: 'PDF',
      downloads: 129,
      author: 'Lê Thảo Vy',
      preview:
        'Part 1. Pronunciation & Stress: 1.A  2.C  3.B  4.D\nPart 2. Grammar: Choose the correct form (Past Simple vs Present Perfect).\nPart 3. Reading comprehension: Sustainable cities of the future.',
    },
    {
      id: 'd-11-ly-2',
      title: '40 bài tập Sóng cơ & Sóng ánh sáng Vật Lý 11 (Có giải)',
      subject: 'Lý',
      grade: '11',
      type: 'exercise',
      fileType: 'PDF',
      downloads: 74,
      author: 'Trần Hoàng Nam',
      preview:
        'Bài 1: Một sóng cơ có tần số f = 20 Hz, tốc độ truyền sóng v = 40 m/s. Tính bước sóng lambda = v/f = 2 m.\nBài 2: Thí nghiệm Y-âng về giao thoa ánh sáng: i = lambda.D/a.',
    },
    {
      id: 'd-11-hoa-2',
      title: 'Đề thi học kỳ 1 Hóa học 11 - Nitrogen & Sulfur',
      subject: 'Hóa',
      grade: '11',
      type: 'exam',
      fileType: 'PDF',
      downloads: 88,
      author: 'Ngô Thanh Tùng',
      preview:
        'Câu 1: Viết phương trình nhiệt hóa học của phản ứng tổng hợp NH3.\nCâu 2: Phân biệt HNO3 đặc nguội và H2SO4 đặc khi tác dụng với kim loại Fe, Al.\nCâu 3: Tính thể tích khí SO2 sinh ra khi đốt cháy 3,2g S.',
    },
    {
      id: 'd-11-sinh-1',
      title: 'Tổng hợp lý thuyết Sinh học 11 - Trao đổi chất ở thực vật',
      subject: 'Sinh',
      grade: '11',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 64,
      author: 'Hoàng Khánh Linh',
      preview:
        '1. Con đường hút nước và ion khoáng ở rễ: gian bào và tế bào chất.\n2. Pha sáng và pha tối trong quang hợp ở thực vật C3, C4, CAM.\n3. Vai trò của thoát hơi nước qua khí khổng và lớp cutin.',
    },
    {
      id: 'd-11-sinh-2',
      title: 'Bộ đề trắc nghiệm Sinh học 11 - Cảm ứng & Sinh trưởng',
      subject: 'Sinh',
      grade: '11',
      type: 'exam',
      fileType: 'PDF',
      downloads: 53,
      author: 'Hoàng Khánh Linh',
      preview:
        'Câu 1: Cơ chế hướng sáng ở thực vật liên quan đến hormone nào? (Auxin)\nCâu 2: Phân biệt điện thế nghỉ và điện thế hoạt động trên màng tế bào thần kinh.',
    },

    // ===== LỚP 10 =====
    {
      id: 'd-10-toan-1',
      title: 'Bộ 10 đề kiểm tra giữa HK1 Toán 10 (Mệnh đề & Tập hợp)',
      subject: 'Toán',
      grade: '10',
      type: 'exam',
      fileType: 'PDF',
      downloads: 164,
      author: 'Nguyễn Đức Minh',
      preview:
        'Câu 1: Lập mệnh đề phủ định của "∀x ∈ R, x^2 + 1 > 0".\nCâu 2: Cho A = [-2; 4), B = (1; 6]. Tìm A ∩ B, A ∪ B và A \\ B.\nCâu 3: Biểu diễn miền nghiệm của bất phương trình 2x - y ≤ 4.',
    },
    {
      id: 'd-10-toan-2',
      title: 'Chuyên đề Vectơ & Hệ thức lượng trong tam giác 10',
      subject: 'Toán',
      grade: '10',
      type: 'exercise',
      fileType: 'PDF',
      downloads: 112,
      author: 'Nguyễn Đức Minh',
      preview:
        '1. Định lý côsin: a^2 = b^2 + c^2 - 2bc.cosA.\n2. Định lý sin: a/sinA = b/sinB = c/sinC = 2R.\n3. Tích vô hướng hai vectơ: a.b = |a|.|b|.cos(a,b).',
    },
    {
      id: 'd-10-van-1',
      title: 'Tổng hợp kiến thức Ngữ Văn 10 - Thần thoại & Sử thi',
      subject: 'Văn',
      grade: '10',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 89,
      author: 'Bùi Phương Thảo',
      preview:
        '1. Đặc trưng thần thoại: giải thích nguồn gốc vũ trụ, nhân vật thần linh siêu nhiên.\n2. Đặc trưng sử thi: người anh hùng đại diện cho cộng đồng (Đăm Săn, Ô-đi-xê).\n3. Cách viết bài văn phân tích một tác phẩm truyện.',
    },
    {
      id: 'd-10-van-2',
      title: 'Bộ đề thi học kỳ 1 Văn 10 kèm hướng dẫn chấm',
      subject: 'Văn',
      grade: '10',
      type: 'answer',
      fileType: 'PDF',
      downloads: 73,
      author: 'Bùi Phương Thảo',
      preview:
        'Đề 1: Đọc hiểu bài thơ "Mùa xuân chín" và viết đoạn văn nghị luận xã hội 150 chữ về tinh thần tự học.\nGợi ý đáp án chi tiết theo thang điểm 10.',
    },
    {
      id: 'd-10-anh-1',
      title: 'Tổng hợp từ vựng & ngữ pháp Tiếng Anh 10 Global Success',
      subject: 'Anh',
      grade: '10',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 135,
      author: 'Lê Thảo Vy',
      preview:
        'Unit 1: Family Life (Present Simple vs Present Continuous).\nUnit 2: Humans and the Environment (Will vs Be going to & Passive Voice).\nUnit 3: Music (Compound sentences, to-infinitives & bare infinitives).',
    },
    {
      id: 'd-10-anh-2',
      title: 'Bộ 6 đề kiểm tra cuối HK1 Tiếng Anh 10 (Có đáp án)',
      subject: 'Anh',
      grade: '10',
      type: 'exam',
      fileType: 'PDF',
      downloads: 101,
      author: 'Trần Gia Bảo',
      preview:
        'Section A: Listening (10 questions)\nSection B: Language Focus (Vocabulary, Tenses, Passive voice)\nSection C: Reading & Writing a short letter about volunteering.',
    },
    {
      id: 'd-10-ly-1',
      title: 'Công thức & Bài tập Động học Vật Lý 10',
      subject: 'Lý',
      grade: '10',
      type: 'exercise',
      fileType: 'PDF',
      downloads: 94,
      author: 'Phạm Quốc Khánh',
      preview:
        '1. Chuyển động thẳng biến đổi đều: v = v0 + a.t; d = v0.t + 1/2.a.t^2.\n2. Hệ thức độc lập: v^2 - v0^2 = 2.a.d.\n3. Sự rơi tự do: h = 1/2.g.t^2 (với g ≈ 9,8 m/s^2).',
    },
    {
      id: 'd-10-hoa-1',
      title: 'Đề ôn tập Hóa học 10 - Cấu tạo nguyên tử & Bảng tuần hoàn',
      subject: 'Hóa',
      grade: '10',
      type: 'exam',
      fileType: 'PDF',
      downloads: 86,
      author: 'Ngô Thanh Tùng',
      preview:
        'Câu 1: Viết cấu hình electron của nguyên tử Fe (Z = 26) và Cl (Z = 17).\nCâu 2: So sánh bán kính nguyên tử và độ âm điện của Na, Mg, Al.\nCâu 3: Giải thích quy tắc octet qua phân tử NH3, H2O.',
    },
    {
      id: 'd-10-hoa-2',
      title: 'Bài tập Liên kết hóa học & Phản ứng oxi hóa - khử 10',
      subject: 'Hóa',
      grade: '10',
      type: 'answer',
      fileType: 'PDF',
      downloads: 69,
      author: 'Ngô Thanh Tùng',
      preview:
        'Phương pháp thăng bằng electron:\nBước 1: Xác định số oxi hóa của nguyên tố thay đổi.\nBước 2: Viết quá trình oxi hóa và quá trình khử.\nBước 3: Cân bằng hệ số và kiểm tra nguyên tố O, H.',
    },
    {
      id: 'd-10-sinh-1',
      title: 'Tóm tắt lý thuyết Sinh học 10 - Tế bào học & Chuyển hóa',
      subject: 'Sinh',
      grade: '10',
      type: 'theory',
      fileType: 'PDF',
      downloads: 58,
      author: 'Hoàng Khánh Linh',
      preview:
        '1. Cấu trúc tế bào nhân sơ và tế bào nhân thực.\n2. Thành phần hóa học của tế bào: Carbohydrate, Lipid, Protein, Nucleic acid.\n3. Vận chuyển thụ động, chủ động và xuất nhập bào qua màng sinh chất.',
    },

    // ===== LỚP 12 =====
    {
      id: 'd-12-toan-1',
      title: 'Bộ 15 đề luyện thi THPT Quốc gia Toán 12 (Có lời giải)',
      subject: 'Toán',
      grade: '12',
      type: 'exam',
      fileType: 'PDF',
      downloads: 312,
      author: 'Nguyễn Minh Anh',
      preview:
        'Câu 1: Tìm khoảng đồng biến, nghịch biến của hàm số y = x^3 - 3x^2 + 2.\nCâu 2: Tìm giá trị lớn nhất, nhỏ nhất trên đoạn [a; b].\nCâu 3: Tính tích phân và thể tích khối tròn xoay.\nCâu 4: Phương trình mặt phẳng, đường thẳng trong không gian Oxyz.',
    },
    {
      id: 'd-12-toan-2',
      title: 'Sổ tay công thức Đạo hàm - Nguyên hàm - Tích phân 12',
      subject: 'Toán',
      grade: '12',
      type: 'theory',
      fileType: 'PDF',
      downloads: 245,
      author: 'Phạm Gia Huy',
      preview:
        '∫ x^n dx = x^(n+1)/(n+1) + C (n ≠ -1)\n∫ e^x dx = e^x + C | ∫ 1/x dx = ln|x| + C\n∫ sin(x) dx = -cos(x) + C | ∫ cos(x) dx = sin(x) + C\nTích phân từng phần: ∫ u dv = uv - ∫ v du.',
    },
    {
      id: 'd-12-van-1',
      title: 'Tuyển tập dàn ý nghị luận văn học trọng tâm thi THPT 12',
      subject: 'Văn',
      grade: '12',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 198,
      author: 'Đỗ Ngọc Hân',
      preview:
        'Tổng hợp dàn ý chi tiết: Tuyên ngôn Độc lập, Tây Tiến, Việt Bắc, Đất Nước, Sóng, Vợ chồng A Phủ, Vợ nhặt, Chiếc thuyền ngoài xa, Ai đã đặt tên cho dòng sông?',
    },
    {
      id: 'd-12-van-2',
      title: 'Bộ đề thi thử Ngữ Văn 12 (Theo cấu trúc mới 2025+)',
      subject: 'Văn',
      grade: '12',
      type: 'exam',
      fileType: 'PDF',
      downloads: 154,
      author: 'Vũ Bảo Trâm',
      preview:
        'Phần I. Đọc hiểu văn bản ngoài SGK (4,0 điểm).\nPhần II. Viết (6,0 điểm): Đoạn văn nghị luận văn học (200 chữ) và bài văn nghị luận xã hội (600 chữ).',
    },
    {
      id: 'd-12-anh-1',
      title: 'Bộ 12 đề thi thử Tiếng Anh 12 THPT QG kèm giải thích',
      subject: 'Anh',
      grade: '12',
      type: 'answer',
      fileType: 'PDF',
      downloads: 267,
      author: 'Lê Thảo Vy',
      preview:
        'Tổng hợp câu hỏi đọc điền, đọc hiểu, sắp xếp hội thoại/đoạn văn và từ vựng C1 thường gặp.\nĐính kèm bảng giải nghĩa từ vựng và cấu trúc đảo ngữ, câu điều kiện hỗn hợp.',
    },
    {
      id: 'd-12-anh-2',
      title: '100 Phrasal Verbs & Idioms hay ra trong đề thi Anh 12',
      subject: 'Anh',
      grade: '12',
      type: 'theory',
      fileType: 'DOCX',
      downloads: 183,
      author: 'Trần Gia Bảo',
      preview:
        'break down (hỏng/suy sụp) · carry out (tiến hành) · put off (trì hoãn) · turn down (từ chối)\nonce in a blue moon (rất hiếm khi) · hit the books (học chăm chỉ).',
    },
    {
      id: 'd-12-ly-1',
      title: 'Bộ 10 đề tổng ôn Vật Lý 12 - Vật lý nhiệt & Khí lý tưởng',
      subject: 'Lý',
      grade: '12',
      type: 'exam',
      fileType: 'PDF',
      downloads: 146,
      author: 'Trần Hoàng Nam',
      preview:
        'Câu 1: Định luật I nhiệt động lực học: ΔU = Q + A.\nCâu 2: Phương trình trạng thái khí lý tưởng: pV/T = hằng số.\nCâu 3: Tính nhiệt lượng nóng chảy Q = λ.m và nhiệt hóa hơi Q = L.m.',
    },
    {
      id: 'd-12-hoa-1',
      title: 'Chuyên đề Ester - Lipid & Carbohydrate Hóa học 12',
      subject: 'Hóa',
      grade: '12',
      type: 'exercise',
      fileType: 'PDF',
      downloads: 138,
      author: 'Ngô Thanh Tùng',
      preview:
        'Bài 1: Phản ứng thủy phân ester trong môi trường kiềm (xà phòng hóa).\nBài 2: Phân biệt glucose, fructose, saccharose và tinh bột bằng thuốc thử.\nBài 3: Tính khối lượng xà phòng và glycerol thu được.',
    },
    {
      id: 'd-12-hoa-2',
      title: 'Bộ đề thi thử Hóa học 12 HK1 (Có đáp án & giải nhanh)',
      subject: 'Hóa',
      grade: '12',
      type: 'answer',
      fileType: 'PDF',
      downloads: 121,
      author: 'Học sinh Demo',
      preview:
        'Áp dụng định luật bảo toàn khối lượng, bảo toàn electron và bảo toàn nguyên tố cho các bài toán amine, amino acid, polymer.',
    },
    {
      id: 'd-12-sinh-1',
      title: 'Bộ đề tổng ôn Sinh học 12 - Di truyền học & Tiến hóa',
      subject: 'Sinh',
      grade: '12',
      type: 'exam',
      fileType: 'PDF',
      downloads: 109,
      author: 'Hoàng Khánh Linh',
      preview:
        'Câu 1: Quá trình nhân đôi DNA, phiên mã và dịch mã.\nCâu 2: Quy luật phân li độc lập của Mendel và hoán vị gene.\nCâu 3: Tính tần số alen theo định luật Hardy-Weinberg: p^2 + 2pq + q^2 = 1.',
    },
  ];
}

function buildDefaultPosts(now: number): CommunityPost[] {
  const hr = 3600000;
  return [
    // Toán (2 bài)
    {
      id: 'p-1',
      authorId: 'u-1',
      authorName: 'Nguyễn Minh Anh',
      subject: 'Toán',
      content:
        'Mẹo nhớ nhanh bảng giá trị lượng giác góc đặc biệt là dùng quy tắc bàn tay trái nhé! Chú ý <code>sin(pi/6) = 1/2</code>.',
      likes: ['demo-001', 'u-2'],
      bookmarks: [],
      createdAt: new Date(now - hr * 3).toISOString(),
      comments: [
        {
          id: 'c-1',
          authorName: 'Trần Hoàng Nam',
          text: 'Rất hữu ích, cảm ơn cậu!',
          createdAt: new Date(now - hr).toISOString(),
        },
      ],
    },
    {
      id: 'p-toan-2',
      authorId: 'u-3',
      authorName: 'Phạm Gia Huy',
      subject: 'Toán',
      content:
        'Ai đang ôn phần <b>cấp số cộng và cấp số nhân</b> thì nhớ công thức tổng <code>S_n = n(u_1 + u_n)/2</code> để đỡ bị nhầm khi làm trắc nghiệm nha.',
      likes: ['u-1'],
      bookmarks: ['demo-001'],
      createdAt: new Date(now - hr * 18).toISOString(),
      comments: [
        {
          id: 'c-toan-2',
          authorName: 'Nguyễn Minh Anh',
          text: 'Còn cấp số nhân thì nhớ điều kiện q ≠ 1 nữa nha.',
          createdAt: new Date(now - hr * 15).toISOString(),
        },
      ],
    },

    // Văn (2 bài)
    {
      id: 'p-van-1',
      authorId: 'u-4',
      authorName: 'Đỗ Ngọc Hân',
      subject: 'Văn',
      content:
        'Mình tổng hợp xong sơ đồ tư duy phân tích bài <b>Chữ người tử tù</b> (Nguyễn Tuân). Mọi người nhớ làm nổi bật 3 nét đẹp của Huấn Cao: <i>tài hoa, khí phách và thiên lương</i> nhé!',
      likes: ['demo-001', 'u-5'],
      bookmarks: ['demo-001'],
      createdAt: new Date(now - hr * 5).toISOString(),
      comments: [
        {
          id: 'c-van-1',
          authorName: 'Vũ Bảo Trâm',
          text: 'Quá chi tiết luôn, mình lưu lại ôn thi giữa kỳ đây.',
          createdAt: new Date(now - hr * 4).toISOString(),
        },
      ],
    },
    {
      id: 'p-van-2',
      authorId: 'u-5',
      authorName: 'Vũ Bảo Trâm',
      subject: 'Văn',
      content:
        'Bí quyết viết mở bài nghị luận xã hội ngắn gọn mà ấn tượng: bắt đầu bằng một câu danh ngôn hoặc hình ảnh thực tế gần gũi, sau đó dẫn thẳng vào vấn đề cần bàn luận.',
      likes: ['u-4'],
      bookmarks: [],
      createdAt: new Date(now - hr * 28).toISOString(),
      comments: [],
    },

    // Anh (2 bài)
    {
      id: 'p-2',
      authorId: 'u-2',
      authorName: 'Lê Thảo Vy',
      subject: 'Anh',
      content:
        'Mình vừa đăng tài liệu <b>Unit 3 Tiếng Anh 11</b> trong Thư viện, các bạn vào tải về ôn bài nhé!',
      likes: ['u-3'],
      bookmarks: ['demo-001'],
      createdAt: new Date(now - hr * 12).toISOString(),
      comments: [],
    },
    {
      id: 'p-anh-2',
      authorId: 'u-6',
      authorName: 'Trần Gia Bảo',
      subject: 'Anh',
      content:
        'Phân biệt nhanh <code>must</code> và <code>have to</code>: dùng <b>must</b> khi người nói tự thấy cần thiết, còn <b>have to</b> khi do nội quy hoặc hoàn cảnh bắt buộc.',
      likes: ['demo-001', 'u-2', 'u-1'],
      bookmarks: [],
      createdAt: new Date(now - hr * 34).toISOString(),
      comments: [
        {
          id: 'c-anh-2',
          authorName: 'Lê Thảo Vy',
          text: 'Chú ý phủ định nữa nhé: mustn’t (cấm) khác hẳn don’t have to (không cần).',
          createdAt: new Date(now - hr * 30).toISOString(),
        },
      ],
    },

    // Lý (2 bài)
    {
      id: 'p-ly-1',
      authorId: 'u-7',
      authorName: 'Trần Hoàng Nam',
      subject: 'Lý',
      content:
        'Mẹo giải nhanh bài <b>dao động điều hòa</b>: vẽ vòng tròn lượng giác sẽ tìm được thời gian đi từ x1 đến x2 nhanh hơn rất nhiều so với giải phương trình cos! Nhớ <code>T = 2π/ω</code>.',
      likes: ['demo-001', 'u-1'],
      bookmarks: [],
      createdAt: new Date(now - hr * 7).toISOString(),
      comments: [
        {
          id: 'c-ly-1',
          authorName: 'Phạm Quốc Khánh',
          text: 'Từ khi dùng vòng tròn lượng giác mình làm bài tập Lý nhanh gấp đôi.',
          createdAt: new Date(now - hr * 6).toISOString(),
        },
      ],
    },
    {
      id: 'p-ly-2',
      authorId: 'u-8',
      authorName: 'Phạm Quốc Khánh',
      subject: 'Lý',
      content:
        'Khi làm bài sóng cơ, đừng quên đổi đơn vị <b>cm ↔ m</b> trước khi tính bước sóng <code>λ = v / f</code> nhé cả lớp ơi, rất dễ mất điểm oan!',
      likes: ['u-7'],
      bookmarks: [],
      createdAt: new Date(now - hr * 40).toISOString(),
      comments: [],
    },

    // Hóa (2 bài)
    {
      id: 'p-hoa-1',
      authorId: 'u-9',
      authorName: 'Ngô Thanh Tùng',
      subject: 'Hóa',
      content:
        'Quy tắc nhớ nhanh <b>chuyển dịch cân bằng Le Chatelier</b>: hệ luôn "chống lại" tác động từ bên ngoài. Tăng nhiệt độ → dịch theo chiều thu nhiệt; tăng áp suất → giảm số mol khí.',
      likes: ['demo-001', 'u-3'],
      bookmarks: ['demo-001'],
      createdAt: new Date(now - hr * 9).toISOString(),
      comments: [
        {
          id: 'c-hoa-1',
          authorName: 'Nguyễn Minh Anh',
          text: 'Cách nhớ ngắn gọn dễ hiểu quá, cảm ơn Tùng!',
          createdAt: new Date(now - hr * 8).toISOString(),
        },
      ],
    },
    {
      id: 'p-hoa-2',
      authorId: 'u-9',
      authorName: 'Ngô Thanh Tùng',
      subject: 'Hóa',
      content:
        'Các bạn lớp 10 và 12 đã có thêm bộ đề <b>Cấu tạo nguyên tử</b> và <b>Ester - Lipid</b> trong Thư viện rồi nhé. Vào tải làm thử có đáp án đầy đủ!',
      likes: ['u-2'],
      bookmarks: [],
      createdAt: new Date(now - hr * 48).toISOString(),
      comments: [],
    },

    // Sinh (2 bài)
    {
      id: 'p-sinh-1',
      authorId: 'u-10',
      authorName: 'Hoàng Khánh Linh',
      subject: 'Sinh',
      content:
        'So sánh nhanh thực vật <b>C3, C4, CAM</b>: C3 cố định CO2 ở lục lạp tế bào mô giậu; C4 tách biệt về không gian; còn CAM tách biệt về thời gian (mở khí khổng ban đêm để tiết kiệm nước).',
      likes: ['demo-001'],
      bookmarks: [],
      createdAt: new Date(now - hr * 11).toISOString(),
      comments: [
        {
          id: 'c-sinh-1',
          authorName: 'Đỗ Ngọc Hân',
          text: 'Mình cứ hay nhầm C4 với CAM, đọc xong phân biệt được ngay.',
          createdAt: new Date(now - hr * 10).toISOString(),
        },
      ],
    },
    {
      id: 'p-sinh-2',
      authorId: 'u-10',
      authorName: 'Hoàng Khánh Linh',
      subject: 'Sinh',
      content:
        'Ôn tập Di truyền học lớp 12 nhớ công thức cân bằng Hardy-Weinberg: <code>p² + 2pq + q² = 1</code> với <code>p + q = 1</code>. Làm dạng bài quần thể cực kỳ chắc điểm!',
      likes: ['u-1', 'u-7'],
      bookmarks: [],
      createdAt: new Date(now - hr * 52).toISOString(),
      comments: [],
    },

    // Khác (1 bài chia sẻ phương pháp học)
    {
      id: 'p-khac-1',
      authorId: 'demo-001',
      authorName: 'Học sinh Demo',
      subject: 'Khác',
      content:
        'Cả lớp thử kết hợp <b>Focus Timer 25 phút</b> ở tab Tiến độ với bảng Kanban xem sao nhé! Chia nhỏ bài tập lớn thành từng phần sẽ bớt áp lực mùa thi hẳn luôn.',
      likes: ['u-1', 'u-2', 'u-4'],
      bookmarks: [],
      createdAt: new Date(now - hr * 20).toISOString(),
      comments: [
        {
          id: 'c-khac-1',
          authorName: 'Trần Hoàng Nam',
          text: 'Đồng ý, hôm qua mình làm được 3 phiên liền không lướt điện thoại!',
          createdAt: new Date(now - hr * 19).toISOString(),
        },
      ],
    },
  ];
}

export function initSeedData(forceReset = false): void {
  const now = Date.now();
  const day = 86400000;

  const users = Store.get<UserProfile[]>('ts_users', []);
  if (!users.some((u) => u.email === 'demo@11.1.edu')) {
    users.push({
      id: 'demo-001',
      name: 'Học sinh Demo',
      email: 'demo@11.1.edu',
      password: 'demo123',
      avatar: null,
      joinDate: new Date().toISOString(),
      streak: 2,
    });
    Store.set('ts_users', users);
  }

  if (forceReset || !Store.get<StudyTask[] | null>('ts_tasks', null)) {
    Store.set<StudyTask[]>('ts_tasks', [
      {
        id: 't-1',
        title: 'Ôn tập Lượng giác Chương 1',
        subject: 'Toán',
        deadline: new Date(now + day).toISOString().slice(0, 16),
        priority: 'high',
        status: 'doing',
        note: 'Làm hết bài tập SGK trang 24-26.',
        createdAt: new Date(now - 2 * day).toISOString(),
        completedAt: null,
        elapsedSec: 18 * 60 + 25,
        timerStartedAt: now,
      },
      {
        id: 't-2',
        title: 'Soạn bài Tự tình II - Hồ Xuân Hương',
        subject: 'Văn',
        deadline: new Date(now + 2 * day).toISOString().slice(0, 16),
        priority: 'medium',
        status: 'todo',
        note: 'Phân tích nghệ thuật đảo ngữ.',
        createdAt: new Date(now - day).toISOString(),
        completedAt: null,
        elapsedSec: 0,
        timerStartedAt: null,
      },
      {
        id: 't-3',
        title: 'Luyện Reading Unit 3 Tiếng Anh 11',
        subject: 'Anh',
        deadline: new Date(now - day).toISOString().slice(0, 16),
        priority: 'medium',
        status: 'done',
        note: 'Ghi chú 20 từ vựng mới.',
        createdAt: new Date(now - 4 * day).toISOString(),
        completedAt: new Date(now - 2 * day).toISOString(),
        elapsedSec: 42 * 60 + 15,
        timerStartedAt: null,
      },
      {
        id: 't-4',
        title: 'Giải đề 15p Dao động điều hòa',
        subject: 'Lý',
        deadline: new Date(now + 3 * day).toISOString().slice(0, 16),
        priority: 'high',
        status: 'todo',
        note: 'Ôn công thức độc lập thời gian.',
        createdAt: new Date().toISOString(),
        completedAt: null,
        elapsedSec: 0,
        timerStartedAt: null,
      },
    ]);
  } else {
    const existingTasks = Store.get<StudyTask[]>('ts_tasks', []);
    let tasksUpdated = false;
    const migratedTasks = existingTasks.map((t) => {
      if (t.status === 'doing' && t.elapsedSec === undefined && t.timerStartedAt === undefined) {
        tasksUpdated = true;
        return { ...t, elapsedSec: 0, timerStartedAt: now };
      }
      return t;
    });
    if (tasksUpdated) {
      Store.set<StudyTask[]>('ts_tasks', migratedTasks);
    }
  }

  const defaultDocs = buildDefaultDocs();
  const existingDocs = Store.get<StudyDoc[] | null>('ts_docs', null);
  const currentSeedVersion = Store.get<string>('ts_seed_version', '');

  if (forceReset || !existingDocs) {
    Store.set<StudyDoc[]>('ts_docs', defaultDocs);
  } else if (currentSeedVersion !== SEED_VERSION) {
    const existingIds = new Set(existingDocs.map((d) => d.id));
    const missingDocs = defaultDocs.filter((d) => !existingIds.has(d.id));
    if (missingDocs.length > 0) {
      Store.set<StudyDoc[]>('ts_docs', [...existingDocs, ...missingDocs]);
    }
  }

  const defaultPosts = buildDefaultPosts(now);
  const existingPosts = Store.get<CommunityPost[] | null>('ts_posts', null);

  if (forceReset || !existingPosts) {
    Store.set<CommunityPost[]>('ts_posts', defaultPosts);
  } else if (currentSeedVersion !== SEED_VERSION) {
    const existingPostIds = new Set(existingPosts.map((p) => p.id));
    const missingPosts = defaultPosts.filter((p) => !existingPostIds.has(p.id));
    if (missingPosts.length > 0) {
      const merged = [...existingPosts, ...missingPosts].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      Store.set<CommunityPost[]>('ts_posts', merged);
    }
  }

  if (forceReset || currentSeedVersion !== SEED_VERSION) {
    Store.set<string>('ts_seed_version', SEED_VERSION);
  }

  if (forceReset) {
    const todayStr = new Date().toISOString().slice(0, 10);
    Store.set<PomodoroState>('ts_pomodoro', { date: todayStr, count: 0 });
  }
}
