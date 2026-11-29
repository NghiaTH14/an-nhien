import React, { useState } from 'react';
import { Card, Form, Input, Select, Button, Typography, Space } from 'antd';
import { UserOutlined, LockOutlined, CheckCircleFilled } from '@ant-design/icons';
import { useClinic } from '@/context/ClinicContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

export const LoginPage: React.FC = () => {
  const { login } = useClinic();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (values: any) => {
    setLoading(true);
    setTimeout(() => {
      login(values.username || 'bs.ha', values.role || 'doctor');
      setLoading(false);
      navigate('/');
    }, 400);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #064e3b 0%, #134e4a 50%, #0f172a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <Card
        bordered={false}
        style={{
          width: '100%',
          maxWidth: 440,
          borderRadius: 20,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
          border: '1px solid #d1fae5',
          padding: '12px 8px',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: '#d1fae5',
              color: '#047857',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              marginBottom: 12,
              boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
            }}
          >
            🍃
          </div>
          <Title level={3} style={{ margin: 0, color: '#064e3b', fontWeight: 700, letterSpacing: '0.03em' }}>
            AN NHIÊN Y QUÁN
          </Title>
          <Text
            style={{
              fontSize: 11,
              color: '#059669',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Hệ Thống Quản Lý Khám Chữa Bệnh YHCT
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            username: 'bs.ha',
            password: '123',
            role: 'doctor',
          }}
          onFinish={handleSubmit}
        >
          <Form.Item
            name="username"
            label={<span style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Tài khoản đăng nhập</span>}
            rules={[{ required: true, message: 'Nhập tên đăng nhập' }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#94a3b8' }} />}
              size="large"
              placeholder="Nhập tên đăng nhập..."
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Mật khẩu</span>}
            rules={[{ required: true, message: 'Nhập mật khẩu' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
              size="large"
              placeholder="••••••••"
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            name="role"
            label={<span style={{ fontSize: 12, fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Vai trò phân quyền</span>}
          >
            <Select
              size="large"
              style={{ width: '100%' }}
              options={[
                { value: 'doctor', label: 'Bác sĩ YHCT / Lương y' },
                { value: 'receptionist', label: 'Lễ tân / Thu ngân' },
              ]}
            />
          </Form.Item>

          <div
            style={{
              backgroundColor: '#ecfdf5',
              border: '1px solid #a7f3d0',
              borderRadius: 8,
              padding: '10px 14px',
              marginBottom: 20,
              fontSize: 12,
              color: '#065f46',
            }}
          >
            <Space align="start">
              <CheckCircleFilled style={{ color: '#059669', marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Hướng dẫn:</div>
                <div>Nhấn trực tiếp nút bên dưới để vào hệ thống thử nghiệm.</div>
              </div>
            </Space>
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            style={{
              backgroundColor: '#047857',
              borderColor: '#047857',
              height: 44,
              fontSize: 14,
              fontWeight: 600,
              borderRadius: 8,
              boxShadow: '0 4px 6px -1px rgba(4, 120, 87, 0.4)',
            }}
          >
            Đăng Nhập Hệ Thống
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
