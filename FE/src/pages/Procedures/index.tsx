import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, Typography, Space, Row, Col, Tag, Popconfirm } from 'antd';
import { PlusOutlined, ThunderboltOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useClinic } from '@/context/ClinicContext';

const { Title, Text } = Typography;

export const ProceduresPage: React.FC = () => {
  const { procedures, addProcedure, updateProcedure, deleteProcedure } = useClinic();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form] = Form.useForm();

  const handleCreate = (values: any) => {
    const procedure = {
      code: values.code,
      name: values.name,
      price: Number(values.price),
      desc: values.desc,
    };
    if (editingId) updateProcedure(editingId, procedure);
    else addProcedure(procedure);
    setIsModalOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  const openEdit = (procedure: any) => {
    setEditingId(procedure.id);
    form.setFieldsValue(procedure);
    setIsModalOpen(true);
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#f1f5f9' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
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
                Danh Mục Thủ Thuật YHCT
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Quản lý danh sách các thủ thuật châm cứu, xoa bóp, giác hơi tại phòng khám
              </Text>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalOpen(true)}
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Thêm thủ thuật mới
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {procedures.map((p) => (
              <div
                key={p.id}
                style={{
                  padding: '16px 20px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.15s ease',
                }}
              >
                <Space align="center" size="middle">
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      backgroundColor: '#ecfdf5',
                      color: '#047857',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                    }}
                  >
                    <ThunderboltOutlined />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                        {p.name}
                      </span>
                      <Tag color="cyan">{p.code}</Tag>
                    </div>
                    {p.desc && (
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                        {p.desc}
                      </div>
                    )}
                  </div>
                </Space>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#059669' }}>
                    {Number(p.price ?? 0).toLocaleString()} VNĐ
                  </span>
                  <div style={{ marginTop: 6 }}>
                    <Space size="small">
                      <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(p)}>Sửa</Button>
                      <Popconfirm title="Xóa thủ thuật này?" onConfirm={() => deleteProcedure(p.id)} okText="Xóa" cancelText="Hủy">
                        <Button danger size="small" icon={<DeleteOutlined />}>Xóa</Button>
                      </Popconfirm>
                    </Space>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Modal: Thêm thủ thuật */}
      <Modal
        title={editingId ? 'Cập nhật thủ thuật' : 'Thêm thủ thuật mới'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Tên thủ thuật / Kỹ thuật</span>}
            rules={[{ required: true, message: 'Nhập tên thủ thuật' }]}
          >
            <Input placeholder="Ví dụ: Ôn châm, Thủy châm..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="code"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Mã thủ thuật</span>}
                rules={[{ required: true, message: 'Nhập mã' }]}
              >
                <Input placeholder="TC05" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="price"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Đơn giá (VNĐ)</span>}
                initialValue={150000}
                rules={[{ required: true }]}
              >
                <Input type="number" step={10000} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="desc"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Mô tả kỹ thuật & chỉ định</span>}
          >
            <Input.TextArea rows={2} placeholder="Kích thích huyệt vị, tác dụng tán hàn, giảm đau..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Lưu thủ thuật
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default ProceduresPage;
