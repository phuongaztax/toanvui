import { mix, pic, shape, type Exercise, type Piece } from "./exercise";
import type { Age, Topic } from "./learning";

export type Probe = {
  ask: string;
  options: Piece[];
  answer: number;
  reconsider: string;
};
export type Conversation = {
  title: string;
  scene: Piece[];
  notice: string;
  probes: [Probe, Probe];
  reflect: string;
  example: string;
};

function ask(prompt: string, answer: Piece, rest: Piece[], reconsider: string): Probe {
  const options = mix([answer, ...rest], prompt.length + reconsider.length * 7);
  return { ask: prompt, options, answer: options.indexOf(answer), reconsider };
}

// Spoken, open-ended observations and reflections are never marked as right/wrong.
// The checkable predictions in the middle use a follow-up question on a mismatch.
const conversations: Record<Topic, Conversation>[] = [
  {
    numbers: {
      title: "Những quả táo của Mèo Hồng",
      scene: [pic("apple"), pic("apple"), pic("apple")],
      notice: "Bé thấy gì trên bàn? Bé có thể chỉ vào từng quả và đếm không?",
      probes: [
        ask("Mèo Hồng có mấy quả táo?", 3, [1, 2], "Bé đã đếm quả ở giữa chưa? Mỗi quả mình chỉ đếm mấy lần nhỉ?"),
        ask("Nếu Mèo Hồng tặng bạn một quả, trên bàn còn mấy quả?", 2, [1, 3], "Bé che một quả bằng bàn tay nhé. Còn nhìn thấy mấy quả?")
      ],
      reflect: "Vì sao số táo ít đi? Nếu Mèo Hồng được tặng lại một quả thì sao?",
      example: "Mèo Hồng có ba quả, tặng một quả thì còn hai. Nhận lại một quả thì lại có ba."
    },
    shapes: {
      title: "Hình nào lăn được?", scene: [shape("circle", 0), shape("square", 2)],
      notice: "Bé thử lần ngón tay quanh hai hình. Chỗ nào làm tay bé đổi hướng đột ngột?",
      probes: [
        ask("Hình nào không có góc?", shape("circle", 0), [shape("square", 2)], "Khi lần theo viền, bé gặp góc ở hình màu nào?"),
        ask("Nếu làm một chiếc bánh xe, bé chọn hình nào để xe lăn êm?", shape("circle", 1), [shape("square", 0)], "Nếu bánh xe có góc, xe sẽ nhảy lên hay lăn êm khi chạm góc?")
      ],
      reflect: "Còn đồ vật nào ở nhà có viền tròn? Đổi màu thì hình có lăn khác đi không?",
      example: "Bánh xe có viền tròn, không có góc. Đổi màu không làm thay đổi đường viền."
    },
    compare: {
      title: "Cá và chim kết bạn", scene: [pic("fish", 3), "|", pic("bird", 2)],
      notice: "Mỗi chú cá muốn có một bạn chim. Bé thử ghép từng đôi xem sao?",
      probes: [
        ask("Bạn nào chưa có đôi?", pic("fish"), [pic("bird")], "Nếu hai chú chim đã có bạn, còn bạn nào đứng một mình?"),
        ask("Cần thêm mấy chú chim để mỗi chú cá đều có một bạn?", 1, [2, 3], "Còn mấy chú cá chưa có bạn? Mỗi chú cần thêm mấy bạn?")
      ],
      reflect: "Nếu không thêm chim thì có cách nào để số cá và chim bằng nhau không?",
      example: "Một chú cá có thể bơi đi chơi. Hai chú cá còn lại ghép vừa đủ với hai chú chim."
    },
    logic: {
      title: "Đoàn tàu trái cây", scene: [pic("apple"), pic("banana"), pic("apple"), pic("banana"), "?"],
      notice: "Bé đọc tên các quả từ trái sang phải. Bé nghe thấy cặp nào lặp đi lặp lại?",
      probes: [
        ask("Quả nào lên toa tàu có dấu hỏi?", pic("apple"), [pic("banana")], "Ngay sau quả chuối đầu tiên, bé thấy quả gì?"),
        ask("Nếu nối thêm một toa sau toa vừa điền, toa mới chở quả nào?", pic("banana"), [pic("apple")], "Mình vừa xếp một quả táo. Trong cặp ban đầu, sau táo là quả gì?")
      ],
      reflect: "Bé có thể dùng hai động tác để tạo một quy luật giống đoàn tàu không?",
      example: "Thử vỗ tay rồi chạm vai, vỗ tay rồi chạm vai. Hai động tác thay phiên nhau giống táo và chuối."
    },
  },
  {
    numbers: {
      title: "Làm đầy hộp mười ô", scene: [pic("apple", 7)],
      notice: "Một hàng đầy có năm quả táo. Không đếm lại từ đầu, bé biết tổng số táo bằng cách nào?",
      probes: [
        ask("Cần thêm mấy quả để có đủ mười quả?", 3, [2, 4], "Hàng dưới đang có hai quả. Còn thiếu mấy quả để hàng này cũng có năm?"),
        ask("Nếu đã đủ mười quả mà lấy ra hai quả thì còn mấy quả?", 8, [7, 9], "Lấy một quả trước thì còn chín. Lấy thêm một quả nữa thì sao?")
      ],
      reflect: "Ngoài bảy và ba, bé còn ghép được hai nhóm nào thành mười?",
      example: "Có nhiều cách: năm và năm, sáu và bốn, hoặc tám và hai. Đổi chỗ hai nhóm vẫn được mười."
    },
    shapes: {
      title: "Góc biến đi đâu?", scene: [shape("triangle", 1), shape("square", 0)],
      notice: "Nếu bỏ qua màu sắc, hai hình này giống và khác nhau ở đâu?",
      probes: [
        ask("Hình nào có nhiều cạnh hơn?", shape("square", 0), [shape("triangle", 1)], "Bé chạm từng góc. Từ một góc đến góc kế tiếp có mấy cạnh?"),
        ask("Nếu dùng que rời xếp cả hai hình, không chung cạnh, cần mấy que?", 7, [6, 8], "Bé cần ba que để xếp tam giác. Cần thêm mấy que cho hình vuông?")
      ],
      reflect: "Nếu hai hình dùng chung một cạnh dài bằng nhau, bé có cần đủ bảy que không?",
      example: "Một que có thể làm cạnh cho cả hai hình. Lúc này chỉ cần sáu que."
    },
    compare: {
      title: "Chia bóng đều nhau", scene: [pic("ball", 5), "|", pic("ball", 3)],
      notice: "Nếu xếp hai nhóm bóng thành hai hàng sát nhau, bé thấy bên nào còn dư bóng?",
      probes: [
        ask("Bên trái có nhiều hơn bên phải mấy quả bóng?", 2, [1, 3], "Ghép mỗi quả bên phải với một quả bên trái. Còn mấy quả lẻ?"),
        ask("Chuyển một quả từ trái sang phải. Lúc này mỗi bên có mấy quả?", 4, [3, 5], "Bên trái giảm một, bên phải tăng một. Hai số vừa tìm có bằng nhau không?")
      ],
      reflect: "Sau khi chuyển bóng, tổng số bóng có đổi không? Bé kiểm tra bằng cách nào?",
      example: "Không thêm hay lấy đi quả nào. Năm và ba cũng bằng bốn và bốn, đều là tám."
    },
    logic: {
      title: "Nhịp màu bí mật", scene: [shape("circle", 0), shape("circle", 0), shape("triangle", 1), shape("circle", 0), "?", shape("triangle", 1)],
      notice: "Bé nhìn từ trái sang phải. Có bao nhiêu hình tròn đứng ngay trước tam giác đầu tiên?",
      probes: [
        ask("Hình nào bị che trong nhóm thứ hai?", shape("circle", 0), [shape("triangle", 1)], "Bé chia dãy thành hai nhóm ba hình. Vị trí thứ hai trong nhóm đầu là hình gì?"),
        ask("Nếu có ba nhóm như thế, sẽ có tất cả mấy hình tròn?", 6, [3, 9], "Mỗi nhóm có hai hình tròn. Bé đếm thêm hai, ba lần được không?")
      ],
      reflect: "Nếu đổi mọi hình tròn thành ngôi sao, quy luật có còn như cũ không?",
      example: "Có, cứ hai ngôi sao rồi một tam giác lại lặp lại. Quy luật vẫn là hai hình giống nhau, rồi một hình khác."
    },
  },
  {
    numbers: {
      title: "Bắc cầu qua mười", scene: [8, "+", 7, "=", "?"],
      notice: "Nếu không đếm từng đơn vị, con muốn làm tròn số nào thành mười? Vì sao?",
      probes: [
        ask("Tách từ bảy ra bao nhiêu để cộng với tám thành mười?", 2, [1, 3], "Hãy nghĩ đến phép tính ngược. Mười trừ tám còn bao nhiêu?"),
        ask("Đã dùng một phần của bảy. Cộng phần còn lại với mười được bao nhiêu?", 15, [17, 13], "Từ bảy, con đã chuyển hai sang tám. Còn lại mấy đơn vị chưa dùng?")
      ],
      reflect: "Nếu làm tròn bảy thành mười trước thì sao? Hai cách có cho cùng kết quả không?",
      example: "Tách ba từ tám đưa sang bảy, còn năm cộng mười. Dù chuyển theo cách nào, tổng vẫn là mười lăm."
    },
    shapes: {
      title: "Cùng diện tích, khác chu vi", scene: [{ kind: "frame", width: 4, height: 3, grid: true }],
      notice: "Con thấy mấy hàng ô vuông? Có cách nào tìm tổng số ô mà không đếm từng ô?",
      probes: [
        ask("Hình này gồm bao nhiêu ô vuông?", 12, [7, 14], "Mỗi hàng có bốn ô, có ba hàng. Phép tính nào thể hiện các nhóm bằng nhau?"),
        ask("Xếp lại tất cả các ô thành hai hàng bằng nhau. Mỗi hàng có mấy ô?", 6, [4, 8], "Con dùng đủ mười hai ô. Mỗi hàng chiếm một nửa thì có bao nhiêu ô?")
      ],
      reflect: "Chu vi có giữ nguyên khi xếp lại thành hai hàng không? Con thử đếm viền ngoài nhé.",
      example: "Hình bốn nhân ba có chu vi mười bốn cạnh ô. Hình sáu nhân hai có chu vi mười sáu cạnh ô. Diện tích bằng nhau nhưng chu vi khác nhau."
    },
    compare: {
      title: "Cân bằng hai vế", scene: ["18 + 7", "?", "20 + 5"],
      notice: "Không cần tính tổng ngay, con thấy hai số hạng ở vế phải thay đổi thế nào?",
      probes: [
        ask("Từ mười tám đến hai mươi đã tăng mấy đơn vị?", 2, [1, 3], "Hai mươi bớt đi bao nhiêu thì trở về mười tám?"),
        ask("Vậy nên điền dấu gì vào giữa hai tổng?", "=", ["<", ">"], "Một số tăng hai, số còn lại giảm hai. Tổng có thay đổi không?")
      ],
      reflect: "Nếu chỉ tăng số đầu mà giữ nguyên số sau thì tổng thay đổi ra sao?",
      example: "Hai tổng ban đầu cùng bằng hai mươi lăm. Nếu chỉ tăng số đầu thêm hai, tổng cũng tăng hai."
    },
    logic: {
      title: "Nhà thám tử quy luật", scene: [2, 5, 9, 14, "?"],
      notice: "Thay vì nhìn từng số, con thử xem mình phải nhảy mấy bước giữa hai số liền nhau?",
      probes: [
        ask("Nếu mỗi lần nhảy dài hơn một bước, sau bước nhảy năm là mấy bước?", 6, [4, 5], "Từ hai đến năm là ba bước. Sau đó là bốn, rồi năm. Mỗi lần tăng bao nhiêu?"),
        ask("Theo cách nhảy đó, số nào thay dấu hỏi?", 20, [19, 21], "Con đang ở mười bốn. Nếu đi thêm sáu bước, con tới số nào?")
      ],
      reflect: "Bắt đầu từ ba thay vì hai nhưng giữ nguyên các bước nhảy, số cuối sẽ thay đổi bao nhiêu?",
      example: "Mỗi số sẽ lớn hơn một đơn vị. Dãy mới là ba, sáu, mười, mười lăm, hai mươi mốt."
    },
  },
];

