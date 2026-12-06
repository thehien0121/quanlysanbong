# NỘI DUNG NHÁP ĐỂ DÁN VÀO WORD

**Kế hoạch báo cáo:** [plan.md](plan.md)
**Ngày lập:** 06/12/2026

> Các đoạn dưới đây là **bản nháp do Claude soạn theo yêu cầu của sinh viên**, dựa trên kết quả khảo sát và hồ sơ phân tích – thiết kế. Trước khi dán vào Word, sinh viên đọc lại, sửa theo cách diễn đạt của mình và bảo đảm mọi ý đều đúng sự thật. Việc dùng AI soạn nháp các đoạn này phải được ghi trong **Phụ lục F – Khai báo sử dụng AI**.
>
> Ký hiệu `[…]` là chỗ phải điền hoặc cập nhật sau khi có kết quả thực tế.

---

## 1. Kết quả khảo sát (nguyên liệu cho 1.1, 1.4, 3.1)

| Hạng mục | Nội dung |
|---|---|
| Đơn vị khảo sát | Một sân bóng đá mini (chủ sân đề nghị không nêu tên, địa chỉ) |
| Ngày khảo sát | 20/10/2026 |
| Hình thức | Phỏng vấn trực tiếp và quan sát tại sân |
| Người được phỏng vấn | Nhân viên quầy |
| Quy mô | 5 sân: 3 sân 5 người, 2 sân 7 người |
| Giờ hoạt động | 08:00 – 23:00 hằng ngày |
| Giá thuê | Theo loại sân: khoảng 300.000 đ/trận (sân 5 người), khoảng 500.000 đ/trận (sân 7 người) |
| Cách nhận đặt sân | Khách gọi điện thoại; nhân viên ghi lịch vào Excel / Google Sheets |
| Khó khăn | Khó kiểm soát lịch đặt; khó nắm tổng quan tình trạng sân và hoạt động kinh doanh |
| Mong muốn | Có ứng dụng quản lý thuận tiện hơn |

**Liên hệ với thiết kế của đồ án:** 5 sân (3 sân 5 + 2 sân 7) trùng với dữ liệu mẫu (seed); giá cố định theo sân (Q5) phù hợp cách tính giá thực tế; ghi nhận thanh toán thủ công (Q2) và đặt tại quầy (Q8) phù hợp với việc khách vẫn gọi điện.

