import React, { useState } from 'react';
import { Button, Card, Col, Descriptions, Form, Input, Modal, Popconfirm, Row, Select, Space, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReadOutlined } from '@ant-design/icons';
import { useClinic } from '@/context/ClinicContext';
import type { PresetFormula } from '@/types';

const { Title, Text } = Typography;

export const PresetFormulasPage: React.FC = () => {
  const { presetFormulas, medicines, addPresetFormula, updatePresetFormula, deletePresetFormula } = useClinic();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [viewing, setViewing] = useState<PresetFormula | null>(null);
  const [form] = Form.useForm<Omit<PresetFormula, 'id'>>();

  const openForm = (formula?: PresetFormula) => {
    setEditingId(formula?.id ?? null);
    form.resetFields();
    form.setFieldsValue(formula ?? { items: [{ medicineName: '', qtyPerPack: undefined }] });
    setFormOpen(true);
  };

  const save = (values: Omit<PresetFormula, 'id'>) => {
    const names = values.items.map((item) => item.medicineName);
    if (new Set(names).size !== names.length) {
      form.setFields([{ name: ['items'], errors: ['Mỗi vị thuốc chỉ được thêm một lần'] }]);
      return;
    }
    const formula = { ...values, items: values.items.map((item) => ({ ...item, qtyPerPack: Number(item.qtyPerPack) })) };
    if (editingId) updatePresetFormula(editingId, formula);
    else addPresetFormula(formula);
    setFormOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, backgroundColor: '#f1f5f9' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 1px 3px rgba(0,0,0,.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: 16, marginBottom: 20 }}>
            <div>
              <Title level={4} style={{ margin: 0, color: '#0f172a' }}>Bài Thuốc Cổ Phương Mẫu</Title>
              <Text type="secondary" style={{ fontSize: 12 }}>Quản lý công thức, công năng và liều lượng từng vị thuốc</Text>
            </div>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm()} style={{ backgroundColor: '#059669', borderColor: '#059669' }}>Thêm bài thuốc mới</Button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {presetFormulas.map((formula) => (
              <div key={formula.id} style={{ padding: '16px 20px', backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                <Space align="center" size="middle">
                  <div style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: '#ecfdf5', color: '#047857', display: 'grid', placeItems: 'center', fontSize: 18 }}><ReadOutlined /></div>
                  <div>
                    <Space><span style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>{formula.name}</span><Tag color="cyan">{formula.items.length} vị</Tag></Space>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{formula.effect || formula.indications}</div>
                  </div>
                </Space>
                <Space size="small">
                  <Button size="small" icon={<EyeOutlined />} title="Xem chi tiết" aria-label={`Xem ${formula.name}`} onClick={() => setViewing(formula)} />
                  <Button size="small" icon={<EditOutlined />} title="Sửa" aria-label={`Sửa ${formula.name}`} onClick={() => openForm(formula)} />
                  <Popconfirm title="Xóa bài thuốc mẫu này?" onConfirm={() => deletePresetFormula(formula.id)} okText="Xóa" cancelText="Hủy">
                    <Button danger size="small" icon={<DeleteOutlined />} title="Xóa" aria-label={`Xóa ${formula.name}`} />
                  </Popconfirm>
                </Space>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal title="Chi tiết bài thuốc mẫu" open={!!viewing} onCancel={() => setViewing(null)} footer={<Button onClick={() => setViewing(null)}>Đóng</Button>}>
        {viewing && <Descriptions bordered size="small" column={1}>
          <Descriptions.Item label="Tên bài thuốc">{viewing.name}</Descriptions.Item>
          <Descriptions.Item label="Xuất xứ">{viewing.source}</Descriptions.Item>
          <Descriptions.Item label="Công năng">{viewing.effect}</Descriptions.Item>
          <Descriptions.Item label="Chủ trị">{viewing.indications}</Descriptions.Item>
          <Descriptions.Item label="Các vị thuốc">{viewing.items.map((item) => `${item.medicineName}: ${item.qtyPerPack}g`).join(', ')}</Descriptions.Item>
        </Descriptions>}
      </Modal>

      <Modal title={editingId ? 'Sửa bài thuốc mẫu' : 'Thêm bài thuốc mẫu'} open={formOpen} onCancel={() => setFormOpen(false)} footer={null} width={650} destroyOnClose>
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item name="name" label="Tên bài thuốc" rules={[{ required: true, whitespace: true, message: 'Nhập tên bài thuốc' }]}><Input /></Form.Item>
          <Form.Item name="source" label="Xuất xứ" rules={[{ required: true, whitespace: true, message: 'Nhập xuất xứ' }]}><Input /></Form.Item>
          <Form.Item name="effect" label="Công năng" rules={[{ required: true, whitespace: true, message: 'Nhập công năng' }]}><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="indications" label="Chủ trị" rules={[{ required: true, whitespace: true, message: 'Nhập chủ trị' }]}><Input.TextArea rows={2} /></Form.Item>
          <Form.List name="items" rules={[{ validator: async (_, items) => { if (!items?.length) throw new Error('Thêm ít nhất một vị thuốc'); } }]}>
            {(fields, { add, remove }, { errors }) => <>
              <Text strong>Các vị thuốc trong một thang</Text>
              {fields.map((field) => <Row gutter={8} key={field.key} style={{ marginTop: 10 }}>
                <Col span={13}><Form.Item name={[field.name, 'medicineName']} rules={[{ required: true, message: 'Chọn vị thuốc' }]}><Select showSearch optionFilterProp="label" placeholder="Chọn vị thuốc" options={medicines.map((medicine) => ({ value: medicine.name, label: medicine.name }))} /></Form.Item></Col>
                <Col span={8}><Form.Item name={[field.name, 'qtyPerPack']} rules={[{ required: true, message: 'Nhập liều lượng' }, { type: 'number', min: 0.01, transform: (value) => Number(value), message: 'Phải lớn hơn 0' }]}><Input type="number" min="0.01" step="0.01" addonAfter="g/thang" /></Form.Item></Col>
                <Col span={3}><Button danger icon={<DeleteOutlined />} title="Bỏ vị thuốc" onClick={() => remove(field.name)} /></Col>
              </Row>)}
              <Form.ErrorList errors={errors} />
              <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()} block>Thêm vị thuốc</Button>
            </>}
          </Form.List>
          <Space style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}><Button onClick={() => setFormOpen(false)}>Hủy</Button><Button type="primary" htmlType="submit">Lưu bài thuốc</Button></Space>
        </Form>
      </Modal>
    </div>
  );
};

export default PresetFormulasPage;
