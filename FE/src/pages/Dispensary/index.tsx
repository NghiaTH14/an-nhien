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
  Checkbox,
  Row,
  Col,
  Statistic,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  PrinterOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { DispensingOrder } from '@/types';

const { Title, Text } = Typography;

export const DispensaryPage: React.FC = () => {
  const { dispensingOrders, updateDispensingStatus, toggleDispensingItemCheck } = useClinic();
  const [selectedOrder, setSelectedOrder] = useState<DispensingOrder | null>(null);

  const handlePrintLabel = () => {
    message.success('Đã gửi lệnh in tem phiếu bốc thuốc và hướng dẫn sắc thuốc');
  };

  const columns: ColumnsType<DispensingOrder> = [
    {
      title: 'Mã Phiếu Bốc',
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
          <span style={{ fontSize: 11, color: '#64748b', marginLeft: 6 }}>({r.patientId})</span>
        </div>
      ),
    },
    {
      title: 'Bác sĩ kê đơn',
      dataIndex: 'doctorName',
      key: 'doctorName',
    },
    {
      title: 'Số thang thuốc',
      dataIndex: 'packs',
      key: 'packs',
      render: (val) => <Tag color="blue" style={{ fontWeight: 600 }}>{val} thang</Tag>,
    },
    {
      title: 'Tổng khối lượng',
      dataIndex: 'totalGrams',
      key: 'totalGrams',
      render: (val) => `${val} gam`,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        if (status === 'CHO_BOC') return <Tag color="warning">🟡 Chờ cân bốc</Tag>;
        if (status === 'DANG_BOC') return <Tag color="processing">🟢 Đang cân thuốc</Tag>;
        if (status === 'DA_BOC') return <Tag color="success">🔵 Đã bốc xong</Tag>;
        return <Tag color="default">⚪ Đã giao bệnh nhân</Tag>;
      },
    },
    {
      title: 'Thời gian kê',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Thao tác',
      key: 'act',
      render: (_, r) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => setSelectedOrder(r)}
          >
            Chi tiết
          </Button>
          {r.status === 'CHO_BOC' && (
            <Button
              type="primary"
              size="small"
              onClick={() => updateDispensingStatus(r.id, 'DANG_BOC')}
              style={{ backgroundColor: '#059669', borderColor: '#059669' }}
            >
              Nhận bốc
            </Button>
          )}
          {r.status === 'DANG_BOC' && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => updateDispensingStatus(r.id, 'DA_BOC')}
              style={{ backgroundColor: '#10b981', borderColor: '#10b981' }}
            >
              Hoàn tất bốc
            </Button>
          )}
          {r.status === 'DA_BOC' && (
            <Button
              size="small"
              onClick={() => updateDispensingStatus(r.id, 'DA_GIAO')}
            >
              Giao thuốc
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
                Phòng Bốc Thuốc & Sắc Thuốc Đông Y (phieu_boc_thuoc)
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Quy trình cân bốc dược liệu, kiểm tra thang thuốc và in nhãn hướng dẫn sắc
              </Text>
            </div>
          </div>

          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a', borderRadius: 10 }}>
                <Statistic
                  title="Chờ bốc thuốc"
                  value={dispensingOrders.filter((d) => d.status === 'CHO_BOC').length}
                  valueStyle={{ color: '#b45309' }}
                  suffix="đơn"
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', borderRadius: 10 }}>
                <Statistic
                  title="Đang cân bốc"
                  value={dispensingOrders.filter((d) => d.status === 'DANG_BOC').length}
                  valueStyle={{ color: '#047857' }}
                  suffix="đơn"
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderRadius: 10 }}>
                <Statistic
                  title="Đã bốc xong chờ giao"
                  value={dispensingOrders.filter((d) => d.status === 'DA_BOC').length}
                  valueStyle={{ color: '#1d4ed8' }}
                  suffix="đơn"
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', borderRadius: 10 }}>
                <Statistic
                  title="Tổng thang thuốc trong ngày"
                  value={dispensingOrders.reduce((acc, d) => acc + d.packs, 0)}
                  suffix="thang"
                />
              </Card>
            </Col>
          </Row>

          <Table
            columns={columns}
            dataSource={dispensingOrders}
            rowKey="id"
            pagination={{ pageSize: 8 }}
          />
        </Card>
      </div>

      {/* Modal: Chi tiết phiếu bốc thuốc */}
      <Modal
        title={`Phiếu Cân Bốc Thuốc Thang: ${selectedOrder?.code || ''}`}
        open={!!selectedOrder}
        onCancel={() => setSelectedOrder(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedOrder(null)}>
            Đóng
          </Button>,
          <Button key="print" icon={<PrinterOutlined />} onClick={handlePrintLabel}>
            In nhãn thang & hướng dẫn sắc
          </Button>,
          selectedOrder?.status === 'CHO_BOC' && (
            <Button
              key="start"
              type="primary"
              onClick={() => {
                if (selectedOrder) {
                  updateDispensingStatus(selectedOrder.id, 'DANG_BOC');
                  setSelectedOrder({ ...selectedOrder, status: 'DANG_BOC' });
                }
              }}
              style={{ backgroundColor: '#059669', borderColor: '#059669' }}
            >
              Nhận cân bốc
            </Button>
          ),
          selectedOrder?.status === 'DANG_BOC' && (
            <Button
              key="complete"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                if (selectedOrder) {
                  updateDispensingStatus(selectedOrder.id, 'DA_BOC');
                  setSelectedOrder({ ...selectedOrder, status: 'DA_BOC' });
                }
              }}
              style={{ backgroundColor: '#10b981', borderColor: '#10b981' }}
            >
              Hoàn tất bốc thuốc
            </Button>
          ),
        ]}
        width={720}
      >
        {selectedOrder && (
          <div>
            <Descriptions bordered size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Bệnh nhân">
                <b>{selectedOrder.patientName}</b> ({selectedOrder.patientId})
              </Descriptions.Item>
              <Descriptions.Item label="Bác sĩ kê">{selectedOrder.doctorName}</Descriptions.Item>
              <Descriptions.Item label="Số lượng thang">
                <Tag color="green" style={{ fontSize: 13, fontWeight: 700 }}>
                  {selectedOrder.packs} THANG
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Dược sĩ phụ trách">
                {selectedOrder.pharmacist || 'Chưa phân công'}
              </Descriptions.Item>
              <Descriptions.Item label="Hướng dẫn sắc thuốc" span={2}>
                <span style={{ color: '#064e3b', fontWeight: 500 }}>
                  {selectedOrder.guide || 'Sắc 3 chén nước lấy 1 chén uống ấm sau ăn 30 phút.'}
                </span>
              </Descriptions.Item>
            </Descriptions>

            <Title level={5} style={{ marginTop: 12, marginBottom: 8 }}>
              Checklist Cân Định Lượng Dược Liệu ({selectedOrder.items.length} vị thuốc):
            </Title>
            <div style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <Table
                dataSource={selectedOrder.items}
                rowKey="medicineName"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: 'Đã cân',
                    key: 'check',
                    width: 70,
                    render: (_, item, index) => (
                      <Checkbox
                        checked={item.checked}
                        onChange={() => {
                          toggleDispensingItemCheck(selectedOrder.id, index);
                          const updatedItems = [...selectedOrder.items];
                          updatedItems[index].checked = !updatedItems[index].checked;
                          setSelectedOrder({ ...selectedOrder, items: updatedItems });
                        }}
                      />
                    ),
                  },
                  {
                    title: 'Tên Vị Dược Liệu',
                    dataIndex: 'medicineName',
                    key: 'medicineName',
                    render: (val, r) => (
                      <span style={{ textDecoration: r.checked ? 'line-through' : 'none', fontWeight: 600 }}>
                        {val}
                      </span>
                    ),
                  },
                  {
                    title: 'Lượng / Thang',
                    dataIndex: 'qtyPerPack',
                    key: 'qtyPerPack',
                    render: (val) => `${val} gam`,
                  },
                  {
                    title: `Tổng lượng (${selectedOrder.packs} thang)`,
                    dataIndex: 'totalQty',
                    key: 'totalQty',
                    render: (val) => <Text strong style={{ color: '#059669' }}>{val} gam</Text>,
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DispensaryPage;
