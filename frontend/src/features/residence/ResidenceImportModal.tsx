import { t, translateDetail } from "../../app/preferences";
import { DownloadOutlined, UploadOutlined } from "@ant-design/icons";
import type { UseMutationResult } from "@tanstack/react-query";
import { Alert, Button, Modal, Space, Table, Typography, Upload, message } from "antd";
import { useState } from "react";

import { apiClient } from "../../app/apiClient";
import { getApiErrorMessage } from "../../shared/utils/format";
import { type ImportReport, TEMPLATE_FILES } from "./residenceTypes";

interface Props {
  open: boolean;
  onClose: () => void;
  importMut: UseMutationResult<ImportReport, unknown, { file: File; dryRun: boolean }>;
}

export function ResidenceImportModal({ open, onClose, importMut }: Props) {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);

  const handleDownloadTemplate = async (kind: string) => {
    try {
      const resp = await apiClient.get("/nhan-khau/import/template", {
        params: { kind },
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([resp.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = TEMPLATE_FILES[kind] ?? "template.xlsx";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      message.error(getApiErrorMessage(e, t("Không thể tải tệp mẫu.")));
    }
  };

  return (
    <Modal
      title={t("Nhập dữ liệu dân cư từ Excel")}
      open={open}
      width={720}
      onCancel={() => {
        setImportReport(null);
        setImportFile(null);
        onClose();
      }}
      footer={null}
    >
      <Typography.Paragraph>
        {t("Tải bộ tệp Excel mẫu chuẩn (đã định dạng sẵn ngày sinh và 12 chữ số CCCD):")}
      </Typography.Paragraph>
      <Space wrap style={{ marginBottom: 16 }}>
        <Button
          icon={<DownloadOutlined />}
          onClick={() => void handleDownloadTemplate("residence")}
        >
          {t("01. Căn hộ – Hộ khẩu – Nhân khẩu")}
        </Button>
        <Button icon={<DownloadOutlined />} onClick={() => void handleDownloadTemplate("vehicle")}>
          {t("02. Phương tiện")}
        </Button>
        <Button
          icon={<DownloadOutlined />}
          onClick={() => void handleDownloadTemplate("opening_debt")}
        >
          {t("03. Công nợ tồn đầu kỳ")}
        </Button>
      </Space>

      <div style={{ marginBottom: 16 }}>
        <Upload
          accept=".xlsx"
          maxCount={1}
          beforeUpload={(file) => {
            setImportFile(file);
            setImportReport(null);
            return false;
          }}
          onRemove={() => {
            setImportFile(null);
            setImportReport(null);
          }}
        >
          <Button icon={<UploadOutlined />}>{t("Chọn tệp .xlsx để kiểm tra / nhập")}</Button>
        </Upload>
      </div>

      <Space style={{ marginBottom: 16 }}>
        <Button
          disabled={!importFile}
          loading={importMut.isPending}
          onClick={() =>
            importFile &&
            importMut.mutate(
              { file: importFile, dryRun: true },
              { onSuccess: (report) => setImportReport(report) }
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
              { onSuccess: (report) => setImportReport(report) }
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
                ? t("Đã ghi chính thức: {} căn hộ, {} hộ khẩu, {} nhân khẩu.", importReport.created_apartments, importReport.created_households, importReport.created_residents)
                : importReport.errors.length === 0
                  ? t("Kiểm tra hợp lệ ({}/{} dòng). Dự kiến tạo {} căn hộ, {} hộ khẩu, {} nhân khẩu.", importReport.valid_rows, importReport.total_rows, importReport.created_apartments, importReport.created_households, importReport.created_residents)
                  : t("Phát hiện {} lỗi trong {} dòng. Không có dữ liệu nào bị ghi dở.", importReport.errors.length, importReport.total_rows)
            }
          />
          {importReport.errors.length > 0 && (
            <Table
              size="small"
              rowKey={(r) => `${r.row_number}-${r.field}`}
              pagination={{ pageSize: 5 }}
              dataSource={importReport.errors}
              columns={[
                { title: t("Dòng"), dataIndex: "row_number", width: 80 },
                { title: t("Cột"), dataIndex: "field", width: 140 },
                { title: t("Chi tiết lỗi"), dataIndex: "message", render: (v) => translateDetail(v) },
              ]}
            />
          )}
        </>
      )}
    </Modal>
  );
}
