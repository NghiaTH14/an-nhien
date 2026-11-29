import React from 'react';
import {
  Card,
  Row,
  Col,
  Form,
  Input,
  InputNumber,
  Button,
  Tabs,
  Space,
  Typography,
  Descriptions,
  Tag,
  Divider,
} from 'antd';
import {
  HeartOutlined,
  FileTextOutlined,
  SaveOutlined,
  PrinterOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

export const ClinicalPage: React.FC = () => {
  const [form] = Form.useForm();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Hồ Sơ Khám Bệnh & Lâm Sàng
          </Title>
          <Text type="secondary">
            Ghi nhận sinh hiệu, Tứ chẩn Đông Y (Vọng, Văn, Vấn, Thiết) và Chẩn đoán
          </Text>
        </div>
        <Space>
          <Button icon={<PrinterOutlined />}>In hồ sơ bệnh án</Button>
          <Button type="primary" icon={<SaveOutlined />}>
            Lưu kết quả khám
          </Button>
        </Space>
      </div>

      {/* Patient Header Summary */}
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Descriptions title="Bệnh nhân đang khám" size="small" column={{ xs: 1, sm: 2, md: 4 }}>
          <Descriptions.Item label="Mã BN">
            <Text strong copyable>
              BN0001
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label="Họ tên">Trần Thị Mai (41 tuổi)</Descriptions.Item>
          <Descriptions.Item label="Giới tính">
            <Tag color="magenta">Nữ</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="SĐT">0912345678</Descriptions.Item>
          <Descriptions.Item label="Tiền sử">Đau dạ dày mạn tính, rối loạn tiền đình</Descriptions.Item>
          <Descriptions.Item label="Dị ứng">
            <Tag color="green">Chưa phát hiện</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Bác sĩ khám">BS. Nguyễn Văn An</Descriptions.Item>
          <Descriptions.Item label="Mã lần khám">
            <Tag color="cyan">LK-202611-0089</Tag>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Form form={form} layout="vertical">
        <Row gutter={16}>
          {/* Sinh hiệu */}
          <Col xs={24} lg={8}>
            <Card
              title={
                <Space>
                  <HeartOutlined style={{ color: '#ef4444' }} />
                  <span>Chỉ số sinh tồn</span>
                </Space>
              }
              bordered={false}
              style={{ marginBottom: 16 }}
            >
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item label="Mạch (lần/phút)" name="mach" initialValue={76}>
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Nhiệt độ (°C)" name="nhiet_do" initialValue={36.6}>
                    <InputNumber step={0.1} style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Huyết áp tâm thu" name="ha_tam_thu" initialValue={120}>
                    <InputNumber addonAfter="mmHg" style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Huyết áp tâm trương" name="ha_tam_truong" initialValue={80}>
                    <InputNumber addonAfter="mmHg" style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Nhịp thở (lần/phút)" name="nhip_tho" initialValue={18}>
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="Cân nặng (kg)" name="can_nang" initialValue={52}>
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Card title="Chẩn đoán" bordered={false}>
              <Form.Item
                label="Chẩn đoán YHCT (Đông Y)"
                name="chan_doan_yhct"
                initialValue="Can khí uất kết / Tỳ vị hư nhược"
              >
                <Input.TextArea rows={3} placeholder="Ví dụ: Khí huyết lưỡng hư, Tỳ thận dương hư..." />
              </Form.Item>

              <Form.Item
                label="Chẩn đoán YHHĐ (Tây Y)"
                name="chan_doan_yhhd"
                initialValue="Viêm dạ dày mạn / Rối loạn tiền đình (K29.5 - H81.9)"
              >
                <Input.TextArea rows={2} placeholder="Mã ICD-10 và tên bệnh..." />
              </Form.Item>

              <Form.Item label="Hướng xử trí / Điều trị" name="huong_dieu_tri">
                <Input.TextArea
                  rows={2}
                  placeholder="Kê đơn thuốc thang đông y, hướng dẫn sắc thuốc, tái khám..."
                />
              </Form.Item>
            </Card>
          </Col>

          {/* Tứ Chẩn & Ghi chú lâm sàng */}
          <Col xs={24} lg={16}>
            <Card
              title={
                <Space>
                  <FileTextOutlined style={{ color: '#0e7490' }} />
                  <span>Tứ chẩn Y học Cổ truyền</span>
                </Space>
              }
              bordered={false}
            >
              <Tabs
                defaultActiveKey="vong"
                items={[
                  {
                    key: 'vong',
                    label: 'Vọng chẩn (Nhìn)',
                    children: (
                      <div>
                        <Form.Item
                          label="Thần sắc & Hình thái"
                          name="vong_than_sac"
                          initialValue="Sắc mặt hơi vàng nhạt, tinh thần mệt mỏi, dáng người gầy"
                        >
                          <Input.TextArea rows={2} />
                        </Form.Item>
                        <Row gutter={12}>
                          <Col span={12}>
                            <Form.Item
                              label="Chất lưỡi"
                              name="vong_chat_luoi"
                              initialValue="Chất lưỡi nhạt, rìa có dấu hằn răng"
                            >
                              <Input />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              label="Rêu lưỡi"
                              name="vong_reu_luoi"
                              initialValue="Rêu trắng mỏng, hơi nhớt"
                            >
                              <Input />
                            </Form.Item>
                          </Col>
                        </Row>
                      </div>
                    ),
                  },
                  {
                    key: 'van',
                    label: 'Văn chẩn (Nghe - Ngửi)',
                    children: (
                      <div>
                        <Form.Item
                          label="Tiếng nói & Hơi thở"
                          name="van_am_thanh"
                          initialValue="Tiếng nói nhỏ, đoản hơi, thở hụt hơi khi mệt"
                        >
                          <Input.TextArea rows={2} />
                        </Form.Item>
                        <Form.Item label="Mùi dịch cơ thể / Khí thở" name="van_mui">
                          <Input placeholder="Bình thường, không hôi tanh..." />
                        </Form.Item>
                      </div>
                    ),
                  },
                  {
                    key: 'vanhoi',
                    label: 'Vấn chẩn (Hỏi)',
                    children: (
                      <div>
                        <Form.Item
                          label="Hàn nhiệt & Mồ hôi"
                          name="van_han_nhiet"
                          initialValue="Sợ gió, tay chân ấm vừa, tự hãn khi vận động nhẹ"
                        >
                          <Input />
                        </Form.Item>
                        <Form.Item
                          label="Ẩm thực (Ăn uống) & Khẩu vị"
                          name="van_an_uong"
                          initialValue="Ăn uống kém tiêu, đầy chướng bụng sau ăn, miệng nhạt"
                        >
                          <Input />
                        </Form.Item>
                        <Row gutter={12}>
                          <Col span={12}>
                            <Form.Item
                              label="Đại tiểu tiện"
                              name="van_tieu_tien"
                              initialValue="Phân nát, đi 2 lần/ngày, tiểu đêm 1 lần"
                            >
                              <Input />
                            </Form.Item>
                          </Col>
                          <Col span={12}>
                            <Form.Item
                              label="Giấc ngủ"
                              name="van_giac_ngu"
                              initialValue="Khó vào giấc ngủ, ngủ chập chờn hay mộng mị"
                            >
                              <Input />
                            </Form.Item>
                          </Col>
                        </Row>
                      </div>
                    ),
                  },
                  {
                    key: 'thiet',
                    label: 'Thiết chẩn (Xem mạch & Sờ nắn)',
                    children: (
                      <div>
                        <Form.Item
                          label="Mạch tượng"
                          name="thiet_mach"
                          initialValue="Mạch Trầm Nhược, Tả Quan huyền tế, Hữu Quan vô lực"
                        >
                          <Input.TextArea rows={2} />
                        </Form.Item>
                        <Form.Item
                          label="Xúc chẩn (Bụng, Cơ xương khớp)"
                          name="thiet_bung"
                          initialValue="Vùng thượng vị ấn vào tức nhẹ, thích ấm, chườm nóng dễ chịu"
                        >
                          <Input.TextArea rows={2} />
                        </Form.Item>
                      </div>
                    ),
                  },
                ]}
              />

              <Divider />

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <Button>Chỉ định Vật lý trị liệu</Button>
                <Button type="primary" style={{ backgroundColor: '#0e7490' }}>
                  Chuyển sang Kê đơn thuốc
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default ClinicalPage;
