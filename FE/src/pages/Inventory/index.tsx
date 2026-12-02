import React, { useState } from 'react';
import {
  Card,
  Tabs,
  Table,
  Button,
  Tag,
  Space,
  Input,
  Select,
  message,
  Row,
  Col,
  Statistic,
  Modal,
  Form,
  Badge,
  Typography,
  Popconfirm,
  Descriptions,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  MedicineBoxOutlined,
  BarcodeOutlined,
  ImportOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { Medicine, MedicineLot, StockInReceipt } from '@/types';

const { Title, Text } = Typography;

export const InventoryPage: React.FC = () => {
  const {
    currentUser,
    medicines,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    medicineLots,
    stockMovements,
    stockInReceipts,
    addStockInReceipt,
    updateStockInReceipt,
    deleteStockInReceipt,
    postStockInReceipt,
  } = useClinic();

  const [activeTab, setActiveTab] = useState('herbs');
  const [searchText, setSearchText] = useState('');
  const [isAddMedModalOpen, setIsAddMedModalOpen] = useState(false);
  const [isAddStockModalOpen, setIsAddStockModalOpen] = useState(false);
  const [editingMedicineId, setEditingMedicineId] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<{ type: 'medicine'; item: Medicine } | { type: 'receipt'; item: StockInReceipt } | { type: 'lot'; item: MedicineLot } | null>(null);

  const [medForm] = Form.useForm();
  const [stockForm] = Form.useForm();
  const today = new Date().toISOString().slice(0, 10);
  const availableQty = (medicineId: string) => medicineLots.filter((lot) => lot.medicineId === medicineId && (!lot.expDate || lot.expDate >= today)).reduce((sum, lot) => sum + lot.quantity, 0);

  // Handlers
  const handleCreateMed = (values: any) => {
    const medicine = {
      name: values.name,
      unit: values.unit || 'gam',
      price: Number(values.price),
      costPrice: Number(values.costPrice || 0),
      stockQty: editingMedicineId ? Number(medicines.find((item) => item.id === editingMedicineId)?.stockQty || 0) : 0,
      minStockAlert: Number(values.minStockAlert || 2000),
      effect: values.effect,
      tasteProperty: values.tasteProperty,
    };
    if (editingMedicineId) updateMedicine(editingMedicineId, medicine);
    else addMedicine(medicine);
    setIsAddMedModalOpen(false);
    setEditingMedicineId(null);
    medForm.resetFields();
  };

  const handleCreateStock = (values: any) => {
    const items = (values.items || []).map((item: any) => ({ ...item, lotNumber: item.lotNumber.trim(), quantity: Number(item.quantity), costPrice: Number(item.costPrice) }));
    const keys = items.map((item: any) => `${item.medicineId}:${item.lotNumber}`);
    if (new Set(keys).size !== keys.length) return message.error('Số lô không được trùng trong cùng phiếu');
    const receipt = {
      supplierName: values.supplierName,
      date: values.date || (editingStockId ? stockInReceipts.find((item) => item.id === editingStockId)?.date : undefined) || new Date().toISOString().split('T')[0],
      totalAmount: items.reduce((sum: number, item: any) => sum + item.quantity * item.costPrice, 0),
      itemsCount: items.length,
      items,
      createdByName: editingStockId ? stockInReceipts.find((item) => item.id === editingStockId)?.createdByName || currentUser?.name || 'Quản trị viên' : currentUser?.name || 'Quản trị viên',
      note: values.note,
    };
    if (editingStockId) updateStockInReceipt(editingStockId, receipt);
    else addStockInReceipt(receipt);
    setIsAddStockModalOpen(false);
    setEditingStockId(null);
    stockForm.resetFields();
  };

  const openEditMedicine = (medicine: Medicine) => {
    setEditingMedicineId(medicine.id);
    medForm.setFieldsValue(medicine);
    setIsAddMedModalOpen(true);
  };

  const openEditStock = (receipt: StockInReceipt) => {
    if (receipt.status !== 'DRAFT') return;
    setEditingStockId(receipt.id);
    stockForm.setFieldsValue(receipt);
    setIsAddStockModalOpen(true);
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
      render: (_, r) => {
        const qty = availableQty(r.id);
        const kg = (qty / 1000).toFixed(1);
        const minAlert = Number(r.minStockAlert ?? 2000);
        const isLow = qty <= minAlert;
        return (
          <Badge
            status={isLow ? 'error' : 'success'}
            text={
              <span style={{ color: isLow ? '#ef4444' : '#047857', fontWeight: 600 }}>
                {kg} kg ({qty.toLocaleString()}g khả dụng) {isLow ? '⚠️ Sắp hết' : ''}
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
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, r) => (
        <Space size="small">
          <Button size="small" icon={<EyeOutlined />} title="Xem chi tiết" aria-label={`Xem chi tiết dược liệu ${r.name}`} onClick={() => setViewing({ type: 'medicine', item: r })} />
          <Button size="small" icon={<EditOutlined />} title="Sửa" aria-label={`Sửa dược liệu ${r.name}`} onClick={() => openEditMedicine(r)} />
          <Popconfirm title="Xóa dược liệu này?" onConfirm={() => deleteMedicine(r.id)} okText="Xóa" cancelText="Hủy">
            <Button danger size="small" icon={<DeleteOutlined />} title="Xóa" aria-label={`Xóa dược liệu ${r.name}`} />
          </Popconfirm>
        </Space>
      ),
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
      render: (val) => (
        <span style={{ color: val && val < today ? '#ef4444' : val && val <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) ? '#f59e0b' : '#0f172a', fontWeight: 600 }}>
          {val || 'Tồn đầu kỳ'} {val && val < today ? '(Hết hạn)' : val && val <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) ? '(Sắp hết hạn)' : ''}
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
    { title: 'Thao tác', key: 'actions', render: (_, r) => <Button size="small" icon={<EyeOutlined />} title="Xem chi tiết" aria-label={`Xem chi tiết lô ${r.lotNumber}`} onClick={() => setViewing({ type: 'lot', item: r })} /> },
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
    { title: 'Trạng thái', key: 'status', render: (_, r) => <Tag color={r.status === 'DRAFT' ? 'orange' : r.status === 'POSTED' ? 'green' : 'default'}>{r.status === 'DRAFT' ? 'Nháp' : r.status === 'POSTED' ? 'Đã nhập kho' : 'Phiếu cũ (chưa có chi tiết)'}</Tag> },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_, r) => (
        <Space size="small">
          <Button size="small" icon={<EyeOutlined />} title="Xem chi tiết" aria-label={`Xem chi tiết phiếu ${r.code}`} onClick={() => setViewing({ type: 'receipt', item: r })} />
          {r.status === 'DRAFT' && <>
            <Button size="small" icon={<EditOutlined />} title="Sửa" aria-label={`Sửa phiếu ${r.code}`} onClick={() => openEditStock(r)} />
            <Popconfirm title="Xóa phiếu nháp này?" onConfirm={() => deleteStockInReceipt(r.id)} okText="Xóa" cancelText="Hủy">
              <Button danger size="small" icon={<DeleteOutlined />} title="Xóa" aria-label={`Xóa phiếu ${r.code}`} />
            </Popconfirm>
            <Popconfirm title="Xác nhận nhập kho?" description="Tồn kho và các lô thuốc sẽ được cập nhật." onConfirm={() => postStockInReceipt(r.id)} okText="Xác nhận" cancelText="Hủy">
              <Button size="small" type="primary">Xác nhận</Button>
            </Popconfirm>
          </>}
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
                Kho Dược & Nhập Kho
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Tạo dược liệu → lập phiếu nhập theo lô → xác nhận nhập → theo dõi tồn và lịch sử xuất khi hoàn tất bốc thuốc
              </Text>
            </div>
            <Space>
              <Button
                icon={<ImportOutlined />}
                onClick={() => { setEditingStockId(null); stockForm.resetFields(); stockForm.setFieldsValue({ items: [{}] }); setIsAddStockModalOpen(true); }}
              >
                Nhập kho dược liệu
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => { setEditingMedicineId(null); medForm.resetFields(); setIsAddMedModalOpen(true); }}
                style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
              >
                Thêm vị thuốc mới
              </Button>
            </Space>
          </div>

          {/* Quick Stats */}
          <Row gutter={16} style={{ marginBottom: 20 }}>
            <Col xs={24} sm={8}>
              <Card bordered style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', borderRadius: 10 }}>
                <Statistic title="Tổng danh mục vị thuốc" value={medicines.length} suffix="vị" />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered style={{ backgroundColor: '#fff1f2', borderColor: '#fecdd3', borderRadius: 10 }}>
                <Statistic
                  title="Vị thuốc sắp hết"
                  value={medicines.filter(m => availableQty(m.id) <= Number(m.minStockAlert ?? 2000)).length}
                  valueStyle={{ color: '#ef4444' }}
                  suffix="vị"
                />
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card bordered style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', borderRadius: 10 }}>
                <Statistic title="Lô thuốc quản lý" value={medicineLots.length} suffix="lô" />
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
                key: 'movements',
                label: `Lịch sử nhập / xuất (${stockMovements.length})`,
                children: <Table
                  dataSource={stockMovements}
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                  columns={[
                    { title: 'Thời gian', dataIndex: 'date', render: (value: string) => new Date(value).toLocaleString('vi-VN') },
                    { title: 'Loại', dataIndex: 'type', render: (value: string) => <Tag color={value === 'IN' ? 'green' : 'orange'}>{value === 'IN' ? 'Nhập' : 'Xuất'}</Tag> },
                    { title: 'Chứng từ', dataIndex: 'reference' },
                    { title: 'Dược liệu', dataIndex: 'medicineName' },
                    { title: 'Số lô', dataIndex: 'lotNumber' },
                    { title: 'Số lượng', dataIndex: 'quantity', render: (value: number) => `${value.toLocaleString()} gam` },
                  ]}
                />,
              },
            ]}
          />
        </Card>
      </div>

      <Modal title="Thông tin chi tiết" open={!!viewing} onCancel={() => setViewing(null)} footer={<Button onClick={() => setViewing(null)}>Đóng</Button>}>
        {viewing?.type === 'medicine' && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Dược liệu">{viewing.item.name}</Descriptions.Item>
            <Descriptions.Item label="Đơn vị tính">{viewing.item.unit}</Descriptions.Item>
            <Descriptions.Item label="Tồn khả dụng">{availableQty(viewing.item.id).toLocaleString()} {viewing.item.unit}</Descriptions.Item>
            <Descriptions.Item label="Cảnh báo tồn tối thiểu">{Number(viewing.item.minStockAlert ?? 0).toLocaleString()} {viewing.item.unit}</Descriptions.Item>
            <Descriptions.Item label="Giá vốn">{Number(viewing.item.costPrice ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Giá kê đơn">{Number(viewing.item.price ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Tính vị quy kinh">{viewing.item.tasteProperty || '-'}</Descriptions.Item>
            <Descriptions.Item label="Công dụng / Chủ trị">{viewing.item.effect || '-'}</Descriptions.Item>
          </Descriptions>
        )}
        {viewing?.type === 'receipt' && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Mã phiếu">{viewing.item.code}</Descriptions.Item>
            <Descriptions.Item label="Nhà cung cấp">{viewing.item.supplierName}</Descriptions.Item>
            <Descriptions.Item label="Ngày nhập">{viewing.item.date}</Descriptions.Item>
            <Descriptions.Item label="Số mặt hàng">{viewing.item.itemsCount}</Descriptions.Item>
            <Descriptions.Item label="Tổng giá trị">{Number(viewing.item.totalAmount ?? 0).toLocaleString()} ₫</Descriptions.Item>
            <Descriptions.Item label="Người lập">{viewing.item.createdByName}</Descriptions.Item>
            <Descriptions.Item label="Ghi chú">{viewing.item.note || '-'}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{viewing.item.status === 'DRAFT' ? 'Nháp' : viewing.item.status === 'POSTED' ? 'Đã nhập kho' : 'Phiếu cũ chưa có chi tiết'}</Descriptions.Item>
            <Descriptions.Item label="Chi tiết lô">{viewing.item.items?.map((item) => {
              const medicine = medicines.find((entry) => entry.id === item.medicineId);
              return `${medicine?.name || item.medicineId} · lô ${item.lotNumber} · ${item.quantity} ${medicine?.unit || 'gam'} · HSD ${item.expDate || 'không có'} · ${item.costPrice.toLocaleString()} ₫/đơn vị`;
            }).join('; ') || 'Phiếu cũ chưa lưu mặt hàng'}</Descriptions.Item>
          </Descriptions>
        )}
        {viewing?.type === 'lot' && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Số lô">{viewing.item.lotNumber}</Descriptions.Item>
            <Descriptions.Item label="Dược liệu">{viewing.item.medicineName}</Descriptions.Item>
            <Descriptions.Item label="Nhà cung cấp">{viewing.item.supplier}</Descriptions.Item>
            <Descriptions.Item label="Ngày sản xuất">{viewing.item.mfgDate}</Descriptions.Item>
            <Descriptions.Item label="Hạn sử dụng">{viewing.item.expDate}</Descriptions.Item>
            <Descriptions.Item label="Số lượng tồn">{Number(viewing.item.quantity ?? 0).toLocaleString()} {viewing.item.unit}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">{viewing.item.expDate && viewing.item.expDate < today ? 'Hết hạn' : 'Còn hạn'}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* Modal: Thêm vị thuốc mới */}
      <Modal
        title={editingMedicineId ? 'Cập nhật Vị Thuốc / Dược Liệu' : 'Thêm Vị Thuốc / Dược Liệu Mới'}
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
            <Col span={24}>
              <Form.Item name="minStockAlert" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Mức cảnh báo tồn khả dụng tối thiểu (gam)</span>} initialValue={2000}>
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
        title={editingStockId ? 'Cập nhật Phiếu Nhập Kho Dược Liệu' : 'Lập Phiếu Nhập Kho Dược Liệu'}
        open={isAddStockModalOpen}
        onCancel={() => setIsAddStockModalOpen(false)}
        footer={null}
        width={800}
      >
        <Form form={stockForm} layout="vertical" onFinish={handleCreateStock}>
          <Form.Item
            name="supplierName"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Nhà cung cấp dược liệu</span>}
            rules={[{ required: true, message: 'Nhập tên nhà cung cấp' }]}
          >
            <Input placeholder="Công ty Dược liệu..." />
          </Form.Item>

          <Form.List name="items" rules={[{ validator: async (_, items) => { if (!items?.length) throw new Error('Thêm ít nhất một lô thuốc'); } }]}>
            {(fields, { add, remove }, { errors }) => <>
              <Text strong>Chi tiết dược liệu nhập theo lô</Text>
              {fields.map((field) => <Row gutter={8} key={field.key} style={{ marginTop: 12 }}>
                <Col span={7}><Form.Item name={[field.name, 'medicineId']} rules={[{ required: true, message: 'Chọn dược liệu' }]}><Select showSearch optionFilterProp="label" placeholder="Dược liệu" options={medicines.map((medicine) => ({ value: medicine.id, label: medicine.name }))} /></Form.Item></Col>
                <Col span={5}><Form.Item name={[field.name, 'lotNumber']} rules={[{ required: true, whitespace: true, message: 'Nhập số lô' }]}><Input placeholder="Số lô" /></Form.Item></Col>
                <Col span={4}><Form.Item name={[field.name, 'expDate']} rules={[{ required: true, message: 'Nhập hạn dùng' }]}><Input type="date" title="Hạn sử dụng" /></Form.Item></Col>
                <Col span={3}><Form.Item name={[field.name, 'quantity']} rules={[{ required: true, message: 'Số lượng' }, { type: 'number', min: 0.01, transform: Number, message: 'Lớn hơn 0' }]}><Input type="number" min="0.01" placeholder="Số lượng" /></Form.Item></Col>
                <Col span={3}><Form.Item name={[field.name, 'costPrice']} rules={[{ required: true, message: 'Giá vốn' }, { type: 'number', min: 0, transform: Number, message: 'Không âm' }]}><Input type="number" min="0" placeholder="Giá vốn" /></Form.Item></Col>
                <Col span={2}><Button danger icon={<DeleteOutlined />} title="Bỏ lô" onClick={() => remove(field.name)} /></Col>
              </Row>)}
              <Form.ErrorList errors={errors} />
              <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()} block>Thêm lô thuốc</Button>
            </>}
          </Form.List>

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
              Lưu phiếu nháp
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default InventoryPage;
