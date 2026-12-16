#!/bin/sh
# Chạy toàn bộ kịch bản thử. Dùng: sh run.sh <thư-mục-dự-án>
P="$1"; D="$(cd "$(dirname "$0")" && pwd -W)"
APP="$P/phan-mem-ho-tro-khai-thue-nha-thau.html"
OLD="$P/backups/phan-mem-ho-tro-khai-thue-nha-thau_20261215-0022.html"
BAK="$P/backups/du-lieu-may_20261215_truoc-xuat-ban.json"
go() { # tên, html, store, test, user
  python -I "$D/mk.py" "$2" "$3" "$D/$4" "$D/page_$1.html" "$BAK" || return
  node "$D/cdp.mjs" "file:///$D/page_$1.html?u=$5" 60000 "$D/prof_$1_$$" > "$D/out_$1.txt"
  echo "== $1"; cat "$D/out_$1.txt"
}
go regress_old "$OLD" real t1_regress.js u_admin
go regress_new "$APP" real t1_regress.js u_admin
go admin "$APP" demo t2_admin.js u_admin
go staff "$APP" demo t3_staff.js u_staff
go kh "$APP" demo t4_kh.js u_kh
go none "$APP" demo t5_none.js u_new
go assign "$APP" demo t6_assign.js u_admin
go backup "$APP" demo t7_backup.js u_admin
go file "$APP" demo t8_file.js u_admin
go pick "$APP" demo t9_pick.js "u_admin&pick=1"
# t10_luutru: từ YC-16 màn Lưu trữ hồ sơ không còn lối vào (chỉ nhắc khách hàng)
go tongquan "$APP" demo t11_tongquan.js u_admin
go tongquan_staff "$APP" demo t11_tongquan.js u_staff
go quantri "$APP" demo t12_quantri.js u_admin
go quantri_staff "$APP" demo t12_quantri.js u_staff
go kyky "$APP" demo t13_kyky.js u_admin
go kyky_staff "$APP" demo t13_kyky.js u_staff
go gon "$APP" demo t15_gon.js u_admin
go gon_staff "$APP" demo t15_gon.js u_staff
go hachtoan "$APP" demo t16_hachtoan.js u_admin
go hachtoan_staff "$APP" demo t16_hachtoan.js u_staff
go kps "$APP" demo t18_kps.js u_admin
go kps_staff "$APP" demo t18_kps.js u_staff
go drive "$APP" demo t19_drive.js u_admin
go drive_staff "$APP" demo t19_drive.js u_staff
go xuat "$APP" demo t24_xuat.js u_admin
go xuat_staff "$APP" demo t24_xuat.js u_staff
go menu "$APP" demo t26_menu.js u_admin
go menu_staff "$APP" demo t26_menu.js u_staff
