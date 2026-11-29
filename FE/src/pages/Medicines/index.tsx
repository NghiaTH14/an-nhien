import React, { useState } from 'react';
import { Card, Button, Input, Modal, Form, Typography, Space, Row, Col } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useClinic } from '@/context/ClinicContext';

const { Title, Text } = Typography;

export const MedicinesPage: React.FC = () => {
  const { medicines, addMedicine } = useClinic();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleCreate = (values: any) => {
    addMedicine({
      name: values.name,
      unit: values.unit || 'gam',
      price: Number(values.price),
      stockQty: Number(values.stockQty || 5000),
      effect: values.effect,
    });
    setIsModalOpen(false);
    form.resetFields();
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#f1f5f9' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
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
                Kho Vị Thuốc / Bài Thuốc YHCT
              </Title>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Quản lý kho dược liệu, vị thuốc thang, cao đơn hoàn tán
              </Text>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setIsModalOpen(true)}
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Thêm vị thuốc mới
            </Button>
          </div>

          <Row gutter={[16, 16]}>
            {medicines.map((m) => (
              <Col xs={24} md={12} key={m.id}>
                <div
                  style={{
                    padding: '16px 18px',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
                  }}
                >
                  <Space align="start" size="middle">
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 8,
                        backgroundColor: '#ecfdf5',
                        color: '#047857',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 18,
                      }}
                    >
                      🌿
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
                        {m.name}
                      </div>
                      <div style={{ fontSize: 12, color: '#059669', fontWeight: 600, marginTop: 2 }}>
                        {Number(m.price ?? 0).toLocaleString()}đ / {m.unit || 'gam'}
                      </div>
                      {m.effect && (
                        <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                          Chủ trị: {m.effect}
                        </div>
                      )}
                    </div>
                  </Space>
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      </div>

      {/* Modal: Thêm vị thuốc */}
      <Modal
        title="Thêm vị thuốc mới"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            name="name"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Tên vị dược liệu</span>}
            rules={[{ required: true, message: 'Nhập tên vị thuốc' }]}
          >
            <Input placeholder="Ví dụ: Hoàng kỳ, Cam thảo..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="unit"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Đơn vị tính</span>}
                initialValue="gam"
                rules={[{ required: true }]}
              >
                <Input placeholder="gam" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="price"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Đơn giá (VNĐ / đv)</span>}
                initialValue={500}
                rules={[{ required: true }]}
              >
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="effect"
            label={<span style={{ fontSize: 11, fontWeight: 700 }}>Công dụng & Chủ trị chính</span>}
          >
            <Input.TextArea rows={2} placeholder="Bổ khí huyết, kiện tỳ, an thần..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Lưu vị thuốc
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default MedicinesPage;
