import React, { useState } from 'react';
import {
  Card,
  Tabs,
  Table,
  Button,
  Tag,
  Space,
  Input,
  Row,
  Col,
  Statistic,
  Modal,
  Form,
  Badge,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  MedicineBoxOutlined,
  BarcodeOutlined,
  ImportOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { Medicine, MedicineLot, StockInReceipt, PresetFormula } from '@/types';

const { Title, Text } = Typography;

export const InventoryPage: React.FC = () => {
  const {
    medicines,
    addMedicine,
    medicineLots,
    stockInReceipts,
    addStockInReceipt,
    presetFormulas,
  } = useClinic();

  const [activeTab, setActiveTab] = useState('herbs');
  const [searchText, setSearchText] = useState('');
  const [isAddMedModalOpen, setIsAddMedModalOpen] = useState(false);
  const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);

  const [medForm] = Form.useForm();
  const [stockForm] = Form.useForm();

  // Handlers
  const handleCreateMed = (values: any) => {
    addMedicine({
      name: values.name,
      unit: values.unit || 'gam',
      price: Number(values.price),
      costPrice: Number(values.costPrice || 0),
      stockQty: Number(values.stockQty || 0),
      minStockAlert: Number(values.minStockAlert || 2000),
      effect: values.effect,
      tasteProperty: values.tasteProperty,
    });
    setIsAddMedModalOpen(false);
    medForm.resetFields();
  };

  const handleCreateStock = (values: any) => {
    addStockInReceipt({
      supplierName: values.supplierName,
      date: new Date().toISOString().split('T')[0],
      totalAmount: Number(values.totalAmount),
      itemsCount: Number(values.itemsCount || 1),
      createdByName: 'DS. Trần Hữu Phúc',
      note: values.note,
    });
    setIsAddStockModalOpen(false);
    stockForm.resetFields();
  };

  // Tab 1: Herbs Columns
  const herbColumns: ColumnsType<Medicine> = [
    {
      title: 'Mã & Tên Vị Thuốc',
      key: 'name',
      render: (_, r) => (
        <div>
          <Text strong style={{ color: '#064e3b' }}>{r.name}</Text>
          <div style={{ fontSize: 11, color: '#64748b' }}>{r.tasteProperty || 'Quy kinh'}</div>
        </div>
      ),
    },
    {
      title: 'Đơn vị tính',
      dataIndex: 'unit',
      key: 'unit',
      render: (val) => <Tag color="blue">{val}</Tag>,
    },
    {
      title: 'Tồn kho',
      dataIndex: 'stockQty',
      key: 'stockQty',
      render: (val, r) => {
        const qty = Number(val ?? 0);
        const kg = (qty / 1000).toFixed(1);
        const minAlert = Number(r.minStockAlert ?? 2000);
        const isLow = qty <= minAlert;
        return (
          <Badge
            status={isLow ? 'error' : 'success'}
            text={
              <span style={{ color: isLow ? '#ef4444' : '#047857', fontWeight: 600 }}>
                {kg} kg ({qty.toLocaleString()}g) {isLow ? '⚠️ Sắp hết' : ''}
              </span>
            }
          />
        );
      },
    },
    {
      title: 'Giá vốn (đ/g)',
      dataIndex: 'costPrice',
      key: 'costPrice',
      render: (val) => `${Number(val ?? 0).toLocaleString()} ₫`,
    },
    {
      title: 'Giá kê đơn (đ/g)',
      dataIndex: 'price',
      key: 'price',
      render: (val) => (
        <Text strong style={{ color: '#059669' }}>
          {Number(val ?? 0).toLocaleString()} ₫
        </Text>
      ),
    },
    {
      title: 'Công dụng / Chủ trị',
      dataIndex: 'effect',
      key: 'effect',
      ellipsis: true,
    },
  ];

  // Tab 2: Lots Columns
  const lotColumns: ColumnsType<MedicineLot> = [
    {
      title: 'Số Lô Thuốc',
      dataIndex: 'lotNumber',
      key: 'lotNumber',
      render: (val) => <Text strong style={{ color: '#0f172a' }}>{val}</Text>,
    },
    {
      title: 'Dược Liệu',
      dataIndex: 'medicineName',
      key: 'medicineName',
    },
    {
      title: 'Nhà Cung Cấp',
      dataIndex: 'supplier',
      key: 'supplier',
    },
    {
      title: 'Ngày SX',
      dataIndex: 'mfgDate',
      key: 'mfgDate',
    },
    {
      title: 'Hạn Sử Dụng',
      dataIndex: 'expDate',
      key: 'expDate',
      render: (val, r) => (
        <span style={{ color: r.status === 'WARNING' ? '#f59e0b' : '#0f172a', fontWeight: 600 }}>
          {val} {r.status === 'WARNING' ? '(Cận date)' : ''}
        </span>
      ),
    },
    {
      title: 'Số Lượng Tồn',
      key: 'qty',
      render: (_, r) => {
        const q = Number(r.quantity ?? 0);
        return `${(q / 1000).toFixed(1)} kg (${q.toLocaleString()} ${r.unit || 'gam'})`;
      },
    },
  ];

  // Tab 3: Stock-In Receipts Columns
  const receiptColumns: ColumnsType<StockInReceipt> = [
    {
      title: 'Mã Phiếu Nhập',
      dataIndex: 'code',
      key: 'code',
      render: (val) => <Text strong style={{ color: '#064e3b' }}>{val}</Text>,
    },
    {
      title: 'Nhà Cung Cấp',
      dataIndex: 'supplierName',
      key: 'supplierName',
    },
    {
      title: 'Ngày Nhập',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Số lượng mặt hàng',
      dataIndex: 'itemsCount',
      key: 'itemsCount',
      render: (val) => `${Number(val ?? 0)} vị dược liệu`,
    },
    {
      title: 'Tổng Giá Trị',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (val) => (
        <Text strong style={{ color: '#059669' }}>
          {Number(val ?? 0).toLocaleString()} ₫
        </Text>
      ),
    },
    {
      title: 'Người Lập Phiếu',
      dataIndex: 'createdByName',
      key: 'createdByName',
    },
  ];

  // Tab 4: Preset Formulas Columns
  const formulaColumns: ColumnsType<PresetFormula> = [
    {
      title: 'Tên Bài Thuốc Cổ Phương',
      dataIndex: 'name',
      key: 'name',
      render: (val) => <Text strong style={{ color: '#064e3b' }}>{val}</Text>,
    },
    {
      title: 'Xuất Xứ Y Điển',
      dataIndex: 'source',
      key: 'source',
    },
    {
      title: 'Công Năng',
      dataIndex: 'effect',
      key: 'effect',
    },
    {
      title: 'Chủ Trị',
      dataIndex: 'indications',
      key: 'indications',
    },
    {
      title: 'Số Vị Thuốc',
      key: 'count',
      render: (_, r) => <Tag color="blue">{r.items.length} vị thuốc</Tag>,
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
                Quản Trị Kho Dược & Bài Thuốc YHCT (kho_thuoc)
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Quản lý kho dược liệu, hạn dùng theo lô, phiếu nhập kho và kho bài thuốc mẫu
              </Text>
            </div>
            <Space>
              <Button
                icon={<ImportOutlined />}
                onClick={() => setIsAddStockModalOpen(true)}
              >
                Nhập kho dược liệu
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => setIsAddMedModalOpen(true)}
                style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
              >
                Thêm vị thuốc mới
              </Button>
            </Space>
          </div>

          {/* Quick Stats */}
          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', borderRadius: 10 }}>
                <Statistic title="Tổng danh mục vị thuốc" value={medicines.length} suffix="vị" />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#fff1f2', borderColor: '#fecdd3', borderRadius: 10 }}>
                <Statistic
                  title="Vị thuốc sắp hết"
                  value={medicines.filter(m => Number(m.stockQty ?? 0) <= Number(m.minStockAlert ?? 2000)).length}
                  valueStyle={{ color: '#ef4444' }}
                  suffix="vị"
                />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderRadius: 10 }}>
                <Statistic title="Lô thuốc quản lý" value={medicineLots.length} suffix="lô" />
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card bordered style={{ backgroundColor: '#fffbeb', borderColor: '#fde68a', borderRadius: 10 }}>
                <Statistic title="Bài thuốc cổ phương mẫu" value={presetFormulas.length} suffix="bài" />
              </Card>
            </Col>
          </Row>

          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'herbs',
                label: (
                  <span>
                    <MedicineBoxOutlined style={{ marginRight: 6 }} />
                    Danh Mục & Tồn Kho Dược Liệu ({medicines.length})
                  </span>
                ),
                children: (
                  <div>
                    <div style={{ marginBottom: 16 }}>
                      <Input
                        placeholder="Tìm kiếm vị thuốc theo tên..."
                        prefix={<SearchOutlined />}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        style={{ width: 320 }}
                        allowClear
                      />
                    </div>
                    <Table
                      columns={herbColumns}
                      dataSource={medicines.filter(m => m.name.toLowerCase().includes(searchText.toLowerCase()))}
                      rowKey="id"
                      pagination={{ pageSize: 8 }}
                    />
                  </div>
                ),
              },
              {
                key: 'lots',
                label: (
                  <span>
                    <BarcodeOutlined style={{ marginRight: 6 }} />
                    Quản Lý Lô Thuốc & Hạn Dùng ({medicineLots.length})
                  </span>
                ),
                children: (
                  <Table
                    columns={lotColumns}
                    dataSource={medicineLots}
                    rowKey="id"
                    pagination={{ pageSize: 8 }}
                  />
                ),
              },
              {
                key: 'receipts',
                label: (
                  <span>
                    <ImportOutlined style={{ marginRight: 6 }} />
                    Phiếu Nhập Kho Dược Liệu ({stockInReceipts.length})
                  </span>
                ),
                children: (
                  <Table
                    columns={receiptColumns}
                    dataSource={stockInReceipts}
                    rowKey="id"
                    pagination={{ pageSize: 8 }}
                  />
                ),
              },
              {
                key: 'formulas',
                label: (
                  <span>
                    <ReadOutlined style={{ marginRight: 6 }} />
                    Bài Thuốc Cổ Phương Mẫu ({presetFormulas.length})
                  </span>
                ),
                children: (
                  <Table
                    columns={formulaColumns}
                    dataSource={presetFormulas}
                    rowKey="id"
                    pagination={{ pageSize: 8 }}
                  />
                ),
              },
            ]}
          />
        </Card>
      </div>

      {/* Modal: Thêm vị thuốc mới */}
      <Modal
        title="Thêm Vị Thuốc / Dược Liệu Mới"
        open={isAddMedModalOpen}
        onCancel={() => setIsAddMedModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={medForm} layout="vertical" onFinish={handleCreateMed}>
          <Form.Item
            name="name"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Tên vị dược liệu</span>}
            rules={[{ required: true, message: 'Nhập tên vị thuốc' }]}
          >
            <Input placeholder="Ví dụ: Hoàng kỳ, Cam thảo bắc..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="unit" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Đơn vị tính</span>} initialValue="gam">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="costPrice" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Giá vốn (đ/g)</span>} initialValue={300}>
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="price" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Giá kê đơn (đ/g)</span>} initialValue={500} rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stockQty" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Số lượng nhập kho ban đầu (gam)</span>} initialValue={5000}>
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="minStockAlert" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Mức cảnh báo tồn tối thiểu (gam)</span>} initialValue={2000}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="tasteProperty" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Tính vị quy kinh</span>}>
            <Input placeholder="Ví dụ: Ngọt, ấm. Quy kinh Tỳ, Phế" />
          </Form.Item>

          <Form.Item name="effect" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Công năng & Chủ trị</span>}>
            <Input.TextArea rows={2} placeholder="Bổ khí thăng dương, cố biểu chỉ hãn..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsAddMedModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Lưu dược liệu
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Modal: Nhập kho dược liệu */}
      <Modal
        title="Lập Phiếu Nhập Kho Dược Liệu (phieu_nhap_kho)"
        open={isAddStockModalOpen}
        onCancel={() => setIsAddStockModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={stockForm} layout="vertical" onFinish={handleCreateStock}>
          <Form.Item
            name="supplierName"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Nhà cung cấp dược liệu (nha_cung_cap)</span>}
            rules={[{ required: true, message: 'Nhập tên nhà cung cấp' }]}
            initialValue="Công ty Cổ Phần Dược Liệu TW1"
          >
            <Input placeholder="Công ty Dược liệu..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="totalAmount"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Tổng giá trị lô nhập (VNĐ)</span>}
                initialValue={15000000}
                rules={[{ required: true }]}
              >
                <Input type="number" step={500000} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="itemsCount"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Số lượng vị thuốc</span>}
                initialValue={5}
              >
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="note" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Ghi chú nhập kho</span>}>
            <Input.TextArea rows={2} placeholder="Kiểm tra độ ẩm, quy chuẩn dược điển IV đạt tiêu chuẩn..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsAddStockModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Tạo phiếu nhập
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryPage;