export function conversationFor(age: Age, topic: Topic) {
  return conversations[age][topic];
}

export function thinkingQuestions(question: Exercise, topic: Topic) {
  if (question.counters) return question.counters.change > 0 ? [
    "Trước khi có thêm bạn, nhóm ban đầu trông như thế nào?", "Khi thêm vào, số lượng sẽ nhiều hơn hay ít hơn?", "Nếu bớt đúng phần vừa thêm, bé sẽ trở về nhóm nào?",
  ] : ["Hình nào còn ở lại, hình nào đã được lấy đi?", "Làm sao để không đếm nhầm phần bị gạch?", "Nếu đặt phần vừa lấy đi trở lại, bé có thể kiểm tra cách đếm của mình không?"];
  if (question.countAlong) return ["Bé sẽ bắt đầu đếm từ hình nào?", "Làm sao biết mỗi hình chỉ được đếm một lần?", "Nếu đếm từ phía bên kia thì kết quả có thay đổi không? Vì sao?"];
  return {
    numbers: ["Con đã biết những số nào? Cần tìm điều gì?", "Nếu dùng đồ chơi để kể lại bài này, con sẽ xếp chúng thế nào?", "Có cách nào khác để kiểm tra kết quả không?"],
    shapes: ["Con thấy đặc điểm nào của hình đáng chú ý nhất?", "Con thử chỉ vào phần giúp mình nhận ra điều đó nhé?", "Nếu đổi màu hoặc xoay hình, điều gì vẫn giữ nguyên?"],
    compare: ["Mình cần so sánh điều gì?", "Con có thể xếp cạnh nhau hoặc đưa về cùng một đơn vị không?", "Nếu đổi chỗ hai bên, con sẽ giải thích thế nào?"],
    logic: ["Bé thử kể lại những điều mình quan sát được nhé?", "Có chi tiết nào lặp lại hoặc giúp loại một lựa chọn không?", "Thử thay một đáp án khác vào xem điều gì không còn đúng nhé?"],
  }[topic];
}
