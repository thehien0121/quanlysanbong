#!/usr/bin/env bash
# Kiểm tra ma trận phân quyền: mọi endpoint x {không token, KhachHang, NhanVien, Admin}.
# Chạy từ thư mục gốc repo, khi docker compose đang chạy:  bash scripts/kiem-tra-phan-quyen.sh
# Quy ước: "được phép" = mã KHÁC 401/403 (vào tới nghiệp vụ, có thể trả 400/404 do dữ liệu giả 999999 / body rỗng,
# nên không làm thay đổi dữ liệu). Chưa đăng nhập -> 401, sai vai trò -> 403.
source scripts/lib-test.sh

echo "Đăng nhập 3 tài khoản mẫu..."
TK=$(dang_nhap khach@sanbong.local); NV=$(dang_nhap nhanvien@sanbong.local); AD=$(dang_nhap admin@sanbong.local)
[ -z "$TK" ] || [ -z "$NV" ] || [ -z "$AD" ] && { echo "Không đăng nhập được tài khoản mẫu"; exit 2; }

# Định dạng: METHOD|đường dẫn|quyền  (pub=công khai, auth=đã đăng nhập, KH, NVAD=nhân viên+admin, AD=admin)
BANG='
GET|/cau-hinh/cong-khai|pub
GET|/loai-san|pub
GET|/khung-gio|pub
GET|/san|pub
GET|/san/999999|pub
GET|/lich-san?ngay=2999-01-01|pub
POST|/xac-thuc/dang-xuat|pub
GET|/tai-khoan/toi|auth
PUT|/tai-khoan/toi|auth
PUT|/tai-khoan/toi/mat-khau|auth
POST|/dat-san|KH
GET|/dat-san/cua-toi|KH
GET|/dat-san/cua-toi/999999|KH
POST|/dat-san/cua-toi/999999/huy|KH
GET|/quan-ly/lich-san?ngay=2026-01-01|NVAD
GET|/quan-ly/dat-san|NVAD
GET|/quan-ly/dat-san/999999|NVAD
POST|/quan-ly/dat-san|NVAD
POST|/quan-ly/dat-san/999999/xac-nhan|NVAD
POST|/quan-ly/dat-san/999999/tu-choi|NVAD
POST|/quan-ly/dat-san/999999/nhan-san|NVAD
POST|/quan-ly/dat-san/999999/khong-den|NVAD
POST|/quan-ly/dat-san/999999/huy|NVAD
POST|/quan-ly/dat-san/999999/thanh-toan|NVAD
GET|/quan-ly/hoa-don|NVAD
GET|/quan-ly/hoa-don/999999|NVAD
GET|/quan-ly/khach-hang|NVAD
GET|/quan-ly/khach-hang/goi-y?q=a|NVAD
GET|/quan-ly/khach-hang/999999|NVAD
GET|/quan-ly/thong-ke/hom-nay|NVAD
GET|/quan-ly/thong-ke/tong-quan|AD
GET|/quan-ly/thong-ke/doanh-thu-theo-ngay|AD
GET|/quan-ly/thong-ke/theo-san|AD
GET|/quan-ly/thong-ke/theo-khung-gio|AD
GET|/quan-ly/thong-ke/xuat-excel|AD
GET|/quan-ly/cau-hinh|AD
PUT|/quan-ly/cau-hinh|AD
GET|/quan-ly/khung-gio|AD
POST|/quan-ly/khung-gio|AD
PUT|/quan-ly/khung-gio/999999|AD
DELETE|/quan-ly/khung-gio/999999|AD
GET|/quan-ly/loai-san|AD
POST|/quan-ly/loai-san|AD
PUT|/quan-ly/loai-san/999999|AD
DELETE|/quan-ly/loai-san/999999|AD
GET|/quan-ly/san|AD
GET|/quan-ly/san/999999|AD
POST|/quan-ly/san|AD
PUT|/quan-ly/san/999999|AD
DELETE|/quan-ly/san/999999|AD
POST|/quan-ly/san/999999/hinh-anh|AD
PUT|/quan-ly/san/999999/hinh-anh/999999/dai-dien|AD
PUT|/quan-ly/san/999999/hinh-anh/thu-tu|AD
DELETE|/quan-ly/san/999999/hinh-anh/999999|AD
GET|/quan-ly/tai-khoan|AD
POST|/quan-ly/tai-khoan|AD
PUT|/quan-ly/tai-khoan/999999/vai-tro|AD
POST|/quan-ly/tai-khoan/999999/khoa|AD
POST|/quan-ly/tai-khoan/999999/mo-khoa|AD
'

