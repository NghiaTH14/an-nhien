import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Typography,
  Modal,
  Descriptions,
  Row,
  Col,
  Statistic,
} from 'antd';
import { PlusOutlined, EyeOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface PrescriptionItem {
  id: string;
  code: string;
  patientName: string;
  doctorName: string;
  packs: number; // số thang
  totalPrice: number;
  status: 'CHO_BOC' | 'DANG_BOC' | 'DA_BOC' | 'DA_GIAO';
  createdAt: string;
  items: {
    herbName: string;
    weightPerPack: number;
    totalWeight: number;
    unitPrice: number;
  }[];
}

const mockPrescriptions: PrescriptionItem[] = [
  {
    id: '1',
    code: 'DT-202611-001',
    patientName: 'Trần Thị Mai',
    doctorName: 'BS. Nguyễn Văn An',
    packs: 7,
    totalPrice: 560000,
    status: 'DANG_BOC',
    createdAt: '2026-11-29 09:10',
    items: [
      { herbName: 'Bạch Thược', weightPerPack: 12, totalWeight: 84, unitPrice: 450 },
      { herbName: 'Đương Quy', weightPerPack: 12, totalWeight: 84, unitPrice: 700 },
      { herbName: 'Bạch Truật', weightPerPack: 10, totalWeight: 70, unitPrice: 500 },
      { herbName: 'Phục Linh', weightPerPack: 10, totalWeight: 70, unitPrice: 400 },
      { herbName: 'Sài Hồ', weightPerPack: 10, totalWeight: 70, unitPrice: 650 },
      { herbName: 'Chích Cam Thảo', weightPerPack: 6, totalWeight: 42, unitPrice: 350 },
    ],
  },
  {
    id: '2',
    code: 'DT-202611-002',
    patientName: 'Lê Hoàng Nam',
    doctorName: 'BS. Lê Thị Thu Cúc',
    packs: 10,
    totalPrice: 850000,
    status: 'CHO_BOC',
    createdAt: '2026-11-29 09:40',
    items: [
      { herbName: 'Độc Hoạt', weightPerPack: 12, totalWeight: 120, unitPrice: 550 },
      { herbName: 'Tang Ký Sinh', weightPerPack: 16, totalWeight: 160, unitPrice: 400 },
      { herbName: 'Đỗ Trọng', weightPerPack: 12, totalWeight: 120, unitPrice: 600 },
      { herbName: 'Ngưu Tất', weightPerPack: 12, totalWeight: 120, unitPrice: 500 },
    ],
  },
];

export const PrescriptionsPage: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(mockPrescriptions);
  const [selectedItem, setSelectedItem] = useState<PrescriptionItem | null>(null);

  const handleUpdateStatus = (id: string, newStatus: PrescriptionItem['status']) => {
    setPrescriptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    if (selectedItem?.id === id) {
      setSelectedItem({ ...selectedItem, status: newStatus });
    }
  };

  const columns: ColumnsType<PrescriptionItem> = [
    {
      title: 'Mã đơn thuốc',
      dataIndex: 'code',
      key: 'code',
      render: (val) => <Text strong>{val}</Text>,
    },
    {
      title: 'Bệnh nhân',
      dataIndex: 'patientName',
      key: 'patientName',
    },
    {
      title: 'Bác sĩ kê đơn',
      dataIndex: 'doctorName',
      key: 'doctorName',
    },
    {
      title: 'Số thang',
      dataIndex: 'packs',
      key: 'packs',
      render: (val) => <Tag color="blue">{val} thang</Tag>,
    },
    {
      title: 'Tổng tiền (VNĐ)',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (val) => <Text strong>{val.toLocaleString('vi-VN')} ₫</Text>,
    },
    {
      title: 'Trạng thái bốc thuốc',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        if (status === 'CHO_BOC') return <Tag color="warning">Chờ bốc thuốc</Tag>;
        if (status === 'DANG_BOC') return <Tag color="processing">Đang bốc thuốc</Tag>;
        if (status === 'DA_BOC') return <Tag color="success">Đã bốc xong</Tag>;
        return <Tag color="default">Đã giao bệnh nhân</Tag>;
      },
    },
    {
      title: 'Thời gian kê',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setSelectedItem(record)}
          >
            Chi tiết
          </Button>
          {record.status === 'CHO_BOC' && (
            <Button
              size="small"
              type="primary"
              onClick={() => handleUpdateStatus(record.id, 'DANG_BOC')}
            >
              Nhận bốc
            </Button>
          )}
          {record.status === 'DANG_BOC' && (
            <Button
              size="small"
              type="primary"
              style={{ backgroundColor: '#10b981' }}
              icon={<CheckCircleOutlined />}
              onClick={() => handleUpdateStatus(record.id, 'DA_BOC')}
            >
              Hoàn tất bốc
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Quản Lý Kê Đơn & Bốc Thuốc
          </Title>
          <Text type="secondary">
            Kê đơn theo thang cổ phương, phiếu cân bốc dược liệu phòng sắc thuốc
          </Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />}>
          Kê đơn thuốc mới
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic title="Đơn cần bốc hôm nay" value={15} suffix="đơn" />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic title="Đang cân bốc" value={4} valueStyle={{ color: '#0e7490' }} suffix="đơn" />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic title="Đã bốc xong chờ giao" value={8} valueStyle={{ color: '#10b981' }} suffix="đơn" />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic title="Tổng thang thuốc đã bốc" value={98} suffix="thang" />
          </Card>
        </Col>
      </Row>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={prescriptions}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Prescription Detail Modal */}
      <Modal
        title={`Chi tiết đơn thuốc: ${selectedItem?.code || ''}`}
        open={!!selectedItem}
        onCancel={() => setSelectedItem(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedItem(null)}>
            Đóng
          </Button>,
          <Button key="print" type="default">
            In phiếu bốc thuốc
          </Button>,
        ]}
        width={750}
      >
        {selectedItem && (
          <div>
            <Descriptions size="small" bordered column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Bệnh nhân">{selectedItem.patientName}</Descriptions.Item>
              <Descriptions.Item label="Bác sĩ kê">{selectedItem.doctorName}</Descriptions.Item>
              <Descriptions.Item label="Số lượng thang">
                <Text strong>{selectedItem.packs} thang</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Tổng tiền">
                <Text strong style={{ color: '#0e7490' }}>
                  {selectedItem.totalPrice.toLocaleString('vi-VN')} ₫
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Hướng dẫn sắc">
                Sắc 3 chén nước lấy 1 chén, uống ấm sau ăn 30 phút. Sắc 2 nước/ngày.
              </Descriptions.Item>
            </Descriptions>

            <Title level={5}>Thành phần dược liệu mỗi thang thuốc:</Title>
            <Table
              dataSource={selectedItem.items}
              rowKey="herbName"
              pagination={false}
              size="small"
              columns={[
                { title: 'Tên dược liệu', dataIndex: 'herbName', key: 'herbName' },
                {
                  title: 'Khối lượng / thang (g)',
                  dataIndex: 'weightPerPack',
                  key: 'weightPerPack',
                  render: (val) => `${val} g`,
                },
                {
                  title: `Tổng lượng (${selectedItem.packs} thang)`,
                  dataIndex: 'totalWeight',
                  key: 'totalWeight',
                  render: (val) => <Text strong>{val} g</Text>,
                },
                {
                  title: 'Đơn giá (đ/g)',
                  dataIndex: 'unitPrice',
                  key: 'unitPrice',
                  render: (val) => `${val} ₫`,
                },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default PrescriptionsPage;
