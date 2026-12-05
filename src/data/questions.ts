export type Choice = {
  id: string;
  text: string;
};

export type VisualKind = "wave-distance" | "wave-time" | "spectrum" | "rover";

export type MultipleQuestion = {
  kind: "multiple";
  id: string;
  number: number;
  chapter: string;
  stem: string;
  choices: Choice[];
  answer: string;
  explanation: string;
  visual?: VisualKind;
};

export type Statement = {
  id: string;
  label: string;
  text: string;
  answer: boolean;
  explanation: string;
};

export type TrueFalseQuestion = {
  kind: "truefalse";
  id: string;
  number: number;
  chapter: string;
  stem: string;
  statements: Statement[];
  visual?: VisualKind;
};

export type StudyQuestion = MultipleQuestion | TrueFalseQuestion;

const mc = (
  number: number,
  chapter: string,
  stem: string,
  choices: string[],
  answer: string,
  explanation: string,
  visual?: VisualKind,
): MultipleQuestion => ({
  kind: "multiple",
  id: `mc-${number}`,
  number,
  chapter,
  stem,
  choices: choices.map((text, index) => ({
    id: String.fromCharCode(65 + index),
    text,
  })),
  answer,
  explanation,
  visual,
});

const tf = (
  number: number,
  chapter: string,
  stem: string,
  statements: Array<[string, boolean, string]>,
  visual?: VisualKind,
): TrueFalseQuestion => ({
  kind: "truefalse",
  id: `tf-${number}`,
  number,
  chapter,
  stem,
  statements: statements.map(([text, answer, explanation], index) => ({
    id: String(index),
    label: String.fromCharCode(97 + index),
    text,
    answer,
    explanation,
  })),
  visual,
});

