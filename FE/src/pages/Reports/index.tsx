import React from 'react';
import { Card, Row, Col, Typography, Space, Timeline } from 'antd';
import {
  UsergroupAddOutlined,
  ThunderboltOutlined,
  MedicineBoxOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useClinic } from '@/context/ClinicContext';

const { Title, Text } = Typography;

export const ReportsPage: React.FC = () => {
  const { patients, activities } = useClinic();

  const totalPatients = patients.length;
  const totalProcedures = patients.reduce(
    (acc, pat) => acc + (pat.procedures?.length || 0),
    0
  );
  const totalPrescriptions = patients.filter(
    (pat) => (pat.prescription?.length || 0) > 0
  ).length;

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
          <div style={{ marginBottom: 24, borderBottom: '1px solid #f1f5f9', paddingBottom: 16 }}>
            <Title level={4} style={{ margin: 0, color: '#0f172a' }}>
              Thống Kê Hoạt Động Phòng Khám
            </Title>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Tổng hợp số lượng bệnh nhân, thủ thuật đã thực hiện và hoạt động điều trị
            </Text>
          </div>

          {/* 3 KPI Cards */}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col xs={24} sm={8}>
              <div
                style={{
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: 12,
                  padding: '20px 24px',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#047857',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  <UsergroupAddOutlined style={{ marginRight: 6 }} />
                  Tổng số bệnh nhân
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: '#064e3b',
                    marginTop: 8,
                  }}
                >
                  {totalPatients}
                </div>
              </div>
            </Col>

            <Col xs={24} sm={8}>
              <div
                style={{
                  backgroundColor: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: 12,
                  padding: '20px 24px',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#1d4ed8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  <ThunderboltOutlined style={{ marginRight: 6 }} />
                  Thủ thuật đã chỉ định
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: '#1e3a8a',
                    marginTop: 8,
                  }}
                >
                  {totalProcedures}
                </div>
              </div>
            </Col>

            <Col xs={24} sm={8}>
              <div
                style={{
                  backgroundColor: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: 12,
                  padding: '20px 24px',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#b45309',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  <MedicineBoxOutlined style={{ marginRight: 6 }} />
                  Đơn thuốc đã kê
                </div>
                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: '#78350f',
                    marginTop: 8,
                  }}
                >
                  {totalPrescriptions}
                </div>
              </div>
            </Col>
          </Row>

          {/* Recent Activities */}
          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 20 }}>
            <Title level={5} style={{ marginBottom: 16, color: '#334155' }}>
              <ClockCircleOutlined style={{ marginRight: 8, color: '#059669' }} />
              Nhật ký hoạt động gần đây
            </Title>

            <Timeline
              items={activities.map((act) => ({
                color: act.type === 'patient' ? 'green' : act.type === 'procedure' ? 'blue' : 'gold',
                children: (
                  <div>
                    <Space>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>
                        [{act.time}]
                      </span>
                      <span style={{ fontSize: 13, color: '#1e293b' }}>{act.text}</span>
                    </Space>
                  </div>
                ),
              }))}
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ReportsPage;
