import { t } from "../../app/preferences";
import { PrinterOutlined } from "@ant-design/icons";
import { Button, Descriptions, Modal, Table, Tag, Typography } from "antd";

import { useSystemConfig } from "../../shared/api/systemConfig";
import { formatDateVN, formatVND } from "../../shared/utils/format";

export interface PhieuThuDetail {
  id: number;
  ma_phieu_thu: string;
  dot_thu_id: number;
  ten_dot: string;
  ho_khau_id: number;
  ma_ho_khau: string;
  ma_can_ho: string;
  ten_chu_ho: string | null;
  nguoi_thu_ten: string | null;
  tong_tien_nop: number;
  hinh_thuc_nop: string;
  ngay_nop: string;
  trang_thai: string;
  ly_do_huy: string | null;
  chi_tiet: Array<{
    id: number;
    cong_no_id: number | null;
    khoan_thu_id: number;
    ten_khoan_thu: string;
    loai: string;
    so_tien_phan_bo: number;
  }>;
}

export function PrintableReceiptModal({
  receipt,
  onClose,
}: {
  receipt: PhieuThuDetail | null;
  onClose: () => void;
}) {
  const sysCfg = useSystemConfig();
  return (
    <Modal
      open={receipt !== null}
      onCancel={onClose}
      width={700}
      title={t("Phiếu thu Tiền phí Chung cư")}
      footer={[
        <Button key="close" onClick={onClose}>
          {t("Đóng")}
        </Button>,
        <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>
          {t("In phiếu thu")}
        </Button>,
      ]}
    >
      {receipt && (
        <div className="bm-print-receipt">
          <div className="bm-print-header">
            <Typography.Text strong style={{ fontSize: 13 }}>
              {t(sysCfg.management_board_name).toUpperCase()}
            </Typography.Text>
            <Typography.Title level={3} style={{ margin: "6px 0 4px", color: "#1f4e79" }}>
              {t("PHIẾU THU TIỀN DỊCH VỤ & ĐÓNG GÓP")}
            </Typography.Title>
            <Typography.Text>
              {t("Số phiếu:")} <strong>{receipt.ma_phieu_thu}</strong> {t("— Ngày lập:")}{" "}
              {formatDateVN(receipt.ngay_nop)}
            </Typography.Text>
          </div>

          <Descriptions size="small" column={2} bordered style={{ marginBottom: 16 }}>
            <Descriptions.Item label={t("Căn hộ")}>{receipt.ma_can_ho}</Descriptions.Item>
            <Descriptions.Item label={t("Mã hộ khẩu")}>{receipt.ma_ho_khau}</Descriptions.Item>
            <Descriptions.Item label={t("Chủ hộ")}>{receipt.ten_chu_ho ?? "—"}</Descriptions.Item>
            <Descriptions.Item label={t("Đợt thu")}>{receipt.ten_dot}</Descriptions.Item>
            <Descriptions.Item label={t("Hình thức nộp")}>
              {receipt.hinh_thuc_nop === "CHUYEN_KHOAN" ? t("Chuyển khoản") : t("Tiền mặt")}
            </Descriptions.Item>
            <Descriptions.Item label={t("Trạng thái")}>
              <Tag color={receipt.trang_thai === "HIEU_LUC" ? "green" : "red"}>
                {receipt.trang_thai === "HIEU_LUC" ? t("Hiệu lực") : t("Đã hủy")}
              </Tag>
            </Descriptions.Item>
          </Descriptions>

          {receipt.ly_do_huy && (
            <Typography.Paragraph type="danger">
              {t("Lý do hủy phiếu:")} {receipt.ly_do_huy}
            </Typography.Paragraph>
          )}

          <Table
            size="small"
            rowKey="id"
            pagination={false}
            dataSource={receipt.chi_tiet}
            columns={[
              { title: t("Nội dung khoản thu"), dataIndex: "ten_khoan_thu" },
              {
                title: t("Tính chất"),
                dataIndex: "loai",
                render: (v: string) => (v === "BAT_BUOC" ? t("Bắt buộc") : t("Tự nguyện")),
              },
              {
                title: t("Số tiền phân bổ"),
                dataIndex: "so_tien_phan_bo",
                align: "right",
                render: (v: number) => formatVND(v),
              },
            ]}
            summary={() => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={2}>
                  <strong>{t("Tổng cộng thực thu")}</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <strong>{formatVND(receipt.tong_tien_nop)}</strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            )}
          />

          <div className="bm-print-signatures">
            <div>
              <strong>{t("Người nộp tiền")}</strong>
              <div style={{ marginTop: 44 }}>{receipt.ten_chu_ho ?? t("(Ký, ghi rõ họ tên)")}</div>
            </div>
            <div>
              <strong>{t("Kế toán / Người lập phiếu")}</strong>
              <div style={{ marginTop: 44 }}>{receipt.nguoi_thu_ten ?? t("(Ký, ghi rõ họ tên)")}</div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
