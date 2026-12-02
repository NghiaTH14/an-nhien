import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Typography,
  Avatar,
  Modal,
  Form,
  Input,
  Select,
  Row,
  Col,
  Popconfirm,
  Descriptions,
} from 'antd';
import { PlusOutlined, UserOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { Staff } from '@/types';

const { Title, Text } = Typography;

export const StaffPage: React.FC = () => {
  const { staffList, addStaff, updateStaff, deactivateStaff } = useClinic();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingStaff, setViewingStaff] = useState<Staff | null>(null);
  const [form] = Form.useForm();

  const handleCreate = (values: any) => {
    const staff = {
      name: values.name,
      role: values.role,
      roleCode: values.roleCode,
      specialty: values.specialty,
      licenseNumber: values.licenseNumber || '-',
      phone: values.phone,
      email: values.email || '',
      status: (editingId ? values.status : 'ACTIVE') as Staff['status'],
    } as const;
    if (editingId) updateStaff(editingId, staff);
    else addStaff(staff);
    setIsModalOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  const openEdit = (staff: Staff) => {
    setEditingId(staff.id);
    form.setFieldsValue(staff);
    setIsModalOpen(true);
  };

  const columns: ColumnsType<Staff> = [
    {
      title: 'Nhân viên',
      key: 'name',
      render: (_, r) => (
        <Space>
          <Avatar style={{ backgroundColor: '#047857' }} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{r.name}</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Mã: {r.code}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Vai trò',
      dataIndex: 'roleCode',
      key: 'roleCode',
      render: (code) => {
        if (code === 'DOCTOR') return <Tag color="green">Bác sĩ YHCT</Tag>;
        if (code === 'PHARMACIST') return <Tag color="blue">Dược sĩ</Tag>;
        if (code === 'RECEPTIONIST') return <Tag color="orange">Lễ tân / Thu ngân</Tag>;
        return <Tag color="purple">Quản trị viên</Tag>;
      },
    },
    {
      title: 'Chức danh & Chuyên khoa',
      key: 'specialty',
      render: (_, r) => (
        <div>
          <div style={{ fontSize: 13, fontWeight: 500 }}>{r.role}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>{r.specialty || '-'}</div>
        </div>
      ),
    },
    {
      title: 'Liên hệ',
      key: 'contact',
      render: (_, r) => (
        <div>
          <div>📞 {r.phone}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>✉️ {r.email || '-'}</div>
        </div>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (val) =>
        val === 'ACTIVE' ? (
          <Tag color="success">Đang hoạt động</Tag>
        ) : (
          <Tag color="default">Tạm khóa</Tag>
        ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, r) => (
        <Space size="small">
          <Button size="small" icon={<EyeOutlined />} title="Xem chi tiết" aria-label={`Xem chi tiết nhân viên ${r.name}`} onClick={() => setViewingStaff(r)} />
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)}>Sửa</Button>
          {r.status === 'ACTIVE' && (
            <Popconfirm title="Ngừng hoạt động nhân viên này?" description="Hồ sơ và lịch sử liên quan vẫn được giữ lại." onConfirm={() => deactivateStaff(r.id)} okText="Xác nhận" cancelText="Hủy">
              <Button danger size="small" icon={<DeleteOutlined />} title="Ngừng hoạt động" aria-label={`Ngừng hoạt động nhân viên ${r.name}`} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#f1f5f9' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <Card
          bordered={false}
          style={{
            borderRadius: 16,
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #f1f5f9',
              paddingBottom: 16,
              marginBottom: 20,
            }}
          >
            <div>
              <Title level={4} style={{ margin: 0, color: '#0f172a' }}>
                Đội Ngũ Nhân Sự & Phân Quyền
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Quản lý danh sách y bác sĩ, dược sĩ kho thuốc, chứng chỉ hành nghề và tài khoản
              </Text>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalOpen(true)}
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Thêm nhân viên mới
            </Button>
          </div>

          <Table columns={columns} dataSource={staffList} rowKey="id" pagination={false} />
        </Card>
      </div>

      <Modal title="Chi tiết nhân viên" open={!!viewingStaff} onCancel={() => setViewingStaff(null)} footer={<Button onClick={() => setViewingStaff(null)}>Đóng</Button>}>
        {viewingStaff && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Mã nhân viên">{viewingStaff.code}</Descriptions.Item>
            <Descriptions.Item label="Họ và tên">{viewingStaff.name}</Descriptions.Item>
            <Descriptions.Item label="Vai trò">{viewingStaff.roleCode}</Descriptions.Item>
            <Descriptions.Item label="Chức danh">{viewingStaff.role}</Descriptions.Item>
            <Descriptions.Item label="Chuyên khoa">{viewingStaff.specialty || '-'}</Descriptions.Item>
            <Descriptions.Item label="Chứng chỉ hành nghề">{viewingStaff.licenseNumber && viewingStaff.licenseNumber !== '-' ? viewingStaff.licenseNumber : '-'}</Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">{viewingStaff.phone || '-'}</Descriptions.Item>
            <Descriptions.Item label="Email">{viewingStaff.email || '-'}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{viewingStaff.status === 'ACTIVE' ? 'Đang hoạt động' : 'Ngừng hoạt động'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Modal: Thêm nhân viên */}
      <Modal
        title={editingId ? 'Cập nhật nhân sự' : 'Thêm Nhân Sự Mới'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Họ và tên</span>}
            rules={[{ required: true, message: 'Nhập họ tên nhân viên' }]}
          >
            <Input placeholder="Ví dụ: Bs. Lê Thị Thu Cúc" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="roleCode"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Vai trò phân quyền</span>}
                initialValue="DOCTOR"
                rules={[{ required: true }]}
              >
                <Select
                  options={[
                    { value: 'DOCTOR', label: 'Bác sĩ YHCT / Lương y' },
                    { value: 'PHARMACIST', label: 'Dược sĩ phụ trách kho' },
                    { value: 'RECEPTIONIST', label: 'Lễ tân / Thu ngân' },
                    { value: 'ADMIN', label: 'Quản trị viên hệ thống' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="role"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Chức danh công việc</span>}
                initialValue="Bác sĩ điều trị"
                rules={[{ required: true }]}
              >
                <Input placeholder="Bác sĩ châm cứu..." />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="specialty" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Chuyên khoa</span>} initialValue="Y học Cổ truyền">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="licenseNumber" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Số chứng chỉ hành nghề (CCHN)</span>}>
                <Input placeholder="012345/BYT-CCHN" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Số điện thoại</span>}
                rules={[{ required: true, message: 'Nhập SĐT' }]}
              >
                <Input placeholder="0901..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="email" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Email liên hệ</span>}>
                <Input placeholder="bacsi@annhien.vn" />
              </Form.Item>
            </Col>
          </Row>

          {editingId && (
            <Form.Item name="status" label="Trạng thái">
              <Select options={[{ value: 'ACTIVE', label: 'Đang hoạt động' }, { value: 'INACTIVE', label: 'Ngừng hoạt động' }]} />
            </Form.Item>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Lưu nhân sự
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default StaffPage;
