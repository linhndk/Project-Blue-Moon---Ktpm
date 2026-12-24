import {
  DownOutlined,
  MenuOutlined,
  MoonFilled,
  AuditOutlined,
  DashboardOutlined,
  HomeOutlined,
  KeyOutlined,
  LogoutOutlined,
  TeamOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { Button, Form, Input, Layout, Menu, Modal, Drawer, Dropdown, Grid, Tag, message } from "antd";
import axios from "axios";
import { useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { apiClient } from "../../app/apiClient";
import { useAuth } from "../../app/authContext";
import { useSystemConfig } from "../api/systemConfig";
import { ROLE_LABELS } from "../utils/format";

const { Header, Sider, Content } = Layout;

export function AppLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const sysCfg = useSystemConfig();
  const desktop = Grid.useBreakpoint().lg;
  const [menuOpen, setMenuOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdForm] = Form.useForm();

  const items = [
    { key: "/", icon: <DashboardOutlined />, label: "Tổng quan" },
    ...(user?.vai_tro === "TO_TRUONG" || user?.vai_tro === "KE_TOAN"
      ? [{ key: "/ho-khau", icon: <HomeOutlined />, label: "Hộ khẩu & Căn hộ" }]
      : []),
    ...(user?.vai_tro === "TO_TRUONG"
      ? [{ key: "/tam-tru-vang", icon: <TeamOutlined />, label: "Tạm trú / Tạm vắng" }]
      : []),
    ...(user?.vai_tro === "KE_TOAN"
      ? [{ key: "/thu-phi", icon: <WalletOutlined />, label: "Thu phí & Phiếu thu" }]
      : []),
    ...(user?.vai_tro === "ADMIN"
      ? [{ key: "/quan-tri", icon: <AuditOutlined />, label: "Quản trị Hệ thống" }]
      : []),
  ];

  const roleBadge = user ? ROLE_LABELS[user.vai_tro] ?? { text: user.vai_tro, color: "default" } : null;

  const handleChangePassword = async (values: { old_password: string; new_password: string }) => {
    try {
      await apiClient.post("/auth/change-password", values);
      message.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
      setPwdOpen(false);
      pwdForm.resetFields();
      await logout();
      navigate("/login");
    } catch (err) {
      const detail = axios.isAxiosError(err) ? err.response?.data?.detail : null;
      message.error(detail ? String(detail) : "Không thể đổi mật khẩu.");
    }
  };

  const navigation = (
    <nav aria-label="Điều hướng chính">
      <div className="bm-brand"><MoonFilled />{sysCfg.building_name}</div>
      <Menu
        className="bm-sider-menu"
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={items}
        onClick={({ key }) => {
          setMenuOpen(false);
          navigate(key);
        }}
      />
    </nav>
  );

  return (
    <Layout className="bm-shell">
      {desktop ? (
        <Sider width={240}>{navigation}</Sider>
      ) : (
        <Drawer
          title="Menu"
          placement="left"
          width="min(85vw, 300px)"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          styles={{ body: { padding: 0, background: "#112e49" } }}
        >
          {navigation}
        </Drawer>
      )}
      <Layout>
        <Header className="bm-header">
          {!desktop && (
            <Button type="text" aria-label="Mở menu" icon={<MenuOutlined />} onClick={() => setMenuOpen(true)} />
          )}
          <span className="bm-subtitle">{desktop ? sysCfg.app_subtitle : sysCfg.building_name}</span>
          {user && (
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  { key: "password", icon: <KeyOutlined />, label: "Đổi mật khẩu" },
                  { key: "logout", icon: <LogoutOutlined />, label: "Đăng xuất", danger: true },
                ],
                onClick: async ({ key }) => {
                  if (key === "password") return setPwdOpen(true);
                  await logout();
                  navigate("/login");
                },
              }}
            >
              <Button type="text" className="bm-account">
                <span className="bm-name">{user.ho_ten}</span>
                {roleBadge && <Tag color={roleBadge.color}>{roleBadge.text}</Tag>}
                <DownOutlined />
              </Button>
            </Dropdown>
          )}
        </Header>
        <Content className="bm-content">
          {children}
        </Content>
      </Layout>

      <Modal
        title="Đổi mật khẩu"
        open={pwdOpen}
        onCancel={() => setPwdOpen(false)}
        onOk={() => pwdForm.submit()}
        okText="Xác nhận đổi"
        cancelText="Hủy"
      >
        <Form form={pwdForm} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            label="Mật khẩu hiện tại"
            name="old_password"
            rules={[{ required: true, message: "Nhập mật khẩu hiện tại." }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            label="Mật khẩu mới (>= 8 ký tự, gồm chữ hoa, thường, số)"
            name="new_password"
            rules={[{ required: true, min: 8, message: "Tối thiểu 8 ký tự." }]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
