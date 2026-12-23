# SkyMan 1.2 cho Chrome

Bảng điều khiển tiếng Việt chạy trên Chrome máy tính. Dùng nhận dạng tiếng nói của Chrome và lệnh DOM cho thao tác nhanh. Có thể kết nối OpenAI Responses API để hỏi về trang. Đây là tiện ích độc lập trong kho Freefall, không cần cài Freefall hay ChatGPT Desktop.

## Cài đặt và chạy thử

1. [Tải SkyMan-Chrome.zip](https://github.com/cryptofundsasia-code/skyman/raw/refs/heads/main/clients/chrome/SkyMan-Chrome.zip). Giải nén toàn bộ vào thư mục cố định.
2. Chrome 116 trở lên → chrome://extensions → bật Chế độ dành cho nhà phát triển → Tải tiện ích đã giải nén (Load unpacked) → chọn **extension**, nơi chứa manifest.json. Ghim SkyMan qua biểu tượng mảnh ghép.
3. Mở một trang web dài, bấm biểu tượng SkyMan ngay trên tab đó để cấp quyền truy cập. Nhập “cuộn xuống rồi về đầu trang” và chọn **Chạy lệnh trực tiếp**. Không cần tài khoản hay máy chủ cho phần này.
4. Chọn **Quyền mic** → Cấp quyền micro → cho phép trong Chrome. Đóng tab cấp quyền, quay về trang đích và mở SkyMan. Chọn **Bật mic**. Bật **Tự động** nếu muốn mở trang, cuộn và tìm ngay khi Chrome chốt lời nói. Mặc định hãy xem lời đã nhận rồi chọn Chạy lệnh trực tiếp.
5. Nói “dừng lại” hoặc bấm **Dừng**. Esc có tác dụng khi con trỏ bàn phím trong bảng. Khi tự chuyển tab bằng tay, tiện ích ngắt nghe. Khi SkyMan mở trang theo lệnh, bảng bên tiếp tục nghe nếu vẫn mở. Nếu Chrome tự kết thúc phiên hoặc bị mất mạng, bật mic lại. Nếu không hỗ trợ Web Speech, nhập bằng bàn phím.

### Chế độ nghe và tự động hóa

- Sau khi cập nhật, tải lại tiện ích ở chrome://extensions và mở lại bảng bên. Hai tùy chọn nghe liên tục và tự động mặc định tắt khi mở mới.
- Ngay tại trang cấp quyền micro, bật **Tự động** và **Bật mic**, nói “Mở trình duyệt VnExpress”. SkyMan mở tab mới https://vnexpress.net/ mà không cần quyền đọc nội dung. Có thể nhập lệnh và bấm Chạy lệnh trực tiếp.
- Các tên được hỗ trợ gồm VnExpress, Google, YouTube, GitHub, Wikipedia, Tuổi Trẻ, Dân trí và Thanh Niên. Không mở địa chỉ tùy ý từ lời nói.
- Muốn “Mở VnExpress rồi cuộn xuống”, mở **Quyền tự động hóa theo trang** → VnExpress → **Cấp quyền trang** trước khi nói. Chỉ cấp cho trang đã chọn. Quyền tồn tại đến khi thu hồi. Nếu thiếu quyền, chỉ mở trang. Nếu có quyền, chờ tối đa 15 giây và chỉ chạy tiếp trên đúng tên miền sau khi tải xong.
- Bật **Nghe liên tục** để nối lại khi Chrome tự kết thúc hoặc không nghe thấy tiếng nói. Tối đa 3 lần liên tiếp với thời gian chờ 0,5 / 1 / 2 giây. Dừng, đổi tab bằng tay, đóng bảng hoặc từ chối quyền sẽ ngắt nghe. Không chạy nền sau khi đóng bảng.
- Câu mới thay chuỗi đang chạy. Không thể hoàn tác bước đã thực hiện. Lệnh nhấp, điền và gửi AI vẫn cần bạn duyệt.

| Lệnh mẫu | Kết quả |
| --- | --- |
| Mở trình duyệt VnExpress | Mở báo trong tab mới |
| Cuộn xuống rồi tìm chữ bản đồ | Chạy lần lượt, tối đa 5 lệnh cuộn và tìm |
| Về đầu trang / xuống cuối trang / cuộn lên | Di chuyển trên trang chính |
| Nhấp Liên hệ | Tìm đúng một nhãn Liên hệ, chờ duyệt |
| Chỉ vị trí Tài liệu | Đề xuất đánh dấu nhãn Tài liệu |
| Điền vào ô tìm kiếm Địa lý | Chờ xác nhận, chỉ điền một ô tìm kiếm trống, không nhấn Enter |
| Tóm tắt trang này | Chọn Xem trước để hỏi AI và duyệt dữ liệu trước khi gửi |

Lệnh trực tiếp dùng mẫu câu phía trên. Chrome có thể gửi âm thanh tới dịch vụ nhận dạng và cần Internet. Chỉ bản chép lời cuối được dùng để chạy lệnh. Âm thanh không gửi đến OpenAI. Không dùng OpenAI Realtime API hay phát trực tiếp màn hình. Không cho phép xác nhận thao tác nhấp hoặc điền bằng giọng nói.

## Cài OpenAI API bằng trình duyệt

Dùng một trong hai cách bên dưới. [Tạo khóa OpenAI riêng](https://platform.openai.com/api-keys) và kiểm tra thanh toán API riêng với ChatGPT Plus. Không nhập khóa OpenAI vào SkyMan, không lưu vào GitHub. Khóa ở máy chủ do bạn quản lý. Mô hình mặc định là gpt-5.4-mini. Có thể đặt OPENAI_MODEL hỗ trợ Responses API và Structured Outputs.

### Cách A · Cloudflare Worker, không cài Node.js

1. Trong SkyMan → **Cài đặt API** → **Tạo mã cho Worker**. Sao chép mã ngẫu nhiên, giữ riêng như mật khẩu. Đây là mã ghép nối PAIR_CODE. Lưu trong trình quản lý mật khẩu để dùng lại sau khi khởi động Chrome.
2. Đăng nhập [Cloudflare](https://dash.cloudflare.com/), mở Workers & Pages, tạo Worker dạng Hello World. Trong Edit code, thay toàn bộ mã bằng nội dung gateway.mjs trong gói, lưu và Deploy.
3. Trong Settings → Variables and Secrets, thêm **hai Secret** tên OPENAI_API_KEY và PAIR_CODE, lần lượt nhập khóa OpenAI và mã ghép nối. Nên đặt thêm EXTENSION_ID bằng ID SkyMan tại chrome://extensions để giới hạn nguồn. Áp dụng thay đổi và triển khai lại. Kiểm soát chi phí, chỉ dùng Worker của bạn. Nếu mã lộ, thay PAIR_CODE ngay.
4. Dán địa chỉ dạng https://ten.tai-khoan.workers.dev và mã ghép nối vào SkyMan. Bấm **Kết nối**. Không dùng địa chỉ bên thứ ba. Tùy cấu hình có thể phát sinh phí Cloudflare.
5. Kết nối chỉ kiểm tra máy chủ và mã. Để kiểm tra API thật, mở một trang công khai, chọn Tóm tắt → Xem trước để hỏi AI → Gửi đến OpenAI. Nếu lỗi 401 kiểm tra khóa, 403 kiểm tra quyền, ID và mã, 429 kiểm tra hạn mức.

### Cách B · Máy chủ riêng trên Windows

Cài Node.js 22 hoặc 24 từ https://nodejs.org/ rồi chạy Start.cmd. Dán khóa tại lời nhắc ẩn trong PowerShell. Giữ cửa sổ mở. Để trống địa chỉ Worker, nhập mã 24 ký tự hiển thị rồi Kết nối. Mở trang thử http://127.0.0.1:18764/demo, hỏi “Có tổng cộng bao nhiêu bài?” (20 bài). Ctrl+C dừng máy chủ. Trên macOS hoặc Linux đặt OPENAI_API_KEY trong môi trường và chạy node server.mjs.

## Quyền riêng tư và giới hạn

- activeTab, scripting và sidePanel cho phép chạy trên trang được cấp quyền. Bấm lại biểu tượng trên trang mới nếu cần. Quyền HTTP 127.0.0.1 dùng cho cách B. Worker dùng CORS qua HTTPS. Không xin quyền đọc mọi website.
- Không gửi nội dung trang khi chạy lệnh trực tiếp. Với AI, kiểm tra bản xem trước trước khi gửi. Tối đa 9.000 ký tự vùng chọn hoặc văn bản trang và 60 nhãn kèm loại, số thứ tự nếu bật đề xuất thao tác. Vùng chọn luôn chỉ đọc. Bộ lọc không che được mọi dữ liệu cá nhân. Tránh trang chứa thông tin nhạy cảm.
- Yêu cầu và dữ liệu đã duyệt đi qua cầu nối đến OpenAI với store=false. Điều này không bảo đảm mọi nhà cung cấp đều không lưu dữ liệu. Hủy không hoàn lại chi phí đã phát sinh. Mã ghép nối ở chrome.storage.session. Quên mã xóa kết nối, Xóa phiên xóa nội dung bảng.
- Chỉ duyệt nhấp trên trang tin cậy. Hành vi của trang có thể thay đổi. Chặn liên kết khác nguồn, biểu mẫu và một số nút nhạy cảm theo nhãn. Không bảo đảm phát hiện mọi hành động có hậu quả. Không hỗ trợ iframe, Chrome Web Store, chrome://, trình xem PDF, ứng dụng Windows.
- Sau khi thay mã, tải lại tiện ích tại chrome://extensions và làm mới trang đích.

## Kiểm thử và đóng gói

Dừng máy chủ cục bộ. Chạy node test.mjs và node voice.test.mjs với Node 22+. Kiểm thử dùng API, DOM và tiếng nói mô phỏng. Thử thủ công các lệnh trên với trang dài và micro thật trước khi triển khai. Chạy python build.py để tạo lại ZIP từ nguồn. Giấy phép MIT theo LICENSE của kho.
