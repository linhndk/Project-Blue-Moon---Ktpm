import { t, translateDetail } from "../../app/preferences";
import { EditOutlined, SplitCellsOutlined, SwapOutlined, UserAddOutlined } from "@ant-design/icons";
import { Button, Descriptions, Drawer, Space, Table, Tabs, Tag } from "antd";

import { RESIDENT_STATUS_LABELS, formatDateVN } from "../../shared/utils/format";
import type { HoKhauDetail, ResidentEditable } from "./residenceTypes";

interface Props {
  detail: HoKhauDetail | undefined;
  open: boolean;
  isToTruong: boolean;
  onClose: () => void;
  onOpenAddResident: () => void;
  onOpenChangeHead: () => void;
  onOpenSplit: () => void;
  onEditResident: (member: ResidentEditable) => void;
}

export function HouseholdDetailDrawer({
  detail,
  open,
  isToTruong,
  onClose,
  onOpenAddResident,
  onOpenChangeHead,
  onOpenSplit,
  onEditResident,
}: Props) {
  return (
    <Drawer
      title={t("Chi tiết Hộ khẩu {}", detail?.ma_ho_khau ?? "")}
      open={open}
      width={760}
      onClose={onClose}
      extra={
        isToTruong &&
        detail?.trang_thai === "HIEU_LUC" && (
          <Space>
            <Button type="primary" icon={<UserAddOutlined />} onClick={onOpenAddResident}>
              {t("Thêm nhân khẩu")}
            </Button>
            <Button icon={<SwapOutlined />} onClick={onOpenChangeHead}>
              {t("Đổi chủ hộ")}
            </Button>
            <Button icon={<SplitCellsOutlined />} onClick={onOpenSplit}>
              {t("Tách hộ")}
            </Button>
          </Space>
        )
      }
    >
      {detail && (
        <>
          <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
            <Descriptions.Item label={t("Mã hộ")}>{detail.ma_ho_khau}</Descriptions.Item>
            <Descriptions.Item label={t("Căn hộ")}>
              {detail.can_ho.ma_can_ho} {t("(Tầng")} {detail.can_ho.tang} – {detail.can_ho.dien_tich_m2} m²)
            </Descriptions.Item>
            <Descriptions.Item label={t("Ngày lập")}>{formatDateVN(detail.ngay_lap)}</Descriptions.Item>
            <Descriptions.Item label={t("Ghi chú")}>{detail.ghi_chu ?? "—"}</Descriptions.Item>
          </Descriptions>

          <Tabs
            items={[
              {
                key: "members",
                label: t("Nhân khẩu ({})", detail.nhan_khau.length),
                children: (
                  <Table
                    size="small"
                    rowKey="id"
                    pagination={false}
                    dataSource={detail.nhan_khau}
                    columns={[
                      { title: t("Họ tên"), dataIndex: "ho_ten" },
                      { title: t("Quan hệ"), dataIndex: "quan_he_chu_ho", render: (v) => v ? t(v) : "—" },
                      { title: t("Ngày sinh"), dataIndex: "ngay_sinh", render: formatDateVN },
                      { title: t("CCCD"), dataIndex: "so_cccd", render: (v) => v ?? "—" },
                      {
                        title: t("Trạng thái"),
                        dataIndex: "trang_thai",
                        render: (v: string) => {
                          const info = RESIDENT_STATUS_LABELS[v] ?? {
                            label: v,
                            color: "default",
                          };
                          return <Tag color={info.color}>{info.label}</Tag>;
                        },
                      },
                      ...(isToTruong
                        ? [
                            {
                              title: t("Thao tác"),
                              render: (_: unknown, m: ResidentEditable) => (
                                <Button
                                  size="small"
                                  icon={<EditOutlined />}
                                  onClick={() => onEditResident(m)}
                                >
                                  {t("Sửa")}
                                </Button>
                              ),
                            },
                          ]
                        : []),
                    ]}
                  />
                ),
              },
              {
                key: "history",
                label: t("Lịch sử biến động ({})", detail.lich_su.length),
                children: (
                  <Table
                    size="small"
                    rowKey="id"
                    pagination={false}
                    dataSource={detail.lich_su}
                    columns={[
                      { title: t("Thời điểm"), dataIndex: "thoi_diem", render: formatDateVN },
                      { title: t("Loại"), dataIndex: "loai_bien_dong", render: (v) => t(v) },
                      { title: t("Nội dung"), dataIndex: "noi_dung", render: (v) => translateDetail(v) },
                    ]}
                  />
                ),
              },
            ]}
          />
        </>
      )}
    </Drawer>
  );
}
