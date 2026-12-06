#!/usr/bin/env bash
# Hàm dùng chung cho các script kiểm thử API. Chạy từ thư mục gốc repo, khi docker compose đang chạy.
# Mật khẩu tài khoản mẫu đọc từ biến môi trường của container api (không cần mở .env, không in ra màn hình).
BASE="${BASE:-http://localhost:5173/api}"
MK="$(docker compose exec -T api printenv Seed__MatKhau | tr -d '\r\n')"

# dang_nhap <email> [mat_khau] -> in access token
dang_nhap() {
  curl -s -X POST "$BASE/xac-thuc/dang-nhap" -H 'Content-Type: application/json' \
    -d "{\"email\":\"$1\",\"matKhau\":\"${2:-$MK}\"}" | sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p'
}
# goi <METHOD> <duong_dan> [token] [json_body] -> in "MA_TRANG_THAI  noi_dung"
goi() {
  local args=(-s -w '\n%{http_code}' -X "$1" "$BASE$2")
  [ -n "$3" ] && args+=(-H "Authorization: Bearer $3")
  if [ -n "$4" ]; then
    # Ghi body ra tệp rồi gửi nguyên byte, để tiếng Việt có dấu không bị đổi mã trên Windows
    local tep; tep="$(mktemp)"; printf '%s' "$4" > "$tep"
    args+=(-H 'Content-Type: application/json; charset=utf-8' --data-binary "@$tep")
  fi
  local out; out=$(curl "${args[@]}"); [ -n "$tep" ] && rm -f "$tep"
  echo "$(echo "$out" | tail -n1)  $(echo "$out" | head -n -1 | cut -c1-${CAT:-400})"
}
