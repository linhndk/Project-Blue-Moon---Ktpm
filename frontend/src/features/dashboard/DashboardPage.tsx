import { t } from "../../app/preferences";
import { Alert, Button, Progress, Skeleton, Statistic, Table, Typography } from "antd";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../app/authContext";
import { GENDER_LABELS, RESIDENT_STATUS_LABELS, formatVND } from "../../shared/utils/format";
import { useDashboardData } from "./useDashboardData";

const AGE_BUCKET_LABELS: Record<string, string> = {
  get "0-5"() { return t("Mầm non (0–5 tuổi)"); },
  get "6-17"() { return t("Học sinh (6–17 tuổi)"); },
  get "18-59"() { return t("Lao động (18–59 tuổi)"); },
  get "60+"() { return t("Cao tuổi (60+ tuổi)"); },
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isToTruong = user?.vai_tro === "TO_TRUONG";
  const isKeToan = user?.vai_tro === "KE_TOAN";
  const isAdmin = user?.vai_tro === "ADMIN";

  const { healthQuery, demoQuery, billingStatsQuery, adminUsersQuery, adminAuditQuery } =
    useDashboardData({ isAdmin, isToTruong, isKeToan });

  const d = demoQuery.data;
  const b = billingStatsQuery.data;
  const totalUsers = adminUsersQuery.data?.length ?? 0;
  const activeUsers = adminUsersQuery.data?.filter((u) => u.is_active).length ?? 0;
  const totalAuditLogs = adminAuditQuery.data?.total ?? 0;

  const queries = isAdmin ? [adminUsersQuery, adminAuditQuery] : [isKeToan ? billingStatsQuery : demoQuery];
  const failed = queries.filter((query) => query.isError);

  return (
    <div>
      <Typography.Title level={1} className="bm-page-title">
        {isAdmin ? t("Tổng quan hệ thống") : isKeToan ? t("Tổng quan thu phí") : t("Tổng quan dân cư")}
      </Typography.Title>
      {healthQuery.isError && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 20 }}
          message={t("Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại kết nối mạng.")}
        />
      )}

      {failed.length ? (
        <Alert type="error" showIcon message={t("Không tải được số liệu tổng quan.")}
          action={<Button onClick={() => failed.forEach((query) => void query.refetch())}>{t("Thử lại")}</Button>} />
      ) : queries.some((query) => query.isPending) ? (
        <Skeleton active />
      ) : isAdmin ? (
        <div className="bm-kpi-grid">
          <div className="bm-kpi-item">
            <Statistic title={t("Tổng tài khoản nội bộ")} value={totalUsers} />
          </div>
          <div className="bm-kpi-item">
            <Statistic title={t("Tài khoản đang hoạt động")} value={activeUsers} />
          </div>
          <div className="bm-kpi-item">
            <Statistic title={t("Nhật ký hoạt động ghi nhận")} value={totalAuditLogs} />
          </div>
          <div className="bm-kpi-item" style={{ display: "flex", alignItems: "center" }}>
            <Button type="primary" onClick={() => navigate("/quan-tri")}>
              {t("Mở trang quản trị")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="bm-kpi-grid">
          <div className="bm-kpi-item">
            <Statistic
              title={isKeToan ? t("Tổng phải thu (toàn kỳ)") : t("Hộ khẩu hiệu lực")}
              value={isKeToan ? formatVND(b?.total_due ?? 0) : d?.active_households ?? 0}
              suffix={!isKeToan && d ? `/ ${d.total_apartments} ${t("căn")}` : undefined}
            />
          </div>
          <div className="bm-kpi-item">
            <Statistic
              title={isKeToan ? t("Tổng đã thu") : t("Nhân khẩu đang cư trú")}
              value={isKeToan ? formatVND(b?.total_paid ?? 0) : d?.active_total ?? 0}
            />
          </div>
          <div className="bm-kpi-item">
            <Statistic
              title={isKeToan ? t("Công nợ còn lại") : t("Tạm trú / Tạm vắng hiệu lực")}
              value={
                isKeToan
                  ? formatVND(b?.total_remaining ?? 0)
                  : `${d?.active_temp_residence ?? 0} / ${d?.active_temp_absence ?? 0}`
              }
            />
          </div>
          <div className="bm-kpi-item">
            <Statistic
              title={isKeToan ? t("Tỷ lệ thu hoàn thành") : t("Hồ sơ sắp hết hạn (≤ 7 ngày)")}
              value={
                isKeToan ? `${b?.collection_rate_pct ?? 0}%` : d?.expiring_soon_temp ?? 0
              }
            />
            {isKeToan && b && (
              <Progress percent={Number(b.collection_rate_pct)} showInfo={false}
                strokeColor="#087b70" aria-label={t("Tỷ lệ đã thu")} />
            )}
          </div>
        </div>
      )}

      {isToTruong && d && (
        <div className="bm-stats-grid">
          <div className="bm-stats-section">
            <Typography.Text strong>{t("Theo trạng thái cư trú")}</Typography.Text>
            {Object.entries(d.by_status).map(([key, count]) => (
              <div className="bm-stats-row" key={key}>
                <span>{RESIDENT_STATUS_LABELS[key]?.label ?? key}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>

          <div className="bm-stats-section">
            <Typography.Text strong>{t("Theo giới tính (đang cư trú)")}</Typography.Text>
            {Object.entries(d.by_gender).map(([key, count]) => (
              <div className="bm-stats-row" key={key}>
                <span>{GENDER_LABELS[key] ?? key}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>

          <div className="bm-stats-section">
            <Typography.Text strong>{t("Theo nhóm độ tuổi (đang cư trú)")}</Typography.Text>
            {Object.entries(d.by_age_group).map(([key, count]) => (
              <div className="bm-stats-row" key={key}>
                <span>{AGE_BUCKET_LABELS[key] ?? key}</span>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {isKeToan && b && (
        <div className="bm-billing-grid">
          <div>
            <Typography.Title level={2} style={{ fontSize: 16 }}>
              {t("Tình hình thu phí theo đợt")}
            </Typography.Title>
            <Table
              size="small" scroll={{ x: "max-content" }}
              rowKey="dot_thu_id"
              pagination={false}
              dataSource={b.by_period}
              columns={[
                { title: t("Đợt thu"), dataIndex: "ten_dot" },
                { title: t("Phải thu"), dataIndex: "phai_thu", align: "right", render: formatVND },
                { title: t("Đã thu"), dataIndex: "da_thu", align: "right", render: formatVND },
                { title: t("Còn lại"), dataIndex: "con_lai", align: "right", render: formatVND },
              ]}
            />
          </div>
          <div>
            <Typography.Title level={2} style={{ fontSize: 16 }}>
              {t("Hộ còn nợ nhiều nhất")}
            </Typography.Title>
            <Table
              size="small" scroll={{ x: "max-content" }}
              rowKey="ho_khau_id"
              pagination={false}
              dataSource={b.top_debtors}
              columns={[
                { title: t("Căn hộ"), dataIndex: "ma_can_ho" },
                { title: t("Còn nợ"), dataIndex: "con_lai", align: "right", render: formatVND },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
