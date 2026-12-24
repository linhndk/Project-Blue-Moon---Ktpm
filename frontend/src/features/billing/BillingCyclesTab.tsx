import { t, translateDetail } from "../../app/preferences";
import {
  DownloadOutlined,
  EyeOutlined,
  LockOutlined,
  MailOutlined,
  PlusOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Drawer,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  Upload,
} from "antd";
import type dayjs from "dayjs";
import { useState } from "react";

import { useSystemConfig } from "../../shared/api/systemConfig";
import {
  CALC_METHOD_LABELS,
  REMINDER_STATUS_LABELS,
  downloadAuthenticatedBlob,
  formatDateVN,
  formatVND,
} from "../../shared/utils/format";
import type { DotThuItem, KhoanThuItem } from "./billingTypes";
import { usePeriodDetailData } from "./useBillingData";

interface Props {
  feesQuery: UseQueryResult<KhoanThuItem[]>;
  periodsQuery: UseQueryResult<DotThuItem[]>;
  createPeriodMut: UseMutationResult<
    { data: { dot_thu: DotThuItem; created_debts: number } },
    unknown,
    {
      ten_dot: string;
      ky_thang?: string;
      range: [dayjs.Dayjs, dayjs.Dayjs];
      khoan_thu_ids: number[];
    }
  >;
  lockPeriodMut: UseMutationResult<unknown, unknown, number>;
  onNavigateToPay: (dotThuId: number | undefined, hoKhauId: number) => void;
}

