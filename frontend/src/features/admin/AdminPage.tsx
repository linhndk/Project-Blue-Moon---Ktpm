import { t } from "../../app/preferences";
import { LineChartOutlined } from "@ant-design/icons";
import { Button, Space, Table, Tabs, Tag, Typography } from "antd";

import {
  AUDIT_ACTION_LABELS,
  formatAuditDetails,
  formatAuditTarget,
  formatDateVN,
} from "../../shared/utils/format";
import { AdminPoliciesTab } from "./AdminPoliciesTab";
import { AdminSettingsTab } from "./AdminSettingsTab";
import { AdminUsersTab } from "./AdminUsersTab";
import { type AuditLogItem, useAdminData } from "./useAdminData";

export function AdminPage() {
  const {
    usersQuery,
    policiesQuery,
    auditQuery,
    settingsQuery,
    createUserMut,
    updateUserMut,
    addPolicyMut,
    removePolicyMut,
    saveSettingsMut,
  } = useAdminData();

  const rawGrafanaUrl =
    settingsQuery.data?.find((item) => item.key === "grafana_url")?.value ?? "/grafana/";
  const grafanaHref =
    (rawGrafanaUrl.startsWith("/") && !rawGrafanaUrl.startsWith("//")) ||
    /^https?:\/\//i.test(rawGrafanaUrl)
      ? rawGrafanaUrl
      : "/grafana/";

  return (
    <div>
      <Space style={{ width: "100%", justifyContent: "space-between", marginBottom: 16 }}>
        <Typography.Title level={1} className="bm-page-title" style={{ margin: 0 }}>
          {t("Quản trị Hệ thống & Phân quyền")}
        </Typography.Title>
        <Button icon={<LineChartOutlined />} href={grafanaHref} target="_blank">
          {t("Bảng điều khiển hệ thống")}
        </Button>
      </Space>

      <Tabs
        items={[
          {
            key: "users",
            label: t("Tài khoản nội bộ"),
            children: (
              <AdminUsersTab
                usersQuery={usersQuery}
                createUserMut={createUserMut}
                updateUserMut={updateUserMut}
              />
            ),
          },
          {
            key: "policies",
            label: t("Phân quyền theo vai trò"),
            children: (
              <AdminPoliciesTab
                policiesQuery={policiesQuery}
                addPolicyMut={addPolicyMut}
                removePolicyMut={removePolicyMut}
              />
            ),
          },
          {
            key: "audit",
            label: t("Nhật ký hoạt động"),
            children: (
              <Table<AuditLogItem>
                rowKey="id"
                loading={auditQuery.isLoading}
                dataSource={auditQuery.data?.items ?? []}
                columns={[
                  { title: t("Thời điểm"), dataIndex: "thoi_diem", render: formatDateVN },
                  {
                    title: t("Hành động"),
                    dataIndex: "hanh_dong",
                    render: (v: string) => {
                      const info = AUDIT_ACTION_LABELS[v];
                      return <Tag color={info?.color}>{info?.label ?? v}</Tag>;
                    },
                  },
                  {
                    title: t("Đối tượng"),
                    dataIndex: "doi_tuong",
                    render: (v: string) => formatAuditTarget(v),
                  },
                  { title: t("Địa chỉ IP"), dataIndex: "dia_chi_ip", render: (v) => v ?? "—" },
                  {
                    title: t("Chi tiết"),
                    dataIndex: "du_lieu_thay_doi",
                    render: (v: Record<string, unknown> | null) => formatAuditDetails(v),
                  },
                ]}
              />
            ),
          },
          {
            key: "settings",
            label: t("Cài đặt hệ thống"),
            children: (
              <AdminSettingsTab settingsQuery={settingsQuery} saveSettingsMut={saveSettingsMut} />
            ),
          },
        ]}
      />
    </div>
  );
}
