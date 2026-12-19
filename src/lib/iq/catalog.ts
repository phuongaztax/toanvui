import type { Age, Attempt, Level, Topic } from "../learning";

// Independent extension: IDs and positions in the core curriculum must not move,
// since already-saved reviews refer to the original skill and question positions.
export const iqSource = "https://static1.hoc247.vn/doc/Ebook_IQ1.pdf";
export const iqLength = 5;
export const chapters = [
  {
    title: "Số, chữ số và phép toán", pages: [6, 19], art: "numbers", topic: "numbers",
    description: "Đọc số, chọn thẻ và giải câu đố que diêm ảo trên màn hình.",
    lessons: [
      ["reading", "Nghe và viết số", "de", "Đọc hàng chục trước, rồi đọc hàng đơn vị. Chú ý cách đọc chữ số 1 và 5.", "Hai mươi mốt viết là 21, hai mươi lăm viết là 25."],
      ["bounds", "Lớn nhất hay bé nhất?", "trung-binh", "Giữ nguyên chữ số đề bài cho. Thay chữ số còn lại từ lớn đến bé hoặc ngược lại.", "Số bé nhất có hai chữ số và tận cùng là 6 là 16."],
      ["digit-cards", "Lập số bằng thẻ", "trung-binh", "Chọn thẻ hàng chục trước. Không đặt số 0 ở đầu số có hai chữ số.", "Từ 0, 3 và 7, số bé nhất có hai chữ số khác nhau là 30."],
      ["operators", "Tìm dấu phép tính", "de", "So sánh số ban đầu với kết quả. Thêm vào thì dùng dấu cộng, bớt đi thì dùng dấu trừ.", "Có 4, thêm 3 được 7. Ta điền dấu cộng: 4 + 3 = 7."],
      ["sticks", "Chuyển một que tính", "kho", "Tìm que thừa trên chữ số. Chạm que đó, rồi chạm vạch trống cần đặt que. Số que phải giữ nguyên.", "Từ số 0, chuyển que dưới bên trái vào giữa để được số 9."],
    ],
  },
  {
    title: "Hình học và biểu đồ", pages: [20, 35], art: "shapes", topic: "logic",
    description: "Đọc dữ liệu qua tranh, cột, bảng và hai vòng tròn Venn.",
    lessons: [
      ["pictures", "Đọc biểu đồ tranh", "de", "Mỗi hình đại diện cho một vật. Đọc từng hàng trước khi so sánh.", "Một hàng 4 quả và một hàng 2 quả hơn kém nhau 2 quả."],
      ["bars", "Đọc biểu đồ cột", "de", "Từ đỉnh cột, dóng ngang tới số ở mép trái. Đừng quên nhìn hình dưới chân cột.", "Cột đến vạch 5 nghĩa là nhóm đó có 5 vật."],
      ["venn", "Hai vòng tròn Venn", "trung-binh", "Mỗi vòng có một điều kiện. Vùng chồng lên nhau dành cho hình thỏa cả hai điều kiện.", "Vòng trái là màu đỏ, vòng phải là hình tròn: hình tròn đỏ nằm ở phần chung."],
      ["venn-count", "Đếm trong vùng chung", "kho", "Khi đếm cả một vòng, đừng bỏ sót phần giao. Khi gộp hai vòng, mỗi vật chỉ tính một lần.", "Hai số ở bên trái, một ở phần chung, ba ở bên phải: có 2 + 1 + 3 = 6 số."],
      ["table", "Hoàn thành bảng", "trung-binh", "Đọc hai ô cùng cột để biết chúng liên hệ thế nào. Tìm lượng tăng thêm ở mỗi bước.", "Đọc 3 trang mỗi ngày: sau 1, 2, 3 ngày đã đọc 3, 6, 9 trang."],
    ],
  },
  {
    title: "So sánh, đo lường và đồng hồ", pages: [36, 57], art: "compare", topic: "compare",
    description: "Thử cân đồ vật, đo bằng thước, xem giờ và đếm khoảng cách.",
    lessons: [
      ["balance", "Cán cân bí mật", "trung-binh", "Cân ngang nghĩa là hai bên nặng bằng nhau. Thay một vật bằng nhóm vật có cùng cân nặng.", "Một quả táo nặng bằng 2 quả dâu. Hai quả táo nặng bằng 4 quả dâu."],
      ["ruler", "Đo từ vạch khác 0", "de", "Đọc hai vạch ở hai đầu vật. Lấy số ở vạch cuối trừ số ở vạch đầu.", "Từ vạch 3 đến vạch 9 dài 9 − 3 = 6 cm."],
      ["digital", "Đồng hồ điện tử", "de", "Bên trái dấu hai chấm là giờ, bên phải là phút. Từ 13 giờ đến 23 giờ, trừ 12 để đổi sang cách nói buổi chiều hoặc tối.", "14:30 là 2 giờ 30 phút chiều, còn 02:30 là 2 giờ 30 phút sáng."],
      ["orchard", "Khoảng cách giữa các cây", "kho", "Trên một hàng thẳng, số khoảng bằng số cây trừ một. Nếu các khoảng bằng nhau, lấy tổng độ dài chia cho số khoảng để tìm độ dài mỗi khoảng.", "5 cây cách đều tạo 4 khoảng. Nếu hàng dài 8 m, mỗi khoảng dài 2 m."],
      ["stairs", "Bậc thang lên lầu", "trung-binh", "Tính số lần đi từ tầng này sang tầng kế bên rồi cộng số bậc của từng đoạn.", "Từ tầng 1 lên tầng 3 đi qua 2 đoạn. Mỗi đoạn 6 bậc thì đi 12 bậc."],
    ],
  },
  {
    title: "Quy luật và logic", pages: [58, 71], art: "logic", topic: "logic",
    description: "Tìm phần biến đổi, suy luận thứ tự và nhận ra điều không đổi.",
    lessons: [
      ["dots", "Những ô màu thay đổi", "de", "Đếm số ô được tô trong mỗi khung. Xem mỗi lần thêm hay bớt bao nhiêu ô.", "9 ô, 7 ô, 5 ô: mỗi lần bớt 2 ô."],
      ["sizing", "Lớn, vừa, nhỏ", "de", "Tách dãy thành các nhóm có cùng thứ tự kích thước. So vị trí bị che với nhóm bên cạnh.", "Lớn, nhỏ, lớn, nhỏ: tiếp theo là lớn."],
      ["growth", "Khoảng trống giữa các sao", "trung-binh", "Chỉ đếm các chấm tròn giữa hai ngôi sao liên tiếp. Các nhóm chấm thay đổi thế nào?", "Nếu các nhóm lần lượt có 1, 2, 3 chấm thì nhóm sau cần 4 chấm."],
      ["queue", "Xếp hàng từ hai phía", "kho", "Một bạn được tính từ cả hai đầu chỉ đứng ở một vị trí. Khi cộng hai thứ hạng, nhớ trừ một.", "Đứng thứ 3 từ trái và thứ 5 từ phải: hàng có 3 + 5 − 1 = 7 bạn."],
      ["age-gap", "Bí mật của tuổi", "trung-binh", "Mỗi năm, cả hai cùng tăng một tuổi. Hiệu số tuổi không đổi dù thời gian trôi qua.", "Chị 9 tuổi, em 5 tuổi. Hai năm sau chị 11 tuổi, em 7 tuổi, vẫn hơn 4 tuổi."],
    ],
  },
  {
    title: "Cộng, trừ trong phạm vi 10", pages: [72, 83], art: "apple", topic: "numbers",
    description: "Viết phép tính theo tranh, tách số và tự tính tiền khi mua hàng.",
    lessons: [
      ["stories", "Phép tính khớp với tranh", "de", "Phân biệt nhóm được thêm vào với phần bị gạch đi. Chọn phép tính kể đúng câu chuyện.", "Có 5 quả, gạch 2 quả. Phép tính là 5 − 2 = 3."],
      ["splits", "Có mấy cách tách?", "kho", "Tách thành hai phần đều có vật. Hai cách chỉ đổi vị trí cho nhau được tính là một.", "5 tách được thành 1 và 4 hoặc 2 và 3. Vậy có 2 cách."],
      ["chain", "Ba số liên tiếp", "de", "Khi chỉ có cộng và trừ, bắt đầu từ bên trái. Dùng kết quả đầu để tính tiếp.", "8 − 3 − 2: tính 8 − 3 = 5, rồi 5 − 2 = 3."],
      ["shopping", "Đi chợ cùng Mèo Hồng", "trung-binh", "Cộng giá những món cần mua rồi trừ khỏi số tiền có lúc đầu. Các giá đều tính theo nghìn đồng.", "Có 10 nghìn, mua hai món giá 3 và 4 nghìn thì còn 3 nghìn đồng."],
      ["inequality", "Số nào thỏa điều kiện?", "kho", "Thay từng đáp án vào chỗ trống. Tính xong rồi kiểm tra dấu lớn hơn hoặc bé hơn.", "Trong 2, 4, 6, chỉ 2 thỏa điều kiện: ô trống + 3 < 6."],
    ],
  },
  {
    title: "Hình học và không gian", pages: [84, 94], art: "gift", topic: "shapes",
    description: "Phân biệt trước – sau, cắt hình, đếm hình ghép và khối xếp tầng.",
    lessons: [
      ["facing", "Phía trước và phía sau", "de", "Nhìn hướng bạn nhỏ đang đi. Phía trước là hướng mũi tên, phía sau là hướng ngược lại.", "Chú cá bơi sang phải thì bên trái chú là phía sau."],
      ["cut", "Cắt và ghép giấy", "trung-binh", "Lần theo đường cắt để thấy từng mảnh. Khi ghép, các đường cùng màu phải nối tiếp nhau.", "Cắt hình vuông theo một đường chéo được hai tam giác."],
      ["fan", "Tam giác ẩn trong hình", "kho", "Đếm tam giác nhỏ trước. Tiếp theo ghép hai, ba hoặc nhiều phần liền nhau để tìm tam giác lớn.", "Một tam giác chia đôi có 2 tam giác nhỏ và 1 tam giác lớn, tổng là 3."],
      ["grid-count", "Đếm cả hình lớn", "kho", "Đừng chỉ đếm từng ô. Ghép các ô thành hình lớn hơn. Khi đếm hình chữ nhật, tính cả hình vuông.", "Lưới 2 hàng, 2 cột có 4 hình vuông nhỏ và 1 hình vuông lớn."],
      ["cubes", "Khối gỗ xếp tầng", "de", "Chỉ có một lớp khối gỗ theo chiều sâu. Đếm số khối từng cột rồi cộng lại.", "Ba cột cao 2, 1 và 3 khối thì có tất cả 6 khối."],
    ],
  },
  {
    title: "Cộng, trừ trong phạm vi 20", pages: [95, 106], art: "clock", topic: "numbers",
    description: "Tính ngược thời gian, tìm số ở chân tháp và nối các phép tính bằng nhau.",
    lessons: [
      ["family", "Ba số một gia đình", "de", "Từ một tổng và hai phần, ta có thể lập hai phép trừ. Tổng luôn đứng trước dấu trừ.", "Nếu 8 + 5 = 13 thì 13 − 5 = 8 và 13 − 8 = 5."],
      ["start-hour", "Mấy giờ bắt đầu?", "trung-binh", "Biết giờ kết thúc và thời gian thực hiện, ta đếm lùi để tìm giờ bắt đầu.", "Đọc sách 1 giờ và kết thúc lúc 9 giờ sáng thì bắt đầu lúc 8 giờ sáng."],
      ["double-gap", "Hai toa số bị mất", "trung-binh", "Đếm bước nhảy giữa các số cạnh nhau. Kiểm tra lại bằng cả số đứng sau hai ô trống.", "2, 5, 8, 11, 14: mỗi lần thêm 3."],
      ["pyramid-base", "Tìm số ở chân tháp", "kho", "Mỗi ô bằng tổng hai ô ngay dưới. Tìm một ô dưới bằng cách lấy ô trên trừ đi ô đã biết bên cạnh.", "Nếu ô trên là 9, một ô dưới là 4 thì ô còn lại là 5."],
      ["equal-value", "Bằng nhau dù khác phép tính", "de", "Tính phép tính mẫu trước. Sau đó tìm phép tính khác có cùng kết quả.", "7 + 5 và 16 − 4 đều bằng 12."],
    ],
  },
  {
    title: "Cộng, trừ trong phạm vi 100", pages: [107, 115], art: "car", topic: "numbers",
    description: "Nhìn bó chục, đặt tính, đọc lịch trong tuần và tính độ dài theo xăng-ti-mét.",
    lessons: [
      ["round-tens", "Tính nhẩm số tròn chục", "de", "Đổi các số tròn chục thành số chục rồi cộng hoặc trừ. Cuối cùng đổi lại thành đơn vị.", "40 + 20 là 4 chục thêm 2 chục, bằng 60."],
      ["bundles", "Bó chục và que rời", "de", "Mỗi bó gồm 10 que. Đếm số bó để tìm hàng chục và số que rời để tìm hàng đơn vị.", "4 bó và 6 que rời là 40 + 6 = 46 que."],
      ["column", "Chữ số bị che khi đặt tính", "trung-binh", "Hàng đơn vị thẳng hàng đơn vị, hàng chục thẳng hàng chục. Các phép tính này không cần nhớ hoặc mượn.", "Trong 32 + 15 = 47, cột đơn vị cho 2 + 5 = 7."],
      ["week", "Lịch và các ngày trong tuần", "trung-binh", "Một tuần có 7 ngày. Cùng thứ ở tuần kế tiếp là thêm 7 ngày, còn tuần trước thì bớt 7 ngày.", "Nếu thứ tư là ngày 9, thứ tư tuần trước là ngày 2 và tuần sau là ngày 16 cùng tháng."],
      ["centimetres", "Độ dài còn lại", "kho", "Các đoạn cùng tính bằng xăng-ti-mét. Nối thêm thì cộng, cắt bớt thì trừ.", "Dây dài 32 cm, nối thêm 24 cm rồi cắt bớt 10 cm thì còn 46 cm."],
    ],
  },
] as const satisfies readonly {
  title: string; pages: readonly [number, number]; art: string; topic: Topic; description: string;
  lessons: readonly (readonly [string, string, Level, string, string])[];
}[];