export function BillingCyclesTab({
  feesQuery,
  periodsQuery,
  createPeriodMut,
  lockPeriodMut,
  onNavigateToPay,
}: Props) {
  const sysCfg = useSystemConfig();
  const [dotModalOpen, setDotModalOpen] = useState(false);
  const [selectedDotId, setSelectedDotId] = useState<number | null>(null);
  const [dotForm] = Form.useForm();
  const [reminderDot, setReminderDot] = useState<DotThuItem | null>(null);
  const [openingDebtOpen, setOpeningDebtOpen] = useState(false);
  const [openingDebtFile, setOpeningDebtFile] = useState<File | null>(null);
  const [openingDebtMsg, setOpeningDebtMsg] = useState<{ key: string; count: number; detail?: string } | null>(null);

  const { periodDetailQuery, remindersQuery, triggerRemindMut, openingDebtMut } =
    usePeriodDetailData(selectedDotId, reminderDot?.id ?? null);

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            dotForm.resetFields();
            setDotModalOpen(true);
          }}
        >
          {t("Mở đợt thu mới")}
        </Button>
        <Button
          icon={<UploadOutlined />}
          onClick={() => {
            setOpeningDebtFile(null);
            setOpeningDebtMsg(null);
            setOpeningDebtOpen(true);
          }}
        >
          {t("Nhập tồn đầu kỳ")}
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() =>
            void downloadAuthenticatedBlob("/bao-cao/thu-phi.xlsx", "BaoCao_ThuPhi_BlueMoon.xlsx")
          }
        >
          {t("Xuất Excel")}
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() =>
            void downloadAuthenticatedBlob("/bao-cao/thu-phi.pdf", "BaoCao_ThuPhi_BlueMoon.pdf")
          }
        >
          {t("Xuất PDF")}
        </Button>
      </Space>

      <Table<DotThuItem>
        rowKey="id"
        loading={periodsQuery.isLoading}
        dataSource={periodsQuery.data ?? []}
        pagination={false}
        columns={[
          { title: t("Tên đợt thu"), dataIndex: "ten_dot" },
          { title: t("Kỳ tháng"), dataIndex: "ky_thang", render: (v) => v ?? "—" },
          {
            title: t("Thời gian thu"),
            render: (_, r) => `${formatDateVN(r.ngay_bat_dau)} – ${formatDateVN(r.han_nop)}`,
          },
          {
            title: t("Trạng thái"),
            dataIndex: "trang_thai",
            render: (v: string) => (
              <Tag color={v === "DANG_THU" ? "green" : "default"}>
                {v === "DANG_THU" ? t("Đang thu") : t("Đã khóa sổ")}
              </Tag>
            ),
          },
          {
            title: t("Thao tác"),
            render: (_, row) => (
              <Space>
                <Button size="small" icon={<EyeOutlined />} onClick={() => setSelectedDotId(row.id)}>
                  {t("Chi tiết & Công nợ")}
                </Button>
                {row.trang_thai === "DANG_THU" && (
                  <>
                    <Button
                      size="small"
                      icon={<MailOutlined />}
                      onClick={() => setReminderDot(row)}
                    >
                      {t("Nhắc nợ")}
                    </Button>
                    <Popconfirm
                      title={t("Khóa sổ đợt thu này? Sau khi khóa không thể thu thêm hoặc hủy phiếu.")}
                      onConfirm={() => lockPeriodMut.mutate(row.id)}
                    >
                      <Button size="small" icon={<LockOutlined />}>
                        {t("Khóa sổ")}
                      </Button>
                    </Popconfirm>
                  </>
                )}
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={t("Mở đợt thu mới")}
        open={dotModalOpen}
        onCancel={() => setDotModalOpen(false)}
        onOk={() => dotForm.submit()}
        confirmLoading={createPeriodMut.isPending}
      >
        <Form
          form={dotForm}
          layout="vertical"
          onFinish={(v) =>
            createPeriodMut.mutate(v, {
              onSuccess: () => {
                setDotModalOpen(false);
                dotForm.resetFields();
              },
            })
          }
        >
          <Form.Item label={t("Tên đợt thu")} name="ten_dot" rules={[{ required: true }]}>
            <Input placeholder={t("Đợt thu tháng 11/2026")} />
          </Form.Item>
          <Form.Item label={t("Kỳ tháng (tùy chọn)")} name="ky_thang">
            <Input placeholder={t("VD: {}", sysCfg.sample_period_hint)} />
          </Form.Item>
          <Form.Item label={t("Ngày bắt đầu – Hạn nộp")} name="range" rules={[{ required: true }]}>
            <DatePicker.RangePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label={t("Chọn khoản thu áp dụng")} name="khoan_thu_ids" rules={[{ required: true }]}>
            <Select
              mode="multiple"
              optionFilterProp="label"
              options={(feesQuery.data ?? [])
                .filter((f) => f.is_active)
                .map((f) => ({
                  value: f.id,
                  label: `${f.ten_khoan_thu} (${f.loai === "BAT_BUOC" ? t("Bắt buộc") : t("Tự nguyện")})`,
                }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title={t("Chi tiết {}", periodDetailQuery.data?.dot_thu.ten_dot ?? "")}
        open={selectedDotId !== null}
        width={820}
        onClose={() => setSelectedDotId(null)}
      >
        {periodDetailQuery.data && (
          <>
            <Descriptions size="small" bordered column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label={t("Kỳ tháng")}>
                {periodDetailQuery.data.dot_thu.ky_thang ?? "—"}
              </Descriptions.Item>
              <Descriptions.Item label={t("Trạng thái")}>
                <Tag
                  color={periodDetailQuery.data.dot_thu.trang_thai === "DANG_THU" ? "green" : "default"}
                >
                  {periodDetailQuery.data.dot_thu.trang_thai === "DANG_THU"
                    ? t("Đang thu")
                    : t("Đã khóa sổ")}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            <Typography.Title level={3} style={{ fontSize: 15 }}>
              {t("Đơn giá áp dụng trong đợt")}
            </Typography.Title>
            <Table
              size="small"
              rowKey="khoan_thu_id"
              pagination={false}
              style={{ marginBottom: 20 }}
              dataSource={periodDetailQuery.data.items}
              columns={[
                { title: t("Khoản thu"), dataIndex: "ten_khoan_thu" },
                {
                  title: t("Loại"),
                  dataIndex: "loai",
                  render: (v: string) => (v === "BAT_BUOC" ? t("Bắt buộc") : t("Tự nguyện")),
                },
                {
                  title: t("Cách tính"),
                  dataIndex: "cach_tinh",
                  render: (v: string) => CALC_METHOD_LABELS[v] ?? v,
                },
                { title: t("Đơn giá áp dụng"), dataIndex: "don_gia_ap_dung", render: formatVND },
              ]}
            />

            <Typography.Title level={3} style={{ fontSize: 15 }}>
              {t("Danh sách công nợ phát sinh (")}{periodDetailQuery.data.debts.length})
            </Typography.Title>
            <Table
              size="small"
              rowKey="cong_no_id"
              pagination={{ pageSize: 10 }}
              dataSource={periodDetailQuery.data.debts}
              columns={[
                { title: t("Căn hộ"), dataIndex: "ma_can_ho" },
                { title: t("Khoản thu"), dataIndex: "ten_khoan_thu" },
                { title: t("Phải nộp"), dataIndex: "so_tien_phai_nop", render: formatVND },
                { title: t("Đã nộp"), dataIndex: "so_tien_da_nop", render: formatVND },
                { title: t("Còn lại"), dataIndex: "con_lai", render: formatVND },
                {
                  title: t("Thao tác"),
                  render: (_, row) =>
                    row.con_lai > 0 && periodDetailQuery.data?.dot_thu.trang_thai === "DANG_THU" ? (
                      <Button
                        size="small"
                        onClick={() => {
                          const targetDotId = periodDetailQuery.data?.dot_thu.id;
                          setSelectedDotId(null);
                          onNavigateToPay(targetDotId, row.ho_khau_id);
                        }}
                      >
                        {t("Thu tiền")}
                      </Button>
                    ) : (
                      "—"
                    ),
                },
              ]}
            />
          </>
        )}
      </Drawer>

      <Modal
        title={t("Nhắc nợ Email – {}", reminderDot?.ten_dot ?? "")}
        open={reminderDot !== null}
        width={680}
        onCancel={() => setReminderDot(null)}
        footer={[
          <Button key="close" onClick={() => setReminderDot(null)}>
            {t("Đóng")}
          </Button>,
          <Button
            key="send"
            type="primary"
            icon={<MailOutlined />}
            loading={triggerRemindMut.isPending}
            onClick={() => reminderDot && triggerRemindMut.mutate(reminderDot.id)}
          >
            {t("Kích hoạt gửi nhắc nợ")}
          </Button>,
        ]}
      >
        <Table
          size="small"
          rowKey="id"
          loading={remindersQuery.isLoading}
          dataSource={remindersQuery.data ?? []}
          pagination={{ pageSize: 6 }}
          columns={[
            { title: t("Email nhận"), dataIndex: "email_nhan" },
            { title: t("Số nợ nhắc"), dataIndex: "tong_no_nhac", render: formatVND },
            {
              title: t("Trạng thái"),
              dataIndex: "trang_thai",
              render: (v: string) => {
                const info = REMINDER_STATUS_LABELS[v] ?? { label: v, color: "default" };
                return <Tag color={info.color}>{info.label}</Tag>;
              },
            },
            { title: t("Thời điểm"), dataIndex: "thoi_diem_gui", render: formatDateVN },
          ]}
        />
      </Modal>

      <Modal
        title={t("Nhập công nợ tồn đầu kỳ từ Excel")}
        open={openingDebtOpen}
        onCancel={() => setOpeningDebtOpen(false)}
        footer={null}
      >
        <Upload
          accept=".xlsx"
          maxCount={1}
          beforeUpload={(f) => {
            setOpeningDebtFile(f);
            setOpeningDebtMsg(null);
            return false;
          }}
        >
          <Button icon={<UploadOutlined />}>{t("Chọn tệp Excel tồn đầu kỳ")}</Button>
        </Upload>
        <Space style={{ marginTop: 16, marginBottom: 12 }}>
          <Button
            disabled={!openingDebtFile}
            loading={openingDebtMut.isPending}
            onClick={() =>
              openingDebtFile &&
              openingDebtMut.mutate(
                { file: openingDebtFile, dryRun: true },
                {
                  onSuccess: (r) => {
                    if (r.errors.length > 0) {
                      setOpeningDebtMsg({ key: "Lỗi dòng {}: {}", count: r.errors[0].row_number, detail: r.errors[0].message });
                    } else {
                      setOpeningDebtMsg(
                        { key: "Kiểm tra hợp lệ {} hộ tồn đầu kỳ (chưa lưu vào hệ thống).", count: r.imported_count }
                      );
                    }
                  },
                }
              )
            }
          >
            {t("Kiểm tra dữ liệu trước")}
          </Button>
          <Button
            type="primary"
            disabled={!openingDebtFile}
            loading={openingDebtMut.isPending}
            onClick={() =>
              openingDebtFile &&
              openingDebtMut.mutate(
                { file: openingDebtFile, dryRun: false },
                {
                  onSuccess: (r) => {
                    if (r.errors.length > 0) {
                      setOpeningDebtMsg({ key: "Lỗi dòng {}: {}", count: r.errors[0].row_number, detail: r.errors[0].message });
                    } else if (r.committed) {
                      setOpeningDebtMsg({ key: "Đã tạo đợt Công nợ tồn đầu kỳ với {} hộ.", count: r.imported_count });
                    }
                  },
                }
              )
            }
          >
            {t("Chốt công nợ đầu kỳ")}
          </Button>
        </Space>
        {openingDebtMsg && <Alert type="info" showIcon message={t(openingDebtMsg.key, openingDebtMsg.count, translateDetail(openingDebtMsg.detail ?? ""))} />}
      </Modal>
    </>
  );
}
