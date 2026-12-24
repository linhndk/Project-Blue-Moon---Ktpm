import { t, translateDetail } from "../../app/preferences";
import { PlusOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import { Alert, Button, DatePicker, Form, Input, InputNumber, Modal, Select, Space, Table, Upload } from "antd";
import dayjs from "dayjs";
import { useState } from "react";

import { useSystemConfig } from "../../shared/api/systemConfig";
import type { BillingImportReport } from "./useVehiclesMetersData";

interface Props {
  vehModalOpen: boolean;
  onCloseVehModal: () => void;
  households: Array<{ id: number; ma_ho_khau: string; ma_can_ho: string }>;
  createVehMut: UseMutationResult<
    unknown,
    unknown,
    { ho_khau_id: number; loai_xe: string; bien_so: string; ngay_bat_dau: dayjs.Dayjs }
  >;

  meterModalOpen: boolean;
  onCloseMeterModal: () => void;
  apartments: Array<{ id: number; ma_can_ho: string }>;
  upsertMeterMut: UseMutationResult<
    unknown,
    unknown,
    {
      can_ho_id: number;
      ky_thang: string;
      loai_dich_vu: string;
      chi_so_cu: number;
      chi_so_moi: number;
      ghi_chu_goi?: string;
    }
  >;

  importKind: "vehicles" | "meters" | null;
  onCloseImport: () => void;
  importMut: UseMutationResult<BillingImportReport, unknown, { file: File; dryRun: boolean }>;
}

export function VehiclesMetersModals({
  vehModalOpen,
  onCloseVehModal,
  households,
  createVehMut,
  meterModalOpen,
  onCloseMeterModal,
  apartments,
  upsertMeterMut,
  importKind,
  onCloseImport,
  importMut,
}: Props) {
  const sysCfg = useSystemConfig();
  const [vehForm] = Form.useForm();
  const [meterForm] = Form.useForm();
  const watchMeterService = Form.useWatch("loai_dich_vu", meterForm) ?? "DIEN";
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importReport, setImportReport] = useState<BillingImportReport | null>(null);

  return (
    <>
      <Modal
        title={t("Đăng ký phương tiện mới")}
        open={vehModalOpen}
        onCancel={onCloseVehModal}
        onOk={() => vehForm.submit()}
        confirmLoading={createVehMut.isPending}
      >
        <Form
          form={vehForm}
          layout="vertical"
          initialValues={{ loai_xe: "XE_MAY", ngay_bat_dau: dayjs() }}
          onFinish={(v) =>
            createVehMut.mutate(v, {
              onSuccess: () => {
                onCloseVehModal();
                vehForm.resetFields();
              },
            })
          }
        >
          <Form.Item label={t("Hộ khẩu")} name="ho_khau_id" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={households.map((h) => ({
                value: h.id,
                label: `${h.ma_can_ho} – ${h.ma_ho_khau}`,
              }))}
            />
          </Form.Item>
          <Form.Item label={t("Loại xe")} name="loai_xe" rules={[{ required: true }]}>
            <Select
              options={[
                { value: "XE_MAY", label: t("Xe máy") },
                { value: "O_TO", label: t("Ô tô") },
                { value: "XE_DIEN", label: t("Xe điện") },
              ]}
            />
          </Form.Item>
          <Form.Item label={t("Biển số")} name="bien_so" rules={[{ required: true, min: 4 }]}>
            <Input placeholder={sysCfg.sample_vehicle_hint} />
          </Form.Item>
          <Form.Item label={t("Ngày bắt đầu gửi")} name="ngay_bat_dau" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={t("Nhập / Cập nhật chỉ số dịch vụ")}
        open={meterModalOpen}
        onCancel={onCloseMeterModal}
        onOk={() => meterForm.submit()}
        confirmLoading={upsertMeterMut.isPending}
      >
        <Form
          form={meterForm}
          layout="vertical"
          initialValues={{
            ky_thang: dayjs().format("YYYY-MM"),
            loai_dich_vu: "DIEN",
            chi_so_cu: 0,
            chi_so_moi: 0,
          }}
          onFinish={(v) =>
            upsertMeterMut.mutate(v, {
              onSuccess: () => {
                onCloseMeterModal();
                meterForm.resetFields();
              },
            })
          }
        >
          <Form.Item label={t("Căn hộ")} name="can_ho_id" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={apartments.map((a) => ({ value: a.id, label: a.ma_can_ho }))}
            />
          </Form.Item>
          <Space style={{ width: "100%" }} size={12}>
            <Form.Item label={t("Kỳ tháng")} name="ky_thang" rules={[{ required: true }]}>
              <Input placeholder={t("VD: {}", sysCfg.sample_period_hint)} />
            </Form.Item>
            <Form.Item label={t("Dịch vụ")} name="loai_dich_vu" rules={[{ required: true }]}>
              <Select
                style={{ width: 150 }}
                options={[
                  { value: "DIEN", label: t("Điện") },
                  { value: "NUOC", label: t("Nước") },
                  { value: "INTERNET", label: t("Internet") },
                ]}
              />
            </Form.Item>
          </Space>
          {watchMeterService === "INTERNET" ? (
            <Form.Item label={t("Tên gói Internet")} name="ghi_chu_goi">
              <Input placeholder={t("VD: Gói tốc độ cao 100Mbps")} />
            </Form.Item>
          ) : (
            <Space style={{ width: "100%" }} size={12}>
              <Form.Item label={t("Chỉ số cũ")} name="chi_so_cu" rules={[{ required: true }]}>
                <InputNumber min={0} />
              </Form.Item>
              <Form.Item label={t("Chỉ số mới")} name="chi_so_moi" rules={[{ required: true }]}>
                <InputNumber min={0} />
              </Form.Item>
            </Space>
          )}
        </Form>
      </Modal>

      <Modal
        title={importKind === "vehicles" ? t("Nhập phương tiện từ Excel") : t("Nhập chỉ số từ Excel")}
        open={importKind !== null}
        onCancel={() => {
          setImportFile(null);
          setImportReport(null);
          onCloseImport();
        }}
        footer={null}
      >
        <Upload
          accept=".xlsx"
          maxCount={1}
          beforeUpload={(f) => {
            setImportFile(f);
            setImportReport(null);
            return false;
          }}
          onRemove={() => {
            setImportFile(null);
            setImportReport(null);
          }}
        >
          <Button icon={<PlusOutlined />}>{t("Chọn tệp .xlsx")}</Button>
        </Upload>

        <Space style={{ marginTop: 16, marginBottom: 16 }}>
          <Button
            disabled={!importFile}
            loading={importMut.isPending}
            onClick={() =>
              importFile &&
              importMut.mutate(
                { file: importFile, dryRun: true },
                { onSuccess: (r) => setImportReport(r) }
              )
            }
          >
            {t("Kiểm tra dữ liệu trước")}
          </Button>
          <Button
            type="primary"
            disabled={!importFile}
            loading={importMut.isPending}
            onClick={() =>
              importFile &&
              importMut.mutate(
                { file: importFile, dryRun: false },
                { onSuccess: (r) => setImportReport(r) }
              )
            }
          >
            {t("Xác nhận nhập dữ liệu")}
          </Button>
        </Space>

        {importReport && (
          <>
            <Alert
              type={importReport.errors.length === 0 ? "success" : "error"}
              showIcon
              style={{ marginBottom: 12 }}
              message={
                importReport.committed
                  ? t("Đã nhập thành công {} dòng.", importReport.imported_count)
                  : importReport.errors.length === 0
                    ? t("Hợp lệ {}/{} dòng (chưa lưu vào hệ thống).", importReport.imported_count, importReport.total_rows)
                    : t("Phát hiện {} lỗi.", importReport.errors.length)
              }
            />
            {importReport.errors.length > 0 && (
              <Table
                size="small"
                rowKey={(r) => `${r.row_number}-${r.field}`}
                pagination={{ pageSize: 5 }}
                dataSource={importReport.errors}
                columns={[
                  { title: t("Dòng"), dataIndex: "row_number", width: 70 },
                  { title: t("Cột"), dataIndex: "field", width: 120 },
                  { title: t("Lỗi"), dataIndex: "message", render: (v) => translateDetail(v) },
                ]}
              />
            )}
          </>
        )}
      </Modal>
    </>
  );
}
