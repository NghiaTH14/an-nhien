import React from 'react';
import {
  Card,
  Tabs,
  Form,
  Input,
  Button,
  Typography,
  Row,
  Col,
  Switch,
  Table,
  Tag,
} from 'antd';
import { SaveOutlined, SettingOutlined, HistoryOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useClinic } from '@/context/ClinicContext';
import { AuditLog } from '@/types';

const { Title, Text } = Typography;

export const SettingsPage: React.FC = () => {
  const { clinicSettings, updateClinicSettings, auditLogs } = useClinic();
  const [form] = Form.useForm();

  const handleSave = (values: any) => {
    updateClinicSettings({
      name: values.name,
      address: values.address,
      phone: values.phone,
      email: values.email,
      taxCode: values.taxCode,
      licenseNumber: values.licenseNumber,
      defaultExamFee: Number(values.defaultExamFee),
      enableAutoDispense: values.enableAutoDispense,
    });
  };

  const auditColumns: ColumnsType<AuditLog> = [
    {
      title: 'Thời gian',
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 170,
      render: (val) => <span style={{ fontSize: 12, color: '#64748b' }}>{val}</span>,
    },
    {
      title: 'Người thực hiện',
      dataIndex: 'userName',
      key: 'userName',
      width: 170,
      render: (val) => <Text strong>{val}</Text>,
    },
    {
      title: 'Hành động',
      dataIndex: 'action',
      key: 'action',
      width: 160,
      render: (val) => {
        let color = 'blue';
        if (val.includes('KÊ ĐƠN') || val.includes('BỐC THUỐC')) color = 'green';
        if (val.includes('THU NGÂN') || val.includes('HOÀN TIỀN')) color = 'gold';
        if (val.includes('XÓA')) color = 'red';
        return <Tag color={color}>{val}</Tag>;
      },
    },
    {
      title: 'Đối tượng',
      dataIndex: 'target',
      key: 'target',
      width: 130,
      render: (val) => <Tag color="cyan">{val}</Tag>,
    },
    {
      title: 'Chi tiết thao tác (nhat_ky_thay_doi)',
      dataIndex: 'detail',
      key: 'detail',
    },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '24px', backgroundColor: '#f1f5f9' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <Card
          bordered={false}
          style={{
            borderRadius: 16,
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            marginBottom: 20,
          }}
        >
          <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: 16, marginBottom: 20 }}>
            <Title level={4} style={{ margin: 0, color: '#0f172a' }}>
              Thiết Lập Cơ Sở & Nhật Ký Hệ Thống
            </Title>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Cấu hình thông tin cơ sở phòng khám (phong_kham) và theo dõi nhật ký thay đổi (nhat_ky_thay_doi)
            </Text>
          </div>

          <Tabs
            defaultActiveKey="config"
            items={[
              {
                key: 'config',
                label: (
                  <span>
                    <SettingOutlined style={{ marginRight: 6 }} />
                    Cấu Hình Cơ Sở Phòng Khám
                  </span>
                ),
                children: (
                  <Form
                    form={form}
                    layout="vertical"
                    initialValues={clinicSettings}
                    onFinish={handleSave}
                    style={{ maxWidth: 760 }}
                  >
                    <Form.Item
                      name="name"
                      label={<span style={{ fontSize: 12, fontWeight: 700 }}>Tên cơ sở phòng khám</span>}
                      rules={[{ required: true }]}
                    >
                      <Input />
                    </Form.Item>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          name="phone"
                          label={<span style={{ fontSize: 12, fontWeight: 700 }}>Hotline tiếp đón</span>}
                        >
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          name="email"
                          label={<span style={{ fontSize: 12, fontWeight: 700 }}>Email liên hệ</span>}
                        >
                          <Input />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item
                      name="address"
                      label={<span style={{ fontSize: 12, fontWeight: 700 }}>Địa chỉ phòng khám</span>}
                    >
                      <Input />
                    </Form.Item>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          name="taxCode"
                          label={<span style={{ fontSize: 12, fontWeight: 700 }}>Mã số thuế cơ sở</span>}
                        >
                          <Input />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          name="licenseNumber"
                          label={<span style={{ fontSize: 12, fontWeight: 700 }}>Số giấy phép hoạt động khám chữa bệnh</span>}
                        >
                          <Input />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          name="defaultExamFee"
                          label={<span style={{ fontSize: 12, fontWeight: 700 }}>Giá công khám tiêu chuẩn (VNĐ)</span>}
                        >
                          <Input type="number" step={10000} addonAfter="₫" />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item
                          name="enableAutoDispense"
                          label={<span style={{ fontSize: 12, fontWeight: 700 }}>Tự động tạo phiếu bốc thuốc khi bác sĩ ký đơn</span>}
                          valuePropName="checked"
                        >
                          <Switch />
                        </Form.Item>
                      </Col>
                    </Row>

                    <div style={{ marginTop: 16 }}>
                      <Button
                        type="primary"
                        htmlType="submit"
                        icon={<SaveOutlined />}
                        style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
                      >
                        Lưu Cấu Hình
                      </Button>
                    </div>
                  </Form>
                ),
              },
              {
                key: 'audit',
                label: (
                  <span>
                    <HistoryOutlined style={{ marginRight: 6 }} />
                    Nhật Ký Thay Đổi Dữ Liệu ({auditLogs.length})
                  </span>
                ),
                children: (
                  <div>
                    <div style={{ marginBottom: 12, fontSize: 12, color: '#64748b' }}>
                      Theo dõi lịch sử thêm, sửa, xóa dữ liệu bệnh nhân, đơn thuốc, thanh toán (Audit Trail)
                    </div>
                    <Table
                      columns={auditColumns}
                      dataSource={auditLogs}
                      rowKey="id"
                      pagination={{ pageSize: 10 }}
                    />
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
