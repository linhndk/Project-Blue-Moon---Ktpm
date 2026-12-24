import { t } from "../../app/preferences";
import { DownloadOutlined, ThunderboltOutlined, UploadOutlined } from "@ant-design/icons";
import type { UseQueryResult } from "@tanstack/react-query";
import { Button, Input, Space, Table, Typography } from "antd";

import { useSystemConfig } from "../../shared/api/systemConfig";
import { SERVICE_TYPE_LABELS, downloadAuthenticatedBlob } from "../../shared/utils/format";
import type { MeterItem } from "./useVehiclesMetersData";

interface Props {
  metersQuery: UseQueryResult<MeterItem[]>;
  onSearchPeriod: (ky: string) => void;
  onOpenImport: () => void;
  onOpenCreate: () => void;
}

export function MetersSection({ metersQuery, onSearchPeriod, onOpenImport, onOpenCreate }: Props) {
  const sysCfg = useSystemConfig();

  return (
    <>
      <Space style={{ width: "100%", justifyContent: "space-between", marginBottom: 12 }}>
        <Typography.Title level={2} style={{ margin: 0, fontSize: 17 }}>
          {t("Chỉ số Điện, Nước & Gói Internet")}
        </Typography.Title>
        <Space>
          <Button
            icon={<DownloadOutlined />}
            onClick={() =>
              void downloadAuthenticatedBlob("/chi-so/template", "Mau_ChiSo_DienNuocInternet.xlsx")
            }
          >
            {t("Tải file mẫu")}
          </Button>
          <Button icon={<UploadOutlined />} onClick={onOpenImport}>
            {t("Nhập từ Excel")}
          </Button>
          <Button type="primary" icon={<ThunderboltOutlined />} onClick={onOpenCreate}>
            {t("Nhập chỉ số lẻ")}
          </Button>
        </Space>
      </Space>

      <Input.Search
        placeholder={t("Lọc kỳ tháng (VD: {})...", sysCfg.sample_period_hint)}
        allowClear
        onSearch={onSearchPeriod}
        style={{ maxWidth: 260, marginBottom: 12 }}
      />

      <Table<MeterItem>
        size="small"
        rowKey="id"
        loading={metersQuery.isLoading}
        dataSource={metersQuery.data ?? []}
        pagination={{ pageSize: 8 }}
        columns={[
          { title: t("Căn hộ"), dataIndex: "ma_can_ho" },
          { title: t("Kỳ tháng"), dataIndex: "ky_thang" },
          {
            title: t("Dịch vụ"),
            dataIndex: "loai_dich_vu",
            render: (v: string) => SERVICE_TYPE_LABELS[v] ?? v,
          },
          { title: t("Chỉ số cũ"), dataIndex: "chi_so_cu" },
          { title: t("Chỉ số mới"), dataIndex: "chi_so_moi" },
          { title: t("Tiêu thụ"), dataIndex: "tieu_thu" },
          { title: t("Gói cước / Ghi chú"), dataIndex: "ghi_chu_goi", render: (v) => v ?? "—" },
        ]}
      />
    </>
  );
}
