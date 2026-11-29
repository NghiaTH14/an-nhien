import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Typography,
  Row,
  Col,
  Statistic,
  Modal,
  Descriptions,
  Radio,
  message,
} from 'antd';
import { DollarOutlined, PrinterOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

interface InvoiceItem {
  id: string;
  code: string;
  patientName: string;
  doctorName: string;
  examFee: number;
  medFee: number;
  discount: number;
  total: number;
  status: 'CHUA_THANH_TOAN' | 'DA_THANH_TOAN' | 'HOAN_TIEN';
  createdAt: string;
}

const mockInvoices: InvoiceItem[] = [
  {
    id: '1',
    code: 'HD-202611-001',
    patientName: 'Trần Thị Mai',
    doctorName: 'BS. Nguyễn Văn An',
    examFee: 150000,
    medFee: 560000,
    discount: 0,
    total: 710000,
    status: 'CHUA_THANH_TOAN',
    createdAt: '2026-11-29 09:25',
  },
  {
    id: '2',
    code: 'HD-202611-002',
    patientName: 'Lê Hoàng Nam',
    doctorName: 'BS. Lê Thị Thu Cúc',
    examFee: 150000,
    medFee: 850000,
    discount: 50000,
    total: 950000,
    status: 'DA_THANH_TOAN',
    createdAt: '2026-11-29 09:55',
  },
  {
    id: '3',
    code: 'HD-202611-003',
    patientName: 'Phạm Đức Minh',
    doctorName: 'BS. Nguyễn Văn An',
    examFee: 150000,
    medFee: 420000,
    discount: 0,
    total: 570000,
    status: 'DA_THANH_TOAN',
    createdAt: '2026-11-29 10:15',
  },
];

export const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<InvoiceItem[]>(mockInvoices);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER' | 'QR'>('TRANSFER');

  const handlePay = () => {
    if (!selectedInvoice) return;
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === selectedInvoice.id ? { ...inv, status: 'DA_THANH_TOAN' } : inv
      )
    );
    message.success(`Thanh toán thành công hóa đơn ${selectedInvoice.code}`);
    setSelectedInvoice(null);
  };

  const columns: ColumnsType<InvoiceItem> = [
    {
      title: 'Mã hóa đơn',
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
      title: 'Tiền khám (VNĐ)',
      dataIndex: 'examFee',
      key: 'examFee',
      render: (val) => `${val.toLocaleString()} ₫`,
    },
    {
      title: 'Tiền thuốc (VNĐ)',
      dataIndex: 'medFee',
      key: 'medFee',
      render: (val) => `${val.toLocaleString()} ₫`,
    },
    {
      title: 'Tổng thanh toán',
      dataIndex: 'total',
      key: 'total',
      render: (val) => (
        <Text strong style={{ color: '#0e7490' }}>
          {val.toLocaleString()} ₫
        </Text>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        if (status === 'CHUA_THANH_TOAN') {
          return <Tag color="error">Chưa thanh toán</Tag>;
        }
        if (status === 'DA_THANH_TOAN') {
          return <Tag color="success">Đã thanh toán</Tag>;
        }
        return <Tag color="default">Hoàn tiền</Tag>;
      },
    },
    {
      title: 'Thời gian lập',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          {record.status === 'CHUA_THANH_TOAN' ? (
            <Button
              type="primary"
              size="small"
              icon={<DollarOutlined />}
              onClick={() => setSelectedInvoice(record)}
            >
              Thu tiền
            </Button>
          ) : (
            <Button size="small" icon={<PrinterOutlined />}>
              In phiếu thu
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
            Thu Ngân & Hóa Đơn Viện Phí
          </Title>
          <Text type="secondary">Thu phí khám, tiền thuốc thang đông y, quản lý giao dịch</Text>
        </div>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title="Tổng thu trong ngày"
              value={1520000}
              suffix="₫"
              valueStyle={{ color: '#10b981' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic
              title="Chờ thanh toán"
              value={710000}
              suffix="₫"
              valueStyle={{ color: '#ef4444' }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <Statistic title="Số lượt giao dịch" value={3} suffix="hóa đơn" />
          </Card>
        </Col>
      </Row>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={invoices}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Payment Modal */}
      <Modal
        title={`Xác nhận thanh toán: ${selectedInvoice?.code || ''}`}
        open={!!selectedInvoice}
        onCancel={() => setSelectedInvoice(null)}
        onOk={handlePay}
        okText="Xác nhận đã nhận tiền"
        cancelText="Đóng"
      >
        {selectedInvoice && (
          <div>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Bệnh nhân">{selectedInvoice.patientName}</Descriptions.Item>
              <Descriptions.Item label="Tiền công khám">
                {selectedInvoice.examFee.toLocaleString()} ₫
              </Descriptions.Item>
              <Descriptions.Item label="Tiền thuốc thang">
                {selectedInvoice.medFee.toLocaleString()} ₫
              </Descriptions.Item>
              <Descriptions.Item label="Tổng số tiền cần thu">
                <Text strong style={{ fontSize: 18, color: '#0e7490' }}>
                  {selectedInvoice.total.toLocaleString()} ₫
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginBottom: 12 }}>
              <Text strong>Hình thức thanh toán:</Text>
            </div>
            <Radio.Group
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ width: '100%' }}
            >
              <Space direction="vertical">
                <Radio value="CASH">Tiền mặt tại quầy</Radio>
                <Radio value="TRANSFER">Chuyển khoản ngân hàng (VietQR)</Radio>
                <Radio value="QR">Quẹt thẻ POS / Thẻ y tế</Radio>
              </Space>
            </Radio.Group>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InvoicesPage;
