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
  QRCode,
  Input,
} from 'antd';
import {
  DollarOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { Invoice } from '@/types';

const { Title, Text } = Typography;

export const BillingPage: React.FC = () => {
  const { invoices, payInvoice } = useClinic();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [searchText, setSearchText] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'VIETQR' | 'POS'>('VIETQR');

  const handleConfirmPayment = () => {
    if (!selectedInvoice) return;
    payInvoice(selectedInvoice.id, paymentMethod);
    setSelectedInvoice(null);
  };

  const columns: ColumnsType<Invoice> = [
    {
      title: 'Mã Hóa Đơn',
      dataIndex: 'code',
      key: 'code',
      render: (val) => <Text strong style={{ color: '#064e3b' }}>{val}</Text>,
    },
    {
      title: 'Bệnh nhân',
      key: 'patient',
      render: (_, r) => (
        <div>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>{r.patientName}</span>
        </div>
      ),
    },
    {
      title: 'Tổng thanh toán',
      dataIndex: 'total',
      key: 'total',
      render: (val) => (
        <Text strong style={{ color: '#059669', fontSize: 14 }}>
          {Number(val ?? 0).toLocaleString()} ₫
        </Text>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status, r) => {
        if (status === 'CHUA_THANH_TOAN') return <Tag color="error">Chưa thanh toán</Tag>;
        if (status === 'DA_THANH_TOAN') {
          return (
            <Tag color="success">
              Đã thu ({r.paymentMethod === 'VIETQR' ? 'VietQR' : r.paymentMethod === 'POS' ? 'Thẻ POS' : 'Tiền mặt'})
            </Tag>
          );
        }
        return <Tag color="default">Đã hoàn tiền</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'act',
      render: (_, r) => (
        <Space size="small">
          <Button size="small" icon={<EyeOutlined />} title="Xem chi tiết hóa đơn" aria-label={`Xem chi tiết hóa đơn ${r.code}`} onClick={() => setViewingInvoice(r)} />
          {r.status === 'CHUA_THANH_TOAN' && (
            <Button
              type="primary"
              size="small"
              icon={<DollarOutlined />}
              onClick={() => setSelectedInvoice(r)}
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Thu tiền
            </Button>
          )}
          {r.status === 'DA_THANH_TOAN' && (
            <Button size="small" icon={<PrinterOutlined />}>In</Button>
          )}
        </Space>
      ),
    },
  ];

  const totalCollected = invoices
    .filter((i) => i.status === 'DA_THANH_TOAN')
    .reduce((sum, i) => sum + i.total, 0);

  const totalPending = invoices
    .filter((i) => i.status === 'CHUA_THANH_TOAN')
    .reduce((sum, i) => sum + i.total, 0);

  const search = searchText.trim().toLocaleLowerCase('vi-VN');
  const filteredInvoices = invoices.filter((invoice) =>
    invoice.code.toLocaleLowerCase('vi-VN').includes(search) ||
    invoice.patientName.toLocaleLowerCase('vi-VN').includes(search)
  );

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
                Thu Ngân & Hóa Đơn Viện Phí
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Tổng hợp chi phí khám bệnh, thủ thuật trị liệu, tiền thuốc thang và phương thức thanh toán
              </Text>
            </div>
          </div>

          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col xs={24} sm={8}>
              <Card bordered style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', borderRadius: 10 }}>
                <Statistic
                  title="Tổng thu thực tế trong ngày"
                  value={totalCollected}
                  suffix="₫"
                  valueStyle={{ color: '#047857' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered style={{ backgroundColor: '#fff1f2', borderColor: '#fecdd3', borderRadius: 10 }}>
                <Statistic
                  title="Chưa thanh toán (Chờ thu)"
                  value={totalPending}
                  suffix="₫"
                  valueStyle={{ color: '#ef4444' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderRadius: 10 }}>
                <Statistic
                  title="Tổng số hóa đơn"
                  value={invoices.length}
                  suffix="hóa đơn"
                  valueStyle={{ color: '#1d4ed8' }}
                />
              </Card>
            </Col>
          </Row>

          <Input
            prefix={<SearchOutlined />}
            placeholder="Tìm theo mã hóa đơn hoặc tên bệnh nhân"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            allowClear
            style={{ maxWidth: 380, marginBottom: 16 }}
            aria-label="Tìm hóa đơn"
          />
          <Table
            columns={columns}
            dataSource={filteredInvoices}
            rowKey="id"
            pagination={{ pageSize: 8 }}
          />
        </Card>
      </div>

      <Modal title={`Chi tiết hóa đơn ${viewingInvoice?.code || ''}`} open={!!viewingInvoice} onCancel={() => setViewingInvoice(null)} footer={<Button onClick={() => setViewingInvoice(null)}>Đóng</Button>}>
        {viewingInvoice && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Bệnh nhân">{viewingInvoice.patientName}</Descriptions.Item>
            <Descriptions.Item label="Bác sĩ">{viewingInvoice.doctorName || '-'}</Descriptions.Item>
            <Descriptions.Item label="Ngày tạo">{viewingInvoice.createdAt || '-'}</Descriptions.Item>
            <Descriptions.Item label="Tiền khám">{Number(viewingInvoice.examFee ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Tiền thủ thuật">{Number(viewingInvoice.procedureFee ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Tiền thuốc thang">{Number(viewingInvoice.medicineFee ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Giảm giá">{Number(viewingInvoice.discount ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Tổng thanh toán"><Text strong>{Number(viewingInvoice.total ?? 0).toLocaleString()} ₫</Text></Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{viewingInvoice.status === 'DA_THANH_TOAN' ? 'Đã thanh toán' : viewingInvoice.status === 'CHUA_THANH_TOAN' ? 'Chưa thanh toán' : 'Đã hoàn tiền'}</Descriptions.Item>
            {viewingInvoice.paymentMethod && <Descriptions.Item label="Phương thức thanh toán">{viewingInvoice.paymentMethod === 'VIETQR' ? 'VietQR' : viewingInvoice.paymentMethod === 'POS' ? 'Thẻ POS' : 'Tiền mặt'}</Descriptions.Item>}
            {viewingInvoice.paidAt && <Descriptions.Item label="Thời gian thanh toán">{viewingInvoice.paidAt}</Descriptions.Item>}
          </Descriptions>
        )}
      </Modal>

      {/* Modal: Xác nhận thanh toán & VietQR */}
      <Modal
        title={`Xác Nhận Thu Tiền Viện Phí: ${selectedInvoice?.code || ''}`}
        open={!!selectedInvoice}
        onCancel={() => setSelectedInvoice(null)}
        footer={[
          <Button key="cancel" onClick={() => setSelectedInvoice(null)}>
            Hủy
          </Button>,
          <Button
            key="confirm"
            type="primary"
            icon={<CheckCircleOutlined />}
            onClick={handleConfirmPayment}
            style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
          >
            Xác nhận đã nhận tiền
          </Button>,
        ]}
        width={650}
      >
        {selectedInvoice && (
          <div>
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Bệnh nhân">
                <b>{selectedInvoice.patientName}</b>
              </Descriptions.Item>
              <Descriptions.Item label="Tiền khám">
                {Number(selectedInvoice.examFee ?? 0).toLocaleString()} ₫
              </Descriptions.Item>
              <Descriptions.Item label="Tiền thủ thuật">
                {Number(selectedInvoice.procedureFee ?? 0).toLocaleString()} ₫
              </Descriptions.Item>
              <Descriptions.Item label="Tiền thuốc thang">
                {Number(selectedInvoice.medicineFee ?? 0).toLocaleString()} ₫
              </Descriptions.Item>
              <Descriptions.Item label="Tổng số tiền cần thu">
                <Text strong style={{ fontSize: 18, color: '#059669' }}>
                  {Number(selectedInvoice.total ?? 0).toLocaleString()} ₫
                </Text>
              </Descriptions.Item>
            </Descriptions>

            <div style={{ marginBottom: 12 }}>
              <Text strong>Hình thức thanh toán:</Text>
            </div>
            <Radio.Group
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={{ width: '100%', marginBottom: 16 }}
            >
              <Space direction="vertical">
                <Radio value="VIETQR">
                  <b>Chuyển khoản VietQR</b> (Tự động đối soát ngân hàng)
                </Radio>
                <Radio value="CASH">Tiền mặt tại quầy thu ngân</Radio>
                <Radio value="POS">Quẹt thẻ ngân hàng qua máy POS</Radio>
              </Space>
            </Radio.Group>

            {paymentMethod === 'VIETQR' && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  backgroundColor: '#f8fafc',
                  padding: 16,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                }}
              >
                <QRCode
                  value={`2|99|0905123456|PHONG KHAM AN NHIEN|lienhe@annhien.vn|0|0|${selectedInvoice.total}|Thanh toan vien phi ${selectedInvoice.code}`}
                  size={120}
                />
                <div>
                  <div style={{ fontWeight: 700, color: '#064e3b' }}>
                    Quét mã VietQR để thanh toán:
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                    Ngân hàng: <b>Vietcombank (VCB)</b>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569' }}>
                    Số tài khoản: <b>10188998899</b>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569' }}>
                    Nội dung: <b>{selectedInvoice.code}</b>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BillingPage;