> **Chỗ lệch:** seed và cấu hình hiện dùng giờ mở cửa **05:30 – 22:00, 11 khung** ([SeedData.cs:107](../../backend/QuanLySanBong.Api/Data/SeedData.cs#L107)), còn sân khảo sát mở **08:00 – 23:00** (tối đa 10 khung 90 phút). **Đề xuất giữ nguyên** vì giờ mở cửa và khung giờ do Admin cấu hình được, và nhiều test case đã chạy với 05:30 – 22:00 (`report/assets/test-cases.md`). Trong báo cáo ghi: "Giờ hoạt động và khung giờ được cấu hình bởi quản trị viên; dữ liệu mẫu dùng 05:30 – 22:00 để minh họa". Nếu muốn khớp khảo sát thì đổi seed thành 08:00 → 21:30 (10 khung) và chạy lại các test case liên quan.

---

## 2. Mục 1.1 – Lý do chọn đề tài

Bóng đá mini là môn thể thao phổ biến, phù hợp với nhu cầu rèn luyện sức khỏe và giao lưu của nhiều nhóm người chơi. Các sân bóng đá mini thường có nhiều sân con, hoạt động liên tục từ sáng đến tối và có lượng khách đặt sân lớn vào khung giờ chiều tối. Vì vậy, việc quản lý lịch đặt sân chính xác và kịp thời có ảnh hưởng trực tiếp đến hiệu quả kinh doanh của chủ sân cũng như trải nghiệm của khách hàng.

Qua khảo sát trực tiếp tại một sân bóng đá mini có 5 sân (3 sân 5 người và 2 sân 7 người) vào ngày 20/10/2026, sinh viên ghi nhận: khách hàng chủ yếu đặt sân bằng cách gọi điện thoại; nhân viên quầy ghi lịch đặt vào bảng tính Excel/Google Sheets. Cách làm này có một số hạn chế. Thứ nhất, khách không thể tự xem sân nào còn trống mà phải gọi điện hỏi, nhân viên phải tra cứu và trả lời từng cuộc gọi. Thứ hai, bảng tính không tự ngăn việc ghi trùng một sân vào cùng một khung giờ, nên việc kiểm soát lịch đặt phụ thuộc hoàn toàn vào sự cẩn thận của nhân viên. Thứ ba, do dữ liệu đặt sân, nhận sân và thu tiền không được quản lý tập trung, chủ sân khó nắm được tổng quan tình trạng sân và doanh thu theo ngày, theo tháng. Nhân viên quầy cũng bày tỏ mong muốn có một ứng dụng giúp việc quản lý thuận tiện hơn.

Từ thực tế đó, sinh viên chọn đề tài **"Xây dựng website quản lý sân bóng đá mini"**. Website cho phép khách hàng xem lịch trống và đặt sân trực tuyến; hỗ trợ nhân viên xác nhận đơn, đặt sân tại quầy, nhận sân và lập hóa đơn; giúp chủ sân quản lý danh mục sân, khung giờ, tài khoản và theo dõi thống kê doanh thu. Đồng thời, đề tài là cơ hội để sinh viên vận dụng các kiến thức của học phần Chuyên đề ASP.NET vào một bài toán có nhu cầu thực tế.

---

## 3. Mục 1.4 – Phương pháp nghiên cứu

- **Nghiên cứu tài liệu:** tìm hiểu tài liệu học phần, tài liệu chính thức của Microsoft về ASP.NET Core, Entity Framework Core, ASP.NET Core Identity, cùng tài liệu về JWT, React và Docker, làm cơ sở lựa chọn công nghệ và kiến trúc hệ thống.
- **Khảo sát thực tế:** phỏng vấn trực tiếp nhân viên quầy và quan sát quy trình nhận đặt sân, ghi lịch, thu tiền tại một sân bóng đá mini (20/10/2026), từ đó xác định yêu cầu và quy tắc nghiệp vụ.
- **Phân tích và thiết kế hệ thống:** dùng ngôn ngữ mô hình hóa UML (sơ đồ use case, tuần tự, trạng thái, hoạt động) và mô hình thực thể – liên kết để đặc tả yêu cầu, thiết kế cơ sở dữ liệu và kiến trúc phần mềm.
- **Thực nghiệm:** xây dựng website theo kiến trúc Web API và ứng dụng trang đơn (SPA); kiểm thử chức năng theo bộ test case, kiểm thử phân quyền và kiểm thử đặt sân đồng thời; đối chiếu kết quả với mục tiêu ban đầu.

---

## 4. Mục 3.1 – Khảo sát và mô tả bài toán (dàn ý + đoạn mở)

**Đoạn mở:**
Sân bóng được khảo sát có 5 sân gồm 3 sân 5 người và 2 sân 7 người, hoạt động từ 08:00 đến 23:00 hằng ngày. Giá thuê được tính theo loại sân, khoảng 300.000 đồng mỗi trận đối với sân 5 người và 500.000 đồng mỗi trận đối với sân 7 người. Hoạt động đặt sân hiện được thực hiện qua điện thoại và ghi nhận bằng bảng tính.

**Quy trình hiện tại** (vẽ thành sơ đồ hoạt động *Hình 3.1*, 2 làn: Khách hàng – Nhân viên quầy):
1. Khách gọi điện, cho biết ngày, giờ, loại sân muốn đặt.
2. Nhân viên mở bảng tính, tìm sân còn trống.
3. Nếu còn trống: ghi tên, số điện thoại khách vào ô tương ứng và báo lại cho khách. Nếu hết: đề xuất khung hoặc sân khác.
4. Đến giờ, khách đến sân; nhân viên đối chiếu bảng tính để giao sân.
5. Kết thúc trận, nhân viên thu tiền.

**Vấn đề → yêu cầu của hệ thống:**

| Vấn đề hiện tại | Yêu cầu đặt ra cho hệ thống |
|---|---|
| Khách phải gọi điện mới biết sân trống | Khách tự xem lịch trống và đặt sân trực tuyến (F07, F08) |
| Bảng tính không tự chặn ghi trùng | Hệ thống tự kiểm tra và chặn đặt trùng (BR04, NF02) |
| Khách gọi điện vẫn cần được phục vụ | Nhân viên đặt sân tại quầy cho khách (F14) |
| Khó theo dõi trạng thái từng đơn | Vòng đời đơn rõ ràng: chờ xác nhận → đã xác nhận → đã nhận sân → hoàn thành / đã hủy |
| Khó nắm tổng quan, doanh thu | Lịch sân theo ngày, hóa đơn, thống kê doanh thu và xuất Excel (F11, F16, F23, F24) |

---

## 5. Lời cam đoan

> **Lưu ý:** đây là lời cam đoan của chính sinh viên. Chỉ ký khi mọi ý dưới đây đúng với thực tế.

**LỜI CAM ĐOAN**

Tôi xin cam đoan đồ án "Xây dựng website quản lý sân bóng đá mini" là kết quả do tôi tự thực hiện dưới sự hướng dẫn của TS. Nguyễn Nhứt Lam. Các số liệu, kết quả khảo sát và kết quả kiểm thử trình bày trong đồ án là trung thực. Các tài liệu, hình ảnh và mã nguồn tham khảo từ nguồn khác đều được trích dẫn đầy đủ trong danh mục tài liệu tham khảo.

Trong quá trình thực hiện, tôi có sử dụng công cụ trí tuệ nhân tạo để hỗ trợ một số công việc; nội dung, phạm vi sử dụng được khai báo cụ thể tại Phụ lục F. Tôi hiểu và có thể giải thích toàn bộ mã nguồn và nội dung đã nộp.

Tôi xin hoàn toàn chịu trách nhiệm về lời cam đoan này.

*Vĩnh Long, ngày … tháng 12 năm 2026*
Sinh viên thực hiện
*(Ký và ghi rõ họ tên)*
**Lê Trần Thế Hiển**

---

## 6. Lời cảm ơn

**LỜI CẢM ƠN**

Trước hết, tôi xin gửi lời cảm ơn chân thành đến TS. Nguyễn Nhứt Lam, giảng viên hướng dẫn học phần Chuyên đề ASP.NET. Những bài giảng, tài liệu và hướng dẫn cụ thể của Thầy về yêu cầu đồ án, cách trình bày báo cáo đã giúp tôi định hướng rõ ràng và hoàn thành đồ án này.

Tôi cũng xin cảm ơn quý Thầy Cô Trường Kỹ thuật và Công nghệ – Đại học Trà Vinh đã truyền đạt cho tôi những kiến thức nền tảng trong suốt quá trình học tập, là cơ sở để tôi thực hiện đề tài.

Do thời gian và kinh nghiệm còn hạn chế, đồ án không tránh khỏi những thiếu sót. Tôi rất mong nhận được ý kiến đóng góp của quý Thầy Cô để đồ án được hoàn thiện hơn.

Tôi xin chân thành cảm ơn!

*Vĩnh Long, ngày … tháng 12 năm 2026*
Sinh viên thực hiện
**Lê Trần Thế Hiển**

---

## 7. Mục 5.3 – Đánh giá (khung nháp, **hoàn thiện sau GĐ 5**)

**Đoạn mở:**
Đối chiếu với các mục tiêu đặt ra ở mục 1.2, kết quả thực hiện đồ án được đánh giá như Bảng 5.x.

| Mục tiêu (mục 1.2) | Kết quả đạt được | Mức độ |
|---|---|---|
| Khách xem lịch trống, đặt sân trực tuyến | Lưới lịch trống theo ngày; đặt 1–6 khung; chặn đặt trùng (kể cả khi đặt đồng thời) | […] |
| Nhân viên xử lý đơn | Xác nhận (ghi cọc), từ chối, đặt tại quầy, nhận sân, không đến, hủy | […] |
| Thanh toán và hóa đơn | Lập hóa đơn trừ cọc, in khổ K80 | […] |
| Quản trị danh mục và cấu hình | Loại sân, sân (nhiều ảnh), khung giờ 90 phút, tài khoản, cấu hình hệ thống | […] |
| Thống kê | Doanh thu theo ngày/sân, tỷ lệ lấp đầy, khung giờ đông khách, xuất Excel | […] |
| Bảo mật | JWT + refresh token, phân quyền 3 vai trò ở API và giao diện | […] |
| Hiệu năng (NF03) | API lịch trống: […] ms; trang lịch trống: […] giây | […] |
| Kiểm thử | […]/[…] test case đạt | […] |

**Đoạn kết (điền sau):** Nhìn chung, website đáp ứng […] các yêu cầu chức năng F01–F26 và giải quyết được các vấn đề ghi nhận khi khảo sát: khách hàng tự xem lịch trống mà không cần gọi điện, hệ thống tự chặn đặt trùng lịch, và chủ sân theo dõi được doanh thu qua trang thống kê. […nêu chức năng chưa hoàn thành nếu có…]

---

## 8. Kết luận (nháp, **hoàn thiện sau GĐ 5**)

> QUY_DINH_CHUNG: kết luận ngắn gọn, không bàn luận thêm.

Đồ án đã xây dựng website quản lý sân bóng đá mini dựa trên nhu cầu thực tế ghi nhận qua khảo sát. Hệ thống được phát triển theo kiến trúc tách lớp gồm ASP.NET Core Web API, ứng dụng React và cơ sở dữ liệu MySQL, triển khai bằng Docker Compose.

Kết quả chính của đồ án gồm:
- Phân tích và thiết kế hệ thống với 4 nhóm người dùng, 26 chức năng và 20 use case; cơ sở dữ liệu có ràng buộc chống đặt trùng lịch ở mức dữ liệu.
- Website cho phép khách hàng xem lịch trống, đặt và hủy sân trực tuyến; nhân viên xử lý đơn, đặt sân tại quầy, nhận sân, thanh toán và in hóa đơn; quản trị viên quản lý danh mục, tài khoản, cấu hình và xem thống kê doanh thu, xuất báo cáo Excel.
- Cơ chế xác thực bằng JWT kết hợp refresh token và phân quyền theo vai trò; tự động hủy đơn quá hạn và gửi email thông báo.
- […] test case đã được thực hiện, […] test case đạt.

Thông qua đồ án, sinh viên đã vận dụng được kiến thức về ASP.NET Core, Entity Framework Core, ASP.NET Core Identity và xây dựng ứng dụng web theo mô hình Web API kết hợp ứng dụng trang đơn.

**Hướng phát triển:** tích hợp thanh toán trực tuyến (VNPay, MoMo); đặt sân định kỳ theo tuần; quản lý dịch vụ đi kèm (nước uống, thuê đồ); hỗ trợ nhiều cơ sở; xây dựng ứng dụng di động; nâng cấp lên .NET 10.

---

## 9. Giáo trình UML / phân tích thiết kế gợi ý

| # | Tài liệu (định dạng IEEE) | Nhận xét |
|---|---|---|
| 1 *(đề xuất)* | M. Fowler, *UML Distilled: A Brief Guide to the Standard Object Modeling Language*, 3rd ed. Boston, MA, USA: Addison-Wesley, 2004. | Ngắn (khoảng 200 trang), có đủ use case, sequence, state, activity diagram dùng trong Chương 3. Dễ trích dẫn |
| 2 | G. Booch, J. Rumbaugh, and I. Jacobson, *The Unified Modeling Language User Guide*, 2nd ed. Boston, MA, USA: Addison-Wesley, 2005. | Do chính các tác giả của UML viết, đầy đủ nhưng dài |
| 3 | I. Sommerville, *Software Engineering*, 10th ed. Boston, MA, USA: Pearson, 2016. | Dùng thêm nếu muốn trích dẫn về phân tích yêu cầu (chức năng/phi chức năng) và kiểm thử ở Chương 5 |

**Đề xuất:** dùng **[1] Fowler** cho các sơ đồ UML ở Chương 3; thêm **[3] Sommerville** nếu trích dẫn khái niệm yêu cầu phi chức năng và kiểm thử. Chỉ đưa vào danh mục tài liệu thật sự có trích dẫn trong bài, và nên đọc phần liên quan để trích dẫn đúng.
