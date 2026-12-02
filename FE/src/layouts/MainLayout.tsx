import React, { useEffect } from 'react';
import { Layout, Menu, Avatar, Space, Tag, Button, Typography, Badge } from 'antd';
import type { MenuProps } from 'antd';
import {
  CalendarOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  MedicineBoxOutlined,
  ExperimentOutlined,
  DollarOutlined,
  PieChartOutlined,
  IdcardOutlined,
  SettingOutlined,
  ReadOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useClinic } from '@/context/ClinicContext';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

type MenuItem = Required<MenuProps>['items'][number];

export const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout, dispensingOrders, invoices, appointments } = useClinic();

  useEffect(() => {
    if (!currentUser) navigate('/login', { replace: true });
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const pendingDispense = dispensingOrders.filter((d) => d.status === 'CHO_BOC').length;
  const pendingInvoices = invoices.filter((i) => i.status === 'CHUA_THANH_TOAN').length;
  const waitingAppointments = appointments.filter((a) => a.status === 'CHO_KHAM').length;
  const isAdmin = currentUser.role === 'admin';

  const menuItems: MenuItem[] = [
    {
      type: 'group' as const,
      label: <span style={{ color: '#6ee7b7', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>TIẾP ĐÓN & KHÁM BỆNH</span>,
      children: [
        {
          key: '/appointments',
          icon: <CalendarOutlined style={{ fontSize: 15 }} />,
          label: (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Lịch hẹn</span>
              {waitingAppointments > 0 && (
                <Badge count={waitingAppointments} size="small" style={{ backgroundColor: '#f59e0b' }} />
              )}
            </div>
          ),
        },
        {
          key: '/patients',
          icon: <TeamOutlined style={{ fontSize: 15 }} />,
          label: 'Khám bệnh & Bệnh nhân',
        },
      ],
    },
    {
      type: 'group',
      label: <span style={{ color: '#6ee7b7', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>DƯỢC LIỆU & BỐC THUỐC</span>,
      children: [
        {
          key: '/dispensary',
          icon: <ExperimentOutlined style={{ fontSize: 15 }} />,
          label: (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Phòng Bốc & Sắc thuốc</span>
              {pendingDispense > 0 && (
                <Badge count={pendingDispense} size="small" style={{ backgroundColor: '#ef4444' }} />
              )}
            </div>
          ),
        },
      ],
    },
    {
      type: 'group',
      label: <span style={{ color: '#6ee7b7', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>TÀI CHÍNH & BÁO CÁO</span>,
      children: [
        {
          key: '/billing',
          icon: <DollarOutlined style={{ fontSize: 15 }} />,
          label: (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Thu ngân & Hóa đơn</span>
              {pendingInvoices > 0 && (
                <Badge count={pendingInvoices} size="small" style={{ backgroundColor: '#0284c7' }} />
              )}
            </div>
          ),
        },
      ],
    },
    ...(isAdmin ? [{
      type: 'group' as const,
      label: <span style={{ color: '#6ee7b7', fontSize: 11, fontWeight: 700, letterSpacing: '0.05em' }}>QUẢN TRỊ HỆ THỐNG</span>,
      children: [
        {
          key: '/staff',
          icon: <IdcardOutlined style={{ fontSize: 15 }} />,
          label: 'Quản lý nhân viên',
        },
        {
          key: '/procedures',
          icon: <ThunderboltOutlined style={{ fontSize: 15 }} />,
          label: 'Danh mục thủ thuật',
        },
        {
          key: '/preset-formulas',
          icon: <ReadOutlined style={{ fontSize: 15 }} />,
          label: 'Bài thuốc mẫu',
        },
        {
          key: '/inventory',
          icon: <MedicineBoxOutlined style={{ fontSize: 15 }} />,
          label: 'Quản lý kho Dược',
        },
        {
          key: '/reports',
          icon: <PieChartOutlined style={{ fontSize: 15 }} />,
          label: 'Báo cáo thống kê',
        },
        {
          key: '/settings',
          icon: <SettingOutlined style={{ fontSize: 15 }} />,
          label: 'Thiết lập & Nhật ký',
        },
      ],
    }] : []),
  ];

  const currentPath = location.pathname === '/' ? '/patients' : location.pathname;

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={260}
        theme="dark"
        style={{
          background: '#064e3b', // Deep emerald
          borderRight: '1px solid #065f46',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Brand Header */}
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: '#047857',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#a7f3d0',
                fontSize: 20,
              }}
            >
              🍃
            </div>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, letterSpacing: '0.04em' }}>
                AN NHIÊN Y QUÁN
              </div>
              <div style={{ color: '#a7f3d0', fontSize: 11, fontWeight: 500 }}>
                {currentUser?.role === 'doctor' ? 'Bác sĩ YHCT / Lương y' : 'Lễ tân / Thu ngân'}
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <div style={{ flex: 1, padding: '10px 0', overflowY: 'auto' }}>
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={[currentPath]}
              items={menuItems}
              onClick={({ key }) => navigate(key)}
              style={{
                backgroundColor: 'transparent',
                fontSize: 13,
                fontWeight: 500,
              }}
            />
          </div>

          {/* User Profile & Logout Footer */}
          <div
            style={{
              padding: '14px 20px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
            }}
          >
            <Space align="center">
              <Avatar
                style={{ backgroundColor: '#047857' }}
                icon={<UserOutlined />}
              />
              <div>
                <div style={{ color: '#ffffff', fontWeight: 600, fontSize: 12 }}>
                  {currentUser?.name || 'Bs. Trương Văn Hà'}
                </div>
                <div style={{ color: '#a7f3d0', fontSize: 11 }}>
                  {currentUser?.role === 'doctor' ? 'Phòng Chẩn Trị' : 'Quầy Tiếp Đón'}
                </div>
              </div>
            </Space>

            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={handleLogoutClick}
              title="Đăng xuất"
              style={{ color: '#fca5a5' }}
            />
          </div>
        </div>
      </Sider>

      <Layout style={{ backgroundColor: '#f1f5f9' }}>
        <Header
          style={{
            padding: '0 24px',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #e2e8f0',
            height: 56,
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Space>
            <Text strong style={{ fontSize: 14, color: '#064e3b' }}>
              Hệ Thống Quản Trị ERP Phòng Khám Y Học Cổ Truyền
            </Text>
            <Tag color="emerald" style={{ color: '#047857', backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' }}>
              Cơ sở An Nhiên
            </Tag>
          </Space>

          <Space size="middle">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Hôm nay: {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
            </Text>
          </Space>
        </Header>

        <Content
          style={{
            height: 'calc(100vh - 56px)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