export const multipleQuestions: MultipleQuestion[] = [
  mc(1, "Sóng cơ", "Sóng cơ là", [
    "dao động lan truyền trong một môi trường.",
    "dao động của mọi điểm trong một môi trường.",
    "một dạng chuyển động đặc biệt của môi trường.",
    "sự truyền chuyển động của các phân tử trong môi trường.",
  ], "A", "Sóng cơ là sự lan truyền dao động cơ trong môi trường vật chất, đồng thời truyền năng lượng mà không truyền vật chất theo sóng."),
  mc(2, "Sóng cơ", "Đối với sóng cơ học, tốc độ truyền sóng phụ thuộc vào", [
    "bước sóng và bản chất môi trường truyền sóng.",
    "bản chất môi trường truyền sóng.",
    "tần số sóng và bước sóng.",
    "chu kì, bước sóng và bản chất môi trường truyền sóng.",
  ], "B", "Trong một môi trường xác định, tốc độ truyền sóng do các tính chất của môi trường quyết định."),
  mc(3, "Sóng cơ", "Trong sóng cơ, tốc độ truyền sóng là", [
    "tốc độ lan truyền dao động trong môi trường truyền sóng.",
    "tốc độ cực tiểu của các phần tử môi trường truyền sóng.",
    "tốc độ chuyển động của các phần tử môi trường truyền sóng.",
    "tốc độ cực đại của các phần tử môi trường truyền sóng.",
  ], "A", "Tốc độ truyền sóng mô tả tốc độ lan truyền trạng thái dao động, không phải tốc độ dao động của các phần tử."),
  mc(4, "Sóng cơ", "Khi một sóng cơ truyền từ không khí vào nước thì đại lượng không đổi là", [
    "tần số sóng.",
    "tốc độ truyền sóng.",
    "biên độ của sóng.",
    "bước sóng.",
  ], "A", "Tần số do nguồn sóng quyết định nên không đổi khi sóng truyền sang môi trường khác. Tốc độ và bước sóng có thể thay đổi."),
  mc(5, "Các loại sóng cơ", "Trong sóng cơ, sóng dọc truyền được trong các môi trường", [
    "rắn, lỏng và chân không.",
    "rắn, lỏng, khí.",
    "rắn, khí và chân không.",
    "lỏng, khí và chân không.",
  ], "B", "Sóng cơ cần môi trường vật chất. Sóng dọc có thể truyền trong chất rắn, chất lỏng và chất khí, nhưng không truyền trong chân không."),
  mc(6, "Các loại sóng cơ", "Gọi $v_r$, $v_l$, $v_k$ lần lượt là vận tốc truyền sóng cơ trong các môi trường rắn, lỏng, khí. Kết luận đúng là", [
    "$v_r < v_l < v_k$.",
    "$v_r < v_k < v_l$.",
    "$v_r > v_l > v_k$.",
    "$v_r > v_k > v_l$.",
  ], "C", "Trong kiến thức phổ thông, tốc độ truyền âm thường lớn nhất trong chất rắn, tiếp đến chất lỏng và nhỏ nhất trong chất khí."),
  mc(7, "Các loại sóng cơ", "Bước sóng là khoảng cách giữa hai điểm", [
    "gần nhau nhất mà dao động tại hai điểm đó cùng pha.",
    "trên cùng một phương truyền sóng mà dao động tại hai điểm đó cùng pha.",
    "trên cùng một phương truyền sóng mà dao động tại hai điểm đó ngược pha.",
    "gần nhau nhất trên cùng một phương truyền sóng mà dao động tại hai điểm đó cùng pha.",
  ], "D", "Bước sóng là khoảng cách ngắn nhất giữa hai điểm cùng pha trên phương truyền sóng."),
  mc(8, "Các loại sóng cơ", "Một sóng cơ có tần số $f$, truyền trên dây đàn hồi với tốc độ truyền sóng $v$ và bước sóng $\\lambda$. Hệ thức đúng là", [
    "$v = \\lambda f$.",
    "$v = \\dfrac{f}{\\lambda}$.",
    "$v = \\dfrac{\\lambda}{f}$.",
    "$v = 2\\pi f\\lambda$.",
  ], "A", "Trong thời gian một chu kì $T=1/f$, sóng truyền được một bước sóng $\\lambda$, do đó $v=\\lambda/T=\\lambda f$."),
  mc(9, "Sóng cơ", "Sóng cơ không truyền được trong", [
    "chân không.",
    "không khí.",
    "nước.",
    "kim loại.",
  ], "A", "Sóng cơ là dao động cơ lan truyền trong môi trường vật chất nên không truyền được trong chân không."),
  mc(10, "Sóng cơ", "Một sóng dọc truyền trong một môi trường thì phương dao động của các phần tử môi trường", [
    "là phương ngang.",
    "là phương thẳng đứng.",
    "trùng với phương truyền sóng.",
    "vuông góc với phương truyền sóng.",
  ], "C", "Ở sóng dọc, các phần tử môi trường dao động song song với phương truyền sóng."),
  mc(11, "Thông số sóng", "Một sóng cơ hình sin truyền theo trục $Ox$ với chu kì $T$. Khoảng thời gian để sóng truyền được quãng đường bằng một bước sóng là", [
    "$4T$.",
    "$0{,}5T$.",
    "$T$.",
    "$2T$.",
  ], "C", "Trong một chu kì, sóng truyền được đúng một bước sóng: $\\lambda=vT$."),
  mc(12, "Thông số sóng", "Một sóng cơ hình sin truyền trong môi trường có bước sóng $\\lambda$. Trên cùng một hướng truyền sóng, khoảng cách giữa hai điểm gần nhau nhất dao động ngược pha là", [
    "$2\\lambda$.",
    "$\\dfrac{\\lambda}{4}$.",
    "$\\lambda$.",
    "$\\dfrac{\\lambda}{2}$.",
  ], "D", "Hai điểm gần nhau nhất ngược pha có độ lệch pha $\\pi$, tương ứng khoảng cách $\\lambda/2$."),
  mc(13, "Sóng điện từ", "Tính chất nổi bật của tia hồng ngoại là", [
    "gây ra hiện tượng quang điện ngoài ở kim loại.",
    "có khả năng đâm xuyên rất mạnh.",
    "có tác dụng nhiệt rất mạnh.",
    "không bị nước và thủy tinh hấp thụ.",
  ], "C", "Tia hồng ngoại có tác dụng nhiệt nổi bật và được ứng dụng trong sưởi, sấy, camera nhiệt."),
  mc(14, "Sóng điện từ", "Tầng ôzôn là tấm “áo giáp” bảo vệ sinh vật trên Trái Đất khỏi tác dụng hủy diệt của", [
    "tia hồng ngoại trong ánh sáng Mặt Trời.",
    "tia tử ngoại trong ánh sáng Mặt Trời.",
    "tia đơn sắc màu đỏ trong ánh sáng Mặt Trời.",
    "tia đơn sắc màu tím trong ánh sáng Mặt Trời.",
  ], "B", "Tầng ôzôn hấp thụ phần lớn tia tử ngoại có hại từ Mặt Trời."),
  mc(15, "Sóng điện từ", "Tính chất quan trọng nhất và được ứng dụng rộng rãi nhất của tia X là gì?", [
    "Khả năng đâm xuyên mạnh.",
    "Làm đen kính ảnh.",
    "Kích thích tính phát quang của một số chất.",
    "Hủy diệt tế bào.",
  ], "A", "Khả năng đâm xuyên khác nhau qua các mô giúp tia X tạo ảnh cấu trúc bên trong cơ thể."),
  mc(16, "Sóng điện từ", "Sắp xếp tia hồng ngoại, tia tử ngoại, tia Rơn-ghen và ánh sáng nhìn thấy theo thứ tự giảm dần của tần số", [
    "tia hồng ngoại, ánh sáng nhìn thấy, tia tử ngoại, tia Rơn-ghen.",
    "tia tử ngoại, tia hồng ngoại, tia Rơn-ghen, ánh sáng nhìn thấy.",
    "ánh sáng nhìn thấy, tia hồng ngoại, tia tử ngoại, tia Rơn-ghen.",
    "tia Rơn-ghen, tia tử ngoại, ánh sáng nhìn thấy, tia hồng ngoại.",
  ], "D", "Tần số giảm dần theo thứ tự: tia X (Rơn-ghen), tử ngoại, ánh sáng nhìn thấy, hồng ngoại."),
  mc(17, "Sóng điện từ", "Nhận xét nào dưới đây là đúng về sóng điện từ?", [
    "Là sóng dọc giống như sóng âm.",
    "Là sóng dọc nhưng có thể lan truyền trong chân không.",
    "Là sóng ngang, có thể lan truyền trong môi trường vật chất và trong chân không.",
    "Chỉ lan truyền trong chất khí và bị phản xạ bởi các mặt phẳng kim loại.",
  ], "C", "Sóng điện từ là sóng ngang và có thể lan truyền trong chân không cũng như trong môi trường vật chất phù hợp."),
  mc(18, "Sóng điện từ", "Phát biểu nào sau đây không đúng?", [
    "Sóng điện từ là sóng ngang.",
    "Sóng điện từ mang năng lượng.",
    "Sóng điện từ có thể phản xạ, khúc xạ, giao thoa.",
    "Sóng điện từ không truyền được trong chân không.",
  ], "D", "Sóng điện từ truyền được trong chân không; trong chân không, tốc độ truyền bằng tốc độ ánh sáng."),
  mc(19, "Sóng điện từ", "Sóng điện từ và sóng cơ học không có chung tính chất nào dưới đây?", [
    "Phản xạ.",
    "Truyền được trong chân không.",
    "Mang năng lượng.",
    "Khúc xạ.",
  ], "B", "Sóng điện từ truyền được trong chân không còn sóng cơ cần môi trường vật chất."),
  mc(20, "Sóng điện từ", "Phát biểu nào sau đây là sai khi nói về sóng điện từ?", [
    "Sóng điện từ truyền được trong chân không.",
    "Khi gặp mặt phân cách giữa hai môi trường, sóng có thể bị phản xạ hoặc khúc xạ.",
    "Tại một điểm, dao động của điện trường và từ trường luôn đồng pha với nhau.",
    "Sóng điện từ là sóng ngang nên chỉ truyền được trong chất rắn.",
  ], "D", "Sóng điện từ không chỉ truyền trong chất rắn; chúng truyền được cả trong chân không và nhiều môi trường vật chất."),
  mc(21, "Sóng vô tuyến", "Chọn câu đúng khi nói về sóng vô tuyến", [
    "Sóng ngắn có năng lượng nhỏ hơn sóng trung.",
    "Bước sóng càng dài thì năng lượng sóng càng lớn.",
    "Ban đêm sóng trung truyền xa hơn ban ngày.",
    "Sóng dài bị nước hấp thụ rất mạnh.",
  ], "C", "Ban đêm, tầng điện li hấp thụ sóng trung ít hơn ban ngày nên sóng trung có thể truyền đi xa hơn."),
  mc(22, "Sóng vô tuyến", "Chọn phát biểu sai khi nói về sóng vô tuyến", [
    "Ban ngày, sóng trung bị tầng điện li hấp thụ mạnh nên truyền không xa; ban đêm có thể truyền xa hơn.",
    "Sóng dài bị nước hấp thụ mạnh.",
    "Sóng cực ngắn ít bị tầng điện li hấp thụ hoặc phản xạ, có thể truyền xa theo đường thẳng.",
    "Sóng càng ngắn thì năng lượng photon càng lớn.",
  ], "B", "Sóng dài ít bị nước hấp thụ hơn và có thể truyền đi xa; vì vậy phát biểu B là sai."),
  mc(23, "Sóng vô tuyến", "Từ Trái Đất, các nhà khoa học điều khiển xe tự hành trên Sao Hỏa bằng thiết bị thu phát sóng vô tuyến. Sóng dùng trong liên lạc này thuộc dải nào?", [
    "sóng dài.",
    "sóng cực ngắn.",
    "sóng trung.",
    "sóng ngắn.",
  ], "B", "Liên lạc không gian thường dùng sóng cực ngắn (vi ba), truyền gần như theo đường thẳng và xuyên qua tầng điện li.", "rover"),
  mc(24, "Sóng vô tuyến", "Theo thứ tự tăng dần về tần số của các sóng vô tuyến, cách sắp xếp nào sau đây đúng?", [
    "sóng cực ngắn, sóng ngắn, sóng trung, sóng dài.",
    "sóng dài, sóng ngắn, sóng trung, sóng cực ngắn.",
    "sóng cực ngắn, sóng ngắn, sóng dài, sóng trung.",
    "sóng dài, sóng trung, sóng ngắn, sóng cực ngắn.",
  ], "D", "Tần số tăng đồng nghĩa bước sóng giảm: sóng dài, sóng trung, sóng ngắn, sóng cực ngắn."),
  mc(25, "Bài tập sóng", "Nguồn dao động trên mặt chất lỏng có tần số $120\\,\\text{Hz}$. Năm gợn lồi liên tiếp trên một phương truyền sóng, từ gợn thứ nhất đến gợn thứ năm, cách nhau $0{,}5\\,\\text{m}$. Tốc độ truyền sóng là", [
    "$30\\,\\text{m/s}$.",
    "$15\\,\\text{m/s}$.",
    "$12\\,\\text{m/s}$.",
    "$25\\,\\text{m/s}$.",
  ], "B", "$5$ gợn liên tiếp tạo ra $4$ khoảng bước sóng, nên $\\lambda=0{,}5/4=0{,}125\\,\\text{m}$. Khi đó $v=f\\lambda=120\\times0{,}125=15\\,\\text{m/s}$."),
  mc(26, "Bài tập sóng", "Một người ở bờ biển thấy 10 ngọn sóng đi qua một điểm trong 36 giây. Khoảng cách giữa hai ngọn sóng liên tiếp là $10\\,\\text{m}$. Tần số và tốc độ truyền sóng biển lần lượt là", [
    "$0{,}25\\,\\text{Hz};\\ 2{,}5\\,\\text{m/s}$.",
    "$4\\,\\text{Hz};\\ 25\\,\\text{m/s}$.",
    "$25\\,\\text{Hz};\\ 2{,}5\\,\\text{m/s}$.",
    "$4\\,\\text{Hz};\\ 25\\,\\text{cm/s}$.",
  ], "A", "Mười ngọn sóng tạo $9$ chu kì trong $36$ s, nên $f=9/36=0{,}25\\,\\text{Hz}$. Bước sóng là $10$ m, do đó $v=f\\lambda=2{,}5\\,\\text{m/s}$."),
  mc(27, "Đồ thị sóng", "Hình 8.1 biểu diễn li độ theo quãng đường của một sóng hình sin tại một thời điểm. Biên độ và bước sóng của sóng lần lượt là", [
    "$5\\,\\text{cm};\\ 50\\,\\text{cm}$.",
    "$6\\,\\text{cm};\\ 50\\,\\text{cm}$.",
    "$5\\,\\text{cm};\\ 30\\,\\text{cm}$.",
    "$6\\,\\text{cm};\\ 30\\,\\text{cm}$.",
  ], "A", "Đỉnh sóng ở $+5$ cm và đáy ở $-5$ cm nên biên độ là $5$ cm. Hai đỉnh liên tiếp tại $0$ cm và $50$ cm nên $\\lambda=50$ cm.", "wave-distance"),
  mc(28, "Đồ thị sóng", "Hình 8.2 là đồ thị li độ - thời gian của một sóng hình sin. Biết tốc độ truyền sóng là $50\\,\\text{cm/s}$. Biên độ và bước sóng của sóng lần lượt là", [
    "$5\\,\\text{cm};\\ 50\\,\\text{cm}$.",
    "$10\\,\\text{cm};\\ 0{,}5\\,\\text{m}$.",
    "$5\\,\\text{cm};\\ 0{,}25\\,\\text{m}$.",
    "$10\\,\\text{cm};\\ 1\\,\\text{m}$.",
  ], "A", "Từ đồ thị, biên độ $A=5$ cm và chu kì $T=1$ s. Vậy $\\lambda=vT=50\\times1=50$ cm.", "wave-time"),
  mc(29, "Sóng điện từ", "Một máy phát sóng điện từ trong chân không phát ra sóng cực ngắn có bước sóng bằng $6\\,\\text{m}$. Tần số của sóng bằng", [
    "$50\\,\\text{MHz}$.",
    "$60\\,\\text{MHz}$.",
    "$20\\,\\text{MHz}$.",
    "$17\\,\\text{MHz}$.",
  ], "A", "Dùng $f=c/\\lambda$: $f=3\\times10^8/6=5\\times10^7\\,\\text{Hz}=50\\,\\text{MHz}$."),
  mc(30, "Sóng điện từ", "Trong chân không, ánh sáng nhìn thấy có bước sóng từ $0{,}38\\,\\mu\\text{m}$ đến $0{,}76\\,\\mu\\text{m}$. Cho $c=3\\times10^8\\,\\text{m/s}$. Tần số của ánh sáng nhìn thấy có giá trị", [
    "từ $3{,}95\\times10^{14}\\,\\text{Hz}$ đến $7{,}89\\times10^{14}\\,\\text{Hz}$.",
    "từ $3{,}95\\times10^{14}\\,\\text{Hz}$ đến $8{,}50\\times10^{14}\\,\\text{Hz}$.",
    "từ $4{,}20\\times10^{14}\\,\\text{Hz}$ đến $7{,}89\\times10^{14}\\,\\text{Hz}$.",
    "từ $4{,}20\\times10^{14}\\,\\text{Hz}$ đến $6{,}50\\times10^{14}\\,\\text{Hz}$.",
  ], "A", "Dùng $f=c/\\lambda$. Với bước sóng lớn nhất $0{,}76\\,\\mu$m, $f_{min}=3{,}95\\times10^{14}$ Hz; với $0{,}38\\,\\mu$m, $f_{max}=7{,}89\\times10^{14}$ Hz."),
  mc(31, "Sóng điện từ", "Máy phát sóng phát ra sóng cực ngắn có bước sóng $\\lambda=\\dfrac{10}{3}\\,\\text{m}$. Tốc độ ánh sáng trong chân không là $3\\times10^8\\,\\text{m/s}$. Tần số của sóng là", [
    "$90\\,\\text{MHz}$.",
    "$60\\,\\text{MHz}$.",
    "$100\\,\\text{MHz}$.",
    "$80\\,\\text{MHz}$.",
  ], "A", "Dùng $f=c/\\lambda=(3\\times10^8)/(10/3)=9\\times10^7\\,\\text{Hz}=90\\,\\text{MHz}$."),
  mc(32, "Sóng điện từ", "Một sóng điện từ có tần số $100\\,\\text{MHz}$ truyền với tốc độ $3\\times10^8\\,\\text{m/s}$. Bước sóng là", [
    "$300\\,\\text{m}$.",
    "$0{,}3\\,\\text{m}$.",
    "$30\\,\\text{m}$.",
    "$3\\,\\text{m}$.",
  ], "D", "Đổi $100\\,\\text{MHz}=10^8\\,\\text{Hz}$ rồi tính $\\lambda=v/f=3\\times10^8/10^8=3\\,\\text{m}$."),
];

