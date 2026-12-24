import { TranslatedText } from "../../shared/components/TranslatedText";
import { t } from "../../app/preferences";
import { CloseCircleOutlined, DollarOutlined, PrinterOutlined } from "@ant-design/icons";
import type { UseQueryResult } from "@tanstack/react-query";
import { Alert, Button, Form, Input, InputNumber, Modal, Select, Space, Table, Tag, Typography, message } from "antd";
import { useState } from "react";

import { apiClient } from "../../app/apiClient";
import { formatDateVN, formatVND, getApiErrorMessage } from "../../shared/utils/format";
import type { PhieuThuDetail } from "./PrintableReceiptModal";
import { DEBT_STATUS_MAP, type DotThuItem, type HoKhauOption, type PhieuThuSummary } from "./billingTypes";
import { usePaymentsData } from "./useBillingData";

interface Props {
  periodsQuery: UseQueryResult<DotThuItem[]>;
  householdsQuery: UseQueryResult<HoKhauOption[]>;
  payDotId: number | undefined;
  setPayDotId: (id: number | undefined) => void;
  payHkId: number | undefined;
  setPayHkId: (id: number | undefined) => void;
  onOpenReceipt: (receipt: PhieuThuDetail) => void;
}

export function ReceiptsPaymentTab({
  periodsQuery,
  householdsQuery,
  payDotId,
  setPayDotId,
  payHkId,
  setPayHkId,
  onOpenReceipt,
}: Props) {
  const [payForm] = Form.useForm();
  const [cancelTarget, setCancelTarget] = useState<PhieuThuSummary | null>(null);
  const [cancelForm] = Form.useForm();
  const [receiptPage, setReceiptPage] = useState(1);

  const { householdDebtQuery, receiptsQuery, createReceiptMut, cancelReceiptMut } =
    usePaymentsData(payHkId, payDotId, receiptPage);

  const openPrintById = async (id: number) => {
    try {
      const { data } = await apiClient.get<PhieuThuDetail>(`/phieu-thu/${id}`);
      onOpenReceipt(data);
    } catch (e) {
      message.error(getApiErrorMessage(e, t("Không thể tải chi tiết phiếu thu.")));
    }
  };

  return (
    <>
      <div
        style={{
          border: "1px solid var(--bm-line)",
          borderRadius: 8,
          padding: 20,
          marginBottom: 24,
          background: "var(--bm-inset)",
        }}
      >
        <Typography.Title level={2} style={{ marginTop: 0, fontSize: 17 }}>
          {t("Ghi nhận nộp tiền")}
        </Typography.Title>

        <Space wrap style={{ marginBottom: 16 }}>
          <Select
            placeholder={t("1. Chọn đợt thu đang mở")}
            style={{ width: 260 }}
            value={payDotId}
            onChange={setPayDotId}
            options={(periodsQuery.data ?? [])
              .filter((p) => p.trang_thai === "DANG_THU")
              .map((p) => ({ value: p.id, label: p.ten_dot }))}
          />
          <Select
            showSearch
            optionFilterProp="label"
            placeholder={t("2. Chọn căn hộ / hộ khẩu")}
            style={{ width: 320 }}
            value={payHkId}
            onChange={setPayHkId}
            options={(householdsQuery.data ?? []).map((h) => ({
              value: h.id,
              label: `${h.ma_can_ho} – ${h.ma_ho_khau} (${h.ten_chu_ho ?? t("Chưa rõ")})`,
            }))}
          />
        </Space>

        {householdDebtQuery.data && (
          <>
            <Alert
              type={householdDebtQuery.data.total_remaining > 0 ? "info" : "success"}
              showIcon
              style={{ marginBottom: 16 }}
              message={t("Tổng công nợ bắt buộc còn lại của {}: {} (gồm {} khoản nợ cũ)", householdDebtQuery.data.ma_can_ho, formatVND(
                householdDebtQuery.data.total_remaining
              ), householdDebtQuery.data.previous_debts.length)}
            />

            <Table
              size="small"
              rowKey="cong_no_id"
              pagination={false}
              style={{ marginBottom: 16 }}
              dataSource={[
                ...householdDebtQuery.data.previous_debts,
                ...householdDebtQuery.data.current_debts,
              ]}
              columns={[
                { title: t("Đợt thu"), dataIndex: "ten_dot" },
                { title: t("Khoản thu"), dataIndex: "ten_khoan_thu" },
                { title: t("Phải nộp"), dataIndex: "so_tien_phai_nop", render: formatVND },
                { title: t("Đã nộp"), dataIndex: "so_tien_da_nop", render: formatVND },
                { title: t("Còn lại"), dataIndex: "con_lai", render: formatVND },
                {
                  title: t("Trạng thái"),
                  dataIndex: "trang_thai",
                  render: (v: string) => {
                    const info = DEBT_STATUS_MAP[v] ?? { label: v, color: "default" };
                    return <Tag color={info.color}>{info.label}</Tag>;
                  },
                },
              ]}
            />

            <Form
              form={payForm}
              layout="inline"
              initialValues={{ hinh_thuc_nop: "TIEN_MAT", so_tien_nop_bat_buoc: 0 }}
              onFinish={(v) =>
                createReceiptMut.mutate(v, {
                  onSuccess: (res) => {
                    onOpenReceipt(res.data);
                    payForm.resetFields(["so_tien_nop_bat_buoc", "voluntary_amounts"]);
                  },
                })
              }
            >
              <Form.Item label={t("Số tiền thu (VNĐ)")} name="so_tien_nop_bat_buoc">
                <InputNumber
                  min={0}
                  max={householdDebtQuery.data.total_remaining}
                  style={{ width: 180 }}
                />
              </Form.Item>
              {householdDebtQuery.data.total_remaining > 0 && (
                <Form.Item>
                  <Button
                    onClick={() =>
                      payForm.setFieldValue(
                        "so_tien_nop_bat_buoc",
                        householdDebtQuery.data.total_remaining
                      )
                    }
                  >
                    {t("Thu đủ")}
                  </Button>
                </Form.Item>
              )}
              <Form.Item label={t("Hình thức")} name="hinh_thuc_nop">
                <Select
                  style={{ width: 150 }}
                  options={[
                    { value: "TIEN_MAT", label: t("Tiền mặt") },
                    { value: "CHUYEN_KHOAN", label: t("Chuyển khoản") },
                  ]}
                />
              </Form.Item>
              {householdDebtQuery.data.voluntary_items.map((vol) => (
                <Form.Item
                  key={vol.khoan_thu_id}
                  label={vol.ten_khoan_thu}
                  name={["voluntary_amounts", String(vol.khoan_thu_id)]}
                >
                  <InputNumber min={0} placeholder={t("0 VNĐ")} style={{ width: 150 }} />
                </Form.Item>
              ))}
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<DollarOutlined />}
                  disabled={!payDotId || !payHkId}
                  loading={createReceiptMut.isPending}
                >
                  {t("Thu tiền & Lập phiếu")}
                </Button>
              </Form.Item>
            </Form>
          </>
        )}
      </div>

      <Typography.Title level={2} style={{ fontSize: 17 }}>
        {t("Lịch sử Phiếu thu")}
      </Typography.Title>
      <Table<PhieuThuSummary>
        rowKey="id"
        loading={receiptsQuery.isLoading}
        dataSource={receiptsQuery.data?.items ?? []}
        pagination={{
          current: receiptPage,
          pageSize: 10,
          total: receiptsQuery.data?.total ?? 0,
          onChange: setReceiptPage,
        }}
        columns={[
          { title: t("Mã phiếu"), dataIndex: "ma_phieu_thu" },
          { title: t("Căn hộ"), dataIndex: "ma_can_ho" },
          { title: t("Đợt thu"), dataIndex: "ten_dot" },
          { title: t("Tổng thu"), dataIndex: "tong_tien_nop", render: formatVND },
          {
            title: t("Hình thức"),
            dataIndex: "hinh_thuc_nop",
            render: (v: string) => (v === "CHUYEN_KHOAN" ? t("Chuyển khoản") : t("Tiền mặt")),
          },
          { title: t("Ngày nộp"), dataIndex: "ngay_nop", render: formatDateVN },
          {
            title: t("Trạng thái"),
            dataIndex: "trang_thai",
            render: (v: string) => (
              <Tag color={v === "HIEU_LUC" ? "green" : "red"}>
                {v === "HIEU_LUC" ? t("Hiệu lực") : t("Đã hủy")}
              </Tag>
            ),
          },
          {
            title: t("Thao tác"),
            render: (_, row) => (
              <Space>
                <Button
                  size="small"
                  icon={<PrinterOutlined />}
                  onClick={() => void openPrintById(row.id)}
                >
                  {t("Xem / In")}
                </Button>
                {row.trang_thai === "HIEU_LUC" && (
                  <Button
                    size="small"
                    danger
                    icon={<CloseCircleOutlined />}
                    onClick={() => setCancelTarget(row)}
                  >
                    {t("Hủy phiếu")}
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={t("Hủy phiếu thu {}", cancelTarget?.ma_phieu_thu ?? "")}
        open={cancelTarget !== null}
        onCancel={() => setCancelTarget(null)}
        onOk={() => cancelForm.submit()}
        confirmLoading={cancelReceiptMut.isPending}
      >
        <Form
          form={cancelForm}
          layout="vertical"
          onFinish={(v) =>
            cancelTarget &&
            cancelReceiptMut.mutate(
              { id: cancelTarget.id, ly_do_huy: v.ly_do_huy },
              {
                onSuccess: () => {
                  setCancelTarget(null);
                  cancelForm.resetFields();
                },
              }
            )
          }
        >
          <Form.Item
            label={t("Lý do hủy phiếu (bắt buộc)")}
            name="ly_do_huy"
            rules={[{ required: true, min: 3, message: <TranslatedText text="Nhập lý do tối thiểu 3 ký tự." /> }]}
          >
            <Input.TextArea rows={3} placeholder={t("Nhập nhầm số tiền / sai căn hộ...")} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
