import React from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Button, Space, Typography, Progress } from 'antd';
import {
  UsergroupAddOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  DollarCircleOutlined,
  ArrowUpOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface AppointmentRecord {
  key: string;
  code: string;
  patientName: string;
  phone: string;
  time: string;
  doctor: string;
  status: 'CHO_KHAM' | 'DANG_KHAM' | 'HOAN_THANH';
}

const mockAppointments: AppointmentRecord[] = [
  {
    key: '1',
    code: 'LH-202611-001',
    patientName: 'Trần Thị Mai',
    phone: '0912345678',
    time: '08:30',
    doctor: 'BS. Nguyễn Văn An',
    status: 'DANG_KHAM',
  },
  {
    key: '2',
    code: 'LH-202611-002',
    patientName: 'Lê Hoàng Nam',
    phone: '0987654321',
    time: '09:00',
    doctor: 'BS. Lê Thị Thu Cúc',
    status: 'CHO_KHAM',
  },
  {
    key: '3',
    code: 'LH-202611-003',
    patientName: 'Phạm Đức Minh',
    phone: '0903112233',
    time: '09:30',
    doctor: 'BS. Nguyễn Văn An',
    status: 'CHO_KHAM',
  },
];

const columns: ColumnsType<AppointmentRecord> = [
  {
    title: 'Mã hẹn',
    dataIndex: 'code',
    key: 'code',
    render: (code) => <Text strong>{code}</Text>,
  },
  {
    title: 'Bệnh nhân',
    dataIndex: 'patientName',
    key: 'patientName',
  },
  {
    title: 'Số điện thoại',
    dataIndex: 'phone',
    key: 'phone',
  },
  {
    title: 'Giờ khám',
    dataIndex: 'time',
    key: 'time',
  },
  {
    title: 'Bác sĩ phụ trách',
    dataIndex: 'doctor',
    key: 'doctor',
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    key: 'status',
    render: (status) => {
      if (status === 'DANG_KHAM') return <Tag color="processing">Đang khám</Tag>;
      if (status === 'CHO_KHAM') return <Tag color="warning">Chờ khám</Tag>;
      return <Tag color="success">Hoàn thành</Tag>;
    },
  },
  {
    title: 'Hành động',
    key: 'action',
    render: (_, record) => (
      <Space size="small">
        <Button size="small" type="primary" disabled={record.status === 'HOAN_THANH'}>
          Tiếp đón
        </Button>
      </Space>
    ),
  },
];

export const DashboardPage: React.FC = () => {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Bảng điều khiển phòng khám
          </Title>
          <Text type="secondary">
            Hệ thống quản lý phòng khám Y học Cổ truyền & Đa khoa An Nhiên
          </Text>
        </div>
        <Space>
          <Button type="primary" icon={<PlusOutlined />}>
            Đăng ký khám mới
          </Button>
        </Space>
      </div>

      {/* KPI Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Lịch hẹn hôm nay"
              value={24}
              prefix={<CalendarOutlined style={{ color: '#0e7490' }} />}
              suffix="lượt"
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              <ArrowUpOutlined style={{ color: '#10b981' }} /> Tăng 12% so với hôm qua
            </Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Bệnh nhân đang chờ"
              value={7}
              prefix={<UsergroupAddOutlined style={{ color: '#f59e0b' }} />}
              suffix="người"
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              3 người ở phòng chẩn trị số 1
            </Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Đơn thuốc cần bốc"
              value={15}
              prefix={<MedicineBoxOutlined style={{ color: '#8b5cf6' }} />}
              suffix="đơn"
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Đã hoàn tất bốc: 8/15
            </Text>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic
              title="Doanh thu tạm tính"
              value={18450000}
              precision={0}
              prefix={<DollarCircleOutlined style={{ color: '#10b981' }} />}
              suffix="₫"
            />
            <Text type="secondary" style={{ fontSize: 12 }}>
              Cập nhật lúc 20:30
            </Text>
          </Card>
        </Col>
      </Row>

      {/* Main Content Sections */}
      <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
        <Col xs={24} lg={16}>
          <Card
            title="Danh sách tiếp đón & khám bệnh trong ngày"
            bordered={false}
            extra={<a href="/appointments">Xem tất cả</a>}
          >
            <Table
              columns={columns}
              dataSource={mockAppointments}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Cảnh báo tồn kho Dược liệu" bordered={false} extra={<a href="/pharmacy">Kho</a>}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text strong>Đương Quy (Lô DQ-2026-01)</Text>
                <Text type="danger">Còn 2.5 kg</Text>
              </div>
              <Progress percent={25} status="exception" strokeColor="#ef4444" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text strong>Bạch Truật (Lô BT-2026-03)</Text>
                <Text type="warning">Còn 4.0 kg</Text>
              </div>
              <Progress percent={40} status="active" strokeColor="#f59e0b" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Text strong>Xuyên Khung (Lô XK-2026-02)</Text>
                <Text type="secondary">Còn 12.0 kg</Text>
              </div>
              <Progress percent={70} strokeColor="#10b981" />
            </div>

            <Button type="dashed" block style={{ marginTop: 8 }}>
              Tạo phiếu nhập kho dược liệu
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