export const trueFalseQuestions: TrueFalseQuestion[] = [
  tf(1, "Sóng cơ", "Khi nói về sóng cơ, hãy xác định mỗi phát biểu sau là đúng hay sai.", [
    ["Quá trình truyền sóng cơ là quá trình truyền năng lượng.", true, "Sóng cơ truyền dao động và năng lượng qua môi trường, không truyền vật chất theo sóng."],
    ["Sóng cơ là quá trình lan truyền các phân tử vật chất trong một môi trường.", false, "Các phần tử môi trường chỉ dao động quanh vị trí cân bằng; không lan truyền theo sóng."],
    ["Sóng cơ không truyền được trong chân không.", true, "Sóng cơ cần môi trường vật chất để lan truyền."],
    ["Sóng cơ là những biến dạng cơ lan truyền trong môi trường đàn hồi.", true, "Đây là mô tả bản chất của sóng cơ."],
  ]),
  tf(2, "Thông số sóng", "Khi nói về bước sóng, hãy xác định mỗi phát biểu sau là đúng hay sai.", [
    ["Bước sóng là quãng đường sóng truyền được trong một chu kì.", true, "Trong thời gian một chu kì $T$, sóng truyền được $\\lambda=vT$."],
    ["Bước sóng là khoảng cách ngắn nhất giữa hai điểm trên một phương truyền sóng dao động cùng pha với nhau.", true, "Đây là định nghĩa không gian của bước sóng."],
    ["Hai phần tử cách nhau nửa bước sóng trên phương truyền sóng dao động vuông pha nhau.", false, "Độ lệch pha là $\\pi$, vì vậy hai phần tử dao động ngược pha, không phải vuông pha."],
    ["Bước sóng phụ thuộc vào môi trường truyền sóng.", true, "Vì $\\lambda=v/f$, khi môi trường đổi thì tốc độ truyền sóng và bước sóng có thể đổi."],
  ]),
  tf(3, "Các loại sóng cơ", "Khi nói về sóng dọc và sóng ngang, hãy xác định mỗi phát biểu sau là đúng hay sai.", [
    ["Sóng dọc là sóng truyền theo phương thẳng đứng.", false, "Sóng dọc được gọi tên theo phương dao động của phần tử so với phương truyền, không phải theo phương thẳng đứng."],
    ["Sóng ngang là sóng truyền theo phương nằm ngang.", false, "Sóng ngang không nhất thiết truyền theo phương nằm ngang; các phần tử dao động vuông góc với phương truyền."],
    ["Trong sóng dọc, các phần tử môi trường dao động theo phương trùng với phương truyền sóng.", true, "Đây là đặc trưng của sóng dọc."],
    ["Trong sóng ngang, các phần tử môi trường dao động vuông góc với phương truyền sóng.", true, "Đây là đặc trưng của sóng ngang."],
  ]),
  tf(4, "Sóng cơ", "Phát biểu nào sau đây đúng, phát biểu nào sai khi nói về sóng cơ?", [
    ["Quá trình truyền sóng là quá trình truyền năng lượng.", true, "Năng lượng được truyền đi cùng sự lan truyền của dao động."],
    ["Sóng cơ truyền được trong chân không với tốc độ $3\\times10^8\\,\\text{m/s}$.", false, "Sóng cơ không truyền trong chân không; $3\\times10^8$ m/s là tốc độ ánh sáng trong chân không."],
    ["Sóng lan truyền trên mặt nước là sóng dọc.", false, "Sóng mặt nước không phải sóng dọc thuần túy; các phần tử nước có chuyển động phức hợp."],
    ["Sóng âm nghe được có tần số trong khoảng từ $20\\,\\text{Hz}$ đến $20\\,\\text{kHz}$.", true, "Đây là khoảng tần số âm nghe được gần đúng đối với tai người."],
  ]),
  tf(5, "Sóng điện từ", "Cho các phát biểu sau về sóng điện từ, hãy xác định đúng hay sai.", [
    ["Sóng điện từ là điện từ trường lan truyền trong không gian.", true, "Sóng điện từ là điện từ trường biến thiên lan truyền trong không gian."],
    ["Sóng điện từ là sóng dọc; phương truyền sóng vuông góc với phương dao động của điện trường và từ trường.", false, "Điện trường và từ trường đều vuông góc với phương truyền; sóng điện từ là sóng ngang."],
    ["Bản chất của ánh sáng là sóng cơ.", false, "Ánh sáng là sóng điện từ, không phải sóng cơ."],
    ["Tốc độ lan truyền của sóng điện từ trong chân không là $3\\times10^8\\,\\text{m/s}$.", true, "Trong chân không, sóng điện từ truyền với tốc độ ánh sáng $c\\approx3\\times10^8$ m/s."],
  ]),
  tf(6, "Sóng điện từ", "Cho các phát biểu sau về sóng điện từ, hãy xác định đúng hay sai.", [
    ["Sóng điện từ là sóng ngang, phương truyền sóng trùng với phương dao động của điện trường và từ trường.", false, "Phương truyền sóng vuông góc với phương dao động của cả điện trường lẫn từ trường."],
    ["Tốc độ lan truyền của sóng điện từ trong chân không bằng tốc độ ánh sáng trong chân không.", true, "Cả hai đều bằng $c\\approx3\\times10^8$ m/s."],
    ["Ánh sáng nhìn thấy có quang phổ là một dải màu biến thiên liên tục từ tím đến đỏ.", true, "Dải quang phổ nhìn thấy trải liên tục từ vùng tím đến vùng đỏ."],
    ["Sóng điện từ chỉ lan truyền trong môi trường rắn, lỏng và khí.", false, "Sóng điện từ còn truyền được trong chân không."],
  ]),
  tf(7, "Sóng điện từ", "Thang sóng điện từ được sắp xếp theo bước sóng tăng dần như hình. Hãy xác định đúng hay sai.", [
    ["A là tia hồng ngoại còn B là tia tử ngoại.", false, "Theo thứ tự tăng dần bước sóng: tia tử ngoại đứng trước ánh sáng nhìn thấy (A), hồng ngoại đứng sau (B)."],
    ["Tia X có bước sóng ngắn, khả năng đâm xuyên mạnh nên được ứng dụng trong chụp X-quang.", true, "Khả năng đâm xuyên và mức hấp thụ khác nhau giữa các mô giúp tạo ảnh X-quang."],
    ["Sóng điện từ truyền được trong chân không và là sóng dọc.", false, "Sóng điện từ truyền được trong chân không nhưng là sóng ngang."],
    ["Tần số của bức xạ A nhỏ hơn tần số của bức xạ B.", false, "A là tử ngoại, B là hồng ngoại; tử ngoại có tần số lớn hơn hồng ngoại."],
  ], "spectrum"),
  tf(8, "Sóng vô tuyến", "Ở Việt Nam, sóng 2G sử dụng các dải tần từ $900$ MHz đến $1800$ MHz. Hãy xác định đúng hay sai.", [
    ["Bước sóng lớn nhất của sóng điện từ điện thoại bắt được là $0{,}30\\,\\text{m}$.", false, "Ở 900 MHz, $\\lambda=c/f\\approx0{,}33$ m, không phải 0,30 m."],
    ["Bước sóng nhỏ nhất của sóng điện từ điện thoại bắt được là $0{,}12\\,\\text{m}$.", false, "Ở 1800 MHz, $\\lambda=c/f\\approx0{,}167$ m, không phải 0,12 m."],
    ["Sóng điện từ 2G điện thoại bắt được không thể nhìn thấy bằng mắt thường.", true, "Sóng 2G là sóng vô tuyến, nằm ngoài vùng ánh sáng nhìn thấy."],
    ["Sóng điện từ điện thoại di động thu phát là sóng vô tuyến.", true, "Tín hiệu di động sử dụng sóng vô tuyến thuộc vùng vi ba."],
  ]),
];

export const allQuestions: StudyQuestion[] = [...multipleQuestions, ...trueFalseQuestions];