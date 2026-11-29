import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Select,
  DatePicker,
  Row,
  Col,
  Typography,
  Modal,
  Form,
  Input,
} from 'antd';
import { PlusOutlined, UserAddOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { Appointment } from '@/types';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

export const AppointmentsPage: React.FC = () => {
  const { appointments, addAppointment, checkInAppointment, staffList } = useClinic();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterDoctor, setFilterDoctor] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const handleCreate = (values: any) => {
    const selectedDoctor = staffList.find((s) => s.id === values.doctorId);
    addAppointment({
      patientName: values.patientName,
      phone: values.phone,
      doctorId: values.doctorId,
      doctorName: selectedDoctor?.name || 'Bs. Trương Văn Hà',
      date: values.date ? values.date.format('YYYY-MM-DD') : new Date().toISOString().split('T')[0],
      time: values.time || '09:00',
      reason: values.reason || '',
    });
    setIsModalOpen(false);
    form.resetFields();
  };

  const handleCheckInAndExamine = (appointment: Appointment) => {
    checkInAppointment(appointment.id);
    navigate('/patients');
  };

  const filteredAppointments = appointments.filter((app) => {
    const matchDoc = filterDoctor === 'all' || app.doctorId === filterDoctor;
    const matchStatus = filterStatus === 'all' || app.status === filterStatus;
    return matchDoc && matchStatus;
  });

  const columns: ColumnsType<Appointment> = [
    {
      title: 'Mã hẹn',
      dataIndex: 'code',
      key: 'code',
      render: (val) => <Text strong style={{ color: '#064e3b' }}>{val}</Text>,
    },
    {
      title: 'Bệnh nhân',
      key: 'patient',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{r.patientName}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>📞 {r.phone}</div>
        </div>
      ),
    },
    {
      title: 'Bác sĩ phụ trách',
      dataIndex: 'doctorName',
      key: 'doctorName',
      render: (val) => <Tag color="emerald" style={{ color: '#047857', backgroundColor: '#ecfdf5', borderColor: '#a7f3d0' }}>{val}</Tag>,
    },
    {
      title: 'Ngày & Giờ hẹn',
      key: 'datetime',
      render: (_, r) => (
        <div>
          <Text strong>{r.time}</Text>
          <div style={{ fontSize: 11, color: '#64748b' }}>{r.date}</div>
        </div>
      ),
    },
    {
      title: 'Lý do khám',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        if (status === 'CHO_KHAM') return <Tag color="warning">🟡 Chờ khám</Tag>;
        if (status === 'DANG_KHAM') return <Tag color="processing">🟢 Đang khám</Tag>;
        if (status === 'HOAN_THANH') return <Tag color="success">⚪ Hoàn thành</Tag>;
        return <Tag color="default">Đã hủy</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'act',
      render: (_, r) => (
        <Space size="small">
          {r.status === 'CHO_KHAM' && (
            <Button
              type="primary"
              size="small"
              icon={<UserAddOutlined />}
              onClick={() => handleCheckInAndExamine(r)}
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Tiếp đón & Vào khám
            </Button>
          )}
          {r.status === 'DANG_KHAM' && (
            <Button
              size="small"
              type="default"
              icon={<CheckCircleOutlined />}
              onClick={() => navigate('/patients')}
            >
              Xem phòng khám
            </Button>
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
                Quản Lý Lịch Hẹn & Tiếp Đón (lich_hen)
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Điều phối hàng chờ khám bệnh nhân và tiếp đón vào buồng chẩn trị
              </Text>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalOpen(true)}
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Đặt lịch hẹn khám mới
            </Button>
          </div>

          {/* Filters */}
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={8}>
              <Select
                value={filterDoctor}
                onChange={setFilterDoctor}
                style={{ width: '100%' }}
                options={[
                  { value: 'all', label: 'Tất cả bác sĩ' },
                  ...staffList.filter(s => s.roleCode === 'DOCTOR').map(d => ({ value: d.id, label: d.name })),
                ]}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Select
                value={filterStatus}
                onChange={setFilterStatus}
                style={{ width: '100%' }}
                options={[
                  { value: 'all', label: 'Tất cả trạng thái' },
                  { value: 'CHO_KHAM', label: 'Chờ khám' },
                  { value: 'DANG_KHAM', label: 'Đang khám' },
                  { value: 'HOAN_THANH', label: 'Hoàn thành' },
                ]}
              />
            </Col>
          </Row>

          <Table
            columns={columns}
            dataSource={filteredAppointments}
            rowKey="id"
            pagination={{ pageSize: 8 }}
          />
        </Card>
      </div>

      {/* Modal: Đặt lịch hẹn mới */}
      <Modal
        title="Đặt Lịch Hẹn Khám Mới"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={540}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Row gutter={16}>
            <Col span={14}>
              <Form.Item
                name="patientName"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Tên bệnh nhân</span>}
                rules={[{ required: true, message: 'Nhập tên bệnh nhân' }]}
              >
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
            </Col>
            <Col span={10}>
              <Form.Item
                name="phone"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Số điện thoại</span>}
                rules={[{ required: true, message: 'Nhập số điện thoại' }]}
              >
                <Input placeholder="0905..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="doctorId"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Bác sĩ phụ trách khám</span>}
            initialValue="NV01"
            rules={[{ required: true }]}
          >
            <Select
              options={staffList.filter(s => s.roleCode === 'DOCTOR').map(d => ({ value: d.id, label: `${d.name} (${d.specialty})` }))}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="date"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Ngày hẹn</span>}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="time"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Giờ hẹn</span>}
                initialValue="09:00"
              >
                <Select
                  options={[
                    { value: '08:00', label: '08:00 Sáng' },
                    { value: '08:30', label: '08:30 Sáng' },
                    { value: '09:00', label: '09:00 Sáng' },
                    { value: '09:30', label: '09:30 Sáng' },
                    { value: '10:00', label: '10:00 Sáng' },
                    { value: '14:00', label: '14:00 Chiều' },
                    { value: '15:00', label: '15:00 Chiều' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="reason"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Lý do khám / Triệu chứng</span>}
          >
            <Input.TextArea rows={2} placeholder="Đau mỏi cổ gáy, tái khám, bắt mạch kê đơn..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Lưu lịch hẹn
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AppointmentsPage;