# mong_doi <quyền> <vai trò: none|KH|NV|AD> -> "ok" | 401 | 403
mong_doi() {
  case "$1:$2" in
    pub:*) echo ok ;;
    auth:none) echo 401 ;;
    auth:*) echo ok ;;
    *:none) echo 401 ;;
    KH:KH|NVAD:NV|NVAD:AD|AD:AD) echo ok ;;
    *) echo 403 ;;
  esac
}

# Gọi và chỉ lấy mã trạng thái
ma() {
  local tok="$3" args=(-s -o /dev/null -w '%{http_code}' -X "$1" "$BASE$2")
  # Route upload ảnh nhận multipart; các route khác nhận JSON
  if [[ "$2" == */hinh-anh ]] && [ "$1" = POST ]; then args+=(--form-string x=1); else args+=(-H 'Content-Type: application/json' -d '{}'); fi
  [ -n "$tok" ] && args+=(-H "Authorization: Bearer $tok")
  curl "${args[@]}"
}

TONG=0; SAI=0
printf '%-7s %-52s %-5s | %-9s %-9s %-9s %-9s\n' METHOD DUONG_DAN QUYEN "none" "KhachHang" "NhanVien" "Admin"
while IFS='|' read -r pt duong q; do
  [ -z "$pt" ] && continue
  dong=""
  for vt in none KH NV AD; do
    case $vt in none) t="";; KH) t="$TK";; NV) t="$NV";; AD) t="$AD";; esac
    got=$(ma "$pt" "$duong" "$t"); exp=$(mong_doi "$q" "$vt"); TONG=$((TONG+1))
    if [ "$exp" = ok ]; then [ "$got" != 401 ] && [ "$got" != 403 ] && [ "$got" != 000 ] && dung=1 || dung=0
    else [ "$got" = "$exp" ] && dung=1 || dung=0; fi
    if [ $dung = 1 ]; then dong+=$(printf '%-9s ' "$got"); else dong+=$(printf '%-9s ' "SAI:$got"); SAI=$((SAI+1)); fi
  done
  printf '%-7s %-52s %-5s | %s\n' "$pt" "$duong" "$q" "$dong"
done <<< "$BANG"

echo
echo "=== Kiểm tra bổ sung ==="
KT_SAI=0
kiem() { # <mô tả> <thực tế> <mong đợi>
  if [ "$2" = "$3" ]; then echo "  ✔ $1 ($2)"; else echo "  ✘ $1: nhận $2, mong đợi $3"; KT_SAI=$((KT_SAI+1)); fi
}
# Khách không đọc/hủy được đơn của người khác -> 404. Dùng đơn đầu tiên không thuộc khách mẫu.
DON=$(curl -s "$BASE/quan-ly/dat-san?trang=1&kichThuoc=50" -H "Authorization: Bearer $AD" | grep -o '"id":[0-9]*,"maDon"' | head -1 | grep -o '[0-9]*' | head -1)
if [ -n "$DON" ]; then
  MINE=$(curl -s "$BASE/dat-san/cua-toi?trang=1&kichThuoc=100" -H "Authorization: Bearer $TK" | grep -c "\"id\":$DON,")
  if [ "$MINE" = 0 ]; then
    kiem "Khách xem đơn của người khác" "$(ma GET /dat-san/cua-toi/$DON "$TK")" 404
    kiem "Khách hủy đơn của người khác" "$(curl -s -o /dev/null -w '%{http_code}' -X POST "$BASE/dat-san/cua-toi/$DON/huy" -H "Authorization: Bearer $TK" -H 'Content-Type: application/json' -d '{"lyDo":"thu nghiem"}')" 404
  else echo "  (bỏ qua: đơn #$DON là của khách mẫu)"; fi
fi
kiem "Nhân viên gọi API Admin (tong-quan)" "$(ma GET /quan-ly/thong-ke/tong-quan "$NV")" 403
kiem "Nhân viên gọi API Admin (tài khoản)" "$(ma GET /quan-ly/tai-khoan "$NV")" 403
kiem "Khách gọi API nhân viên" "$(ma GET /quan-ly/dat-san "$TK")" 403
kiem "Làm mới token khi không có cookie" "$(ma POST /xac-thuc/lam-moi-token "")" 401
echo "  (kiểm thử tài khoản bị khóa không refresh được token: chạy tay theo TC-02-xx / TC-10-xx)"

echo
echo "Ma trận: $((TONG-SAI))/$TONG ô đúng, $SAI ô sai. Kiểm tra bổ sung: $KT_SAI lỗi."
[ $SAI -eq 0 ] && [ $KT_SAI -eq 0 ]
