import { t, translateDetail } from "../../app/preferences";
import axios from "axios";
import dayjs from "dayjs";

import { apiClient } from "../../app/apiClient";

export function formatVND(amount: number): string {
  return t("{} VNĐ", new Intl.NumberFormat("vi-VN").format(Math.round(amount)));
}

export function formatDateVN(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return dayjs(value).format("DD/MM/YYYY");
}

export function getApiErrorMessage(err: unknown, fallback: string, translate = true): string {
  if (axios.isAxiosError(err) && err.response?.data?.detail) {
    const detail = err.response.data.detail;
    if (typeof detail === "string") return translate ? translateDetail(detail) : detail;
  }
  return fallback;
}

export async function downloadAuthenticatedBlob(
  url: string,
  filename: string,
  params?: Record<string, string | number | undefined>
): Promise<void> {
  const resp = await apiClient.get(url, { params, responseType: "blob" });
  const blobUrl = window.URL.createObjectURL(new Blob([resp.data]));
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(blobUrl);
}

export const RESIDENT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  THUONG_TRU: { get label() { return t("Thường trú"); }, color: "green" },
  TAM_TRU: { get label() { return t("Tạm trú"); }, color: "blue" },
  TAM_VANG: { get label() { return t("Tạm vắng"); }, color: "orange" },
  DA_CHUYEN_DI: { get label() { return t("Đã chuyển đi"); }, color: "default" },
  DA_MAT: { get label() { return t("Đã mất"); }, color: "red" },
};

export const GENDER_LABELS: Record<string, string> = {
  get NAM() { return t("Nam"); },
  get NU() { return t("Nữ"); },
  get KHAC() { return t("Khác"); },
};

export const ROLE_LABELS: Record<string, { text: string; color: string }> = {
  ADMIN: { get text() { return t("Quản trị viên"); }, color: "purple" },
  TO_TRUONG: { get text() { return t("Tổ trưởng dân phố"); }, color: "blue" },
  KE_TOAN: { get text() { return t("Kế toán BQT"); }, color: "green" },
};

export const CALC_METHOD_LABELS: Record<string, string> = {
  get CO_DINH() { return t("Cố định theo hộ"); },
  get THEO_M2() { return t("Theo diện tích (m²)"); },
  get THEO_XE() { return t("Theo phương tiện"); },
  get THEO_CHI_SO() { return t("Theo chỉ số / gói"); },
  get TU_NGUYEN() { return t("Tự nguyện"); },
};

export const SERVICE_TYPE_LABELS: Record<string, string> = {
  get DIEN() { return t("Điện"); },
  get NUOC() { return t("Nước"); },
  get INTERNET() { return t("Internet"); },
};

export const REMINDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DANG_CHO: { get label() { return t("Đang chờ gửi"); }, color: "blue" },
  THANH_CONG: { get label() { return t("Đã gửi"); }, color: "green" },
  LOI_GUI: { get label() { return t("Lỗi gửi"); }, color: "red" },
  KHONG_CO_EMAIL: { get label() { return t("Chưa có email"); }, color: "default" },
};

const AUDIT_ENTITY_LABELS: Record<string, string> = {
  get TAI_KHOAN() { return t("Tài khoản"); },
  get CAN_HO() { return t("Căn hộ"); },
  get HO_KHAU() { return t("Hộ khẩu"); },
  get NHAN_KHAU() { return t("Nhân khẩu"); },
  get TAM_TRU_TAM_VANG() { return t("Tạm trú / Tạm vắng"); },
  get KHOAN_THU() { return t("Khoản thu"); },
  get DOT_THU() { return t("Đợt thu"); },
  get PHIEU_THU() { return t("Phiếu thu"); },
  get PHUONG_TIEN() { return t("Phương tiện"); },
  get CHI_SO_DICH_VU() { return t("Chỉ số dịch vụ"); },
  get PHIEN_DANG_NHAP() { return t("Phiên đăng nhập"); },
  get CASBIN_RULE() { return t("Quy tắc phân quyền"); },
  get CAU_HINH_HE_THONG() { return t("Cấu hình hệ thống"); },
};

export const AUDIT_ACTION_LABELS: Record<string, { label: string; color: string }> = {
  LOGIN: { get label() { return t("Đăng nhập"); }, color: "blue" },
  LOGOUT: { get label() { return t("Đăng xuất"); }, color: "default" },
  CREATE: { get label() { return t("Tạo mới"); }, color: "green" },
  UPDATE: { get label() { return t("Cập nhật"); }, color: "orange" },
  CANCEL: { get label() { return t("Hủy bỏ"); }, color: "red" },
};

export function formatAuditTarget(target: string): string {
  const [prefix, ref] = target.split(":", 2);
  const label = AUDIT_ENTITY_LABELS[prefix] ?? prefix;
  if (!ref) return label;
  const shortRef = ref.length > 14 ? `${ref.slice(0, 8)}…` : ref;
  return `${label} (${shortRef})`;
}

const AUDIT_KEY_LABELS: Record<string, string> = {
  get email() { return t("Email"); },
  get vai_tro() { return t("Vai trò"); },
  get vai_tro_cu() { return t("Vai trò cũ"); },
  get vai_tro_moi() { return t("Vai trò mới"); },
  get ho_ten() { return t("Họ tên"); },
  get ma_can_ho() { return t("Căn hộ"); },
  get ma_ho_khau() { return t("Mã hộ"); },
  get ten_khoan_thu() { return t("Khoản thu"); },
  get ten_dot() { return t("Đợt thu"); },
  get ma_phieu_thu() { return t("Mã phiếu"); },
  get tong_tien_nop() { return t("Tổng thu"); },
  get bien_so() { return t("Biển số"); },
  get loai_xe() { return t("Loại xe"); },
  get trang_thai() { return t("Trạng thái"); },
  get ly_do_huy() { return t("Lý do hủy"); },
  get is_active() { return t("Hoạt động"); },
  get action() { return t("Thao tác"); },
};

export function formatAuditDetails(details: Record<string, unknown> | null): string {
  if (!details) return "—";
  const parts = Object.entries(details)
    .filter(([, val]) => val !== null && val !== undefined && val !== "")
    .slice(0, 4)
    .map(([key, val]) => {
      const kLabel = AUDIT_KEY_LABELS[key] ?? key;
      const vStr = typeof val === "object" ? JSON.stringify(val) : String(val);
      return `${kLabel}: ${vStr}`;
    });
  return parts.length > 0 ? parts.join(" • ") : "—";
}