export type IQSkill = (typeof chapters)[number]["lessons"][number][0];
export type IQActivity = {
  kind: "iq"; id: `iq1-${IQSkill}`; skill: IQSkill; chapter: number; part: number; title: string; level: Level;
  rule: string; example: string; art: string; topic: Topic;
};
export const iqActivities: IQActivity[] = chapters.flatMap((chapter, i) => chapter.lessons.map(([skill, title, level, rule, example], j): IQActivity => ({
  kind: "iq", id: `iq1-${skill}`, skill, title, level, art: chapter.art, topic: chapter.topic, chapter: i + 1, part: j + 1, rule, example,
})));
const byId = new Map<string, IQActivity>(iqActivities.map((a) => [a.id, a]));
export const findIQ = (id: string) => byId.get(id);
export function chapterNumber(input: string | null) {
  const index = chapters.findIndex((_, i) => String(i + 1) === input);
  return index === -1 ? undefined : index + 1;
}
export function iqProgress(history: Attempt[], age: Age) {
  const done = new Set<string>();
  const review = new Map<string, Attempt>();
  for (const a of history) {
    if (a.age !== age || !findIQ(a.activity)) continue;
    done.add(a.activity);
    if (a.missed?.length && !review.has(a.activity)) review.set(a.activity, a);
  }
  return { done, review };
}
