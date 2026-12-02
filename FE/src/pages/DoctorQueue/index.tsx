import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Empty, message, Space, Table, Tag, Typography } from 'antd';
import { CheckCircleOutlined, ReloadOutlined, UserOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useNavigate } from 'react-router-dom';
import apiClient from '@/services/apiClient';
import { useClinic } from '@/context/ClinicContext';

const { Title, Text } = Typography;

interface QueueVisit {
  lan_kham_id: string;
  so_lan_kham: number;
  tao_luc: string;
  benh_nhan: {
    benh_nhan_id: string;
    ma_benh_nhan: string;
    ho_ten: string;
    so_dien_thoai?: string | null;
    gioi_tinh?: string | null;
  };
  lich_hen?: { ly_do_kham?: string | null } | null;
}

export const DoctorQueuePage: React.FC = () => {
  const [queue, setQueue] = useState<QueueVisit[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser, selectPatient } = useClinic();
  const navigate = useNavigate();

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const raw = await apiClient.get('/visits/queue');
      const data = (raw as any)?.data ?? raw;
      setQueue(Array.isArray(data) ? data : []);
    } catch {
      message.error('Không thể tải danh sách bệnh nhân chờ khám');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadQueue(); }, [loadQueue]);

  const claimPatient = async (visit: QueueVisit) => {
    if (!currentUser?.staffId) {
      message.error('Tài khoản chưa được liên kết với hồ sơ nhân viên');
      return;
    }
    try {
      await apiClient.post(`/visits/${visit.lan_kham_id}/claim`, { nhan_vien_id: currentUser.staffId });
      message.success(`Đã nhận bệnh nhân ${visit.benh_nhan.ho_ten}`);
      selectPatient(visit.benh_nhan.benh_nhan_id);
      setQueue((items) => items.filter((item) => item.lan_kham_id !== visit.lan_kham_id));
      navigate('/patients');
    } catch {
      message.error('Bệnh nhân đã được bác sĩ khác tiếp nhận hoặc không còn trong hàng đợi');
      void loadQueue();
    }
  };

  const columns: ColumnsType<QueueVisit> = [
    { title: 'STT', key: 'index', render: (_, __, index) => index + 1 },
    { title: 'Mã bệnh nhân', dataIndex: ['benh_nhan', 'ma_benh_nhan'], key: 'code' },
    {
      title: 'Bệnh nhân', key: 'patient', render: (_, item) => (
        <Space>
          <UserOutlined style={{ color: '#059669' }} />
          <div><Text strong>{item.benh_nhan.ho_ten}</Text><br /><Text type="secondary">{item.benh_nhan.so_dien_thoai || 'Chưa có SĐT'}</Text></div>
        </Space>
      ),
    },
    { title: 'Lý do khám', key: 'reason', render: (_, item) => item.lich_hen?.ly_do_kham || 'Đăng ký trực tiếp' },
    { title: 'Thời gian vào hàng đợi', key: 'time', render: (_, item) => new Date(item.tao_luc).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) },
    { title: 'Trạng thái', key: 'status', render: () => <Tag color="warning">Chờ bác sĩ nhận</Tag> },
    { title: 'Thao tác', key: 'action', render: (_, item) => <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => void claimPatient(item)}>Nhận bệnh nhân</Button> },
  ];

  return <div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
      <div><Title level={3} style={{ margin: 0 }}>Danh sách bệnh nhân chờ khám</Title><Text type="secondary">Bác sĩ chọn một bệnh nhân để bắt đầu lượt khám</Text></div>
      <Button icon={<ReloadOutlined />} onClick={() => void loadQueue()} loading={loading}>Làm mới</Button>
    </div>
    <Card bordered={false}>
      {queue.length ? <Table rowKey="lan_kham_id" loading={loading} columns={columns} dataSource={queue} pagination={false} /> : <Empty description="Hiện không có bệnh nhân chờ khám" />}
    </Card>
  </div>;
};

export default DoctorQueuePage;
