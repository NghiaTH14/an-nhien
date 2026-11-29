import React, { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Tabs,
  Tag,
  Space,
  Input,
  Typography,
  Row,
  Col,
  Statistic,
  Badge,
} from 'antd';
import { PlusOutlined, SearchOutlined, AlertOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { DuocLieu } from '@/types';

const { Title, Text } = Typography;

const mockHerbs: DuocLieu[] = [
  {
    id: '1',
    ma_duoc_lieu: 'DL-001',
    ten_duoc_lieu: 'Đương Quy',
    ten_khoa_hoc: 'Angelica sinensis',
    bo_phan_dung: 'Rễ',
    tinh_vi_quy_kinh: 'Ngọt, cay, ấm. Quy kinh Can, Tâm, Tỳ',
    cong_dung: 'Bổ huyết, hoạt huyết, điều kinh, giảm đau',
    don_vi_tinh: 'gam',
    gia_nhap: 450,
    gia_ban: 700,
    ton_kho: 2500, // 2.5 kg
  },
  {
    id: '2',
    ma_duoc_lieu: 'DL-002',
    ten_duoc_lieu: 'Bạch Thược',
    ten_khoa_hoc: 'Paeonia lactiflora',
    bo_phan_dung: 'Rễ',
    tinh_vi_quy_kinh: 'Chua, đắng, hơi hàn. Quy kinh Can, Tỳ',
    cong_dung: 'Dưỡng huyết, liễm âm, nhu can chỉ thống',
    don_vi_tinh: 'gam',
    gia_nhap: 300,
    gia_ban: 450,
    ton_kho: 8200, // 8.2 kg
  },
  {
    id: '3',
    ma_duoc_lieu: 'DL-003',
    ten_duoc_lieu: 'Bạch Truật',
    ten_khoa_hoc: 'Atractylodes macrocephala',
    bo_phan_dung: 'Thân rễ',
    tinh_vi_quy_kinh: 'Đắng, ngọt, ấm. Quy kinh Tỳ, Vị',
    cong_dung: 'Kiện tỳ ích khí, táo thấp lợi thủy',
    don_vi_tinh: 'gam',
    gia_nhap: 350,
    gia_ban: 500,
    ton_kho: 4000,
  },
  {
    id: '4',
    ma_duoc_lieu: 'DL-004',
    ten_duoc_lieu: 'Xuyên Khung',
    ten_khoa_hoc: 'Ligusticum striatum',
    bo_phan_dung: 'Thân rễ',
    tinh_vi_quy_kinh: 'Cay, ấm. Quy kinh Can, Đởm, Tâm bào',
    cong_dung: 'Hoạt huyết hành khí, khứ phong chỉ thống',
    don_vi_tinh: 'gam',
    gia_nhap: 400,
    gia_ban: 600,
    ton_kho: 12000,
  },
  {
    id: '5',
    ma_duoc_lieu: 'DL-005',
    ten_duoc_lieu: 'Nhân Sâm (Đảng Sâm)',
    ten_khoa_hoc: 'Codonopsis pilosula',
    bo_phan_dung: 'Rễ',
    tinh_vi_quy_kinh: 'Ngọt, bình. Quy kinh Tỳ, Phế',
    cong_dung: 'Bổ trung ích khí, sinh tân dưỡng huyết',
    don_vi_tinh: 'gam',
    gia_nhap: 600,
    gia_ban: 900,
    ton_kho: 1500,
  },
];

const mockPresetFormulas = [
  {
    id: '1',
    ten: 'Bát Trân Thang',
    xuatXu: 'Chính Thể Loại Yếu',
    congDung: 'Bổ ích khí huyết lưỡng hư',
    soVi: 8,
    thanhPhan: 'Nhân sâm, Bạch truật, Phục linh, Cam thảo, Đương quy, Bạch thược, Xuyên khung, Thục địa',
  },
  {
    id: '2',
    ten: 'Tiêu Dao Tán',
    xuatXu: 'Thái Bình Huệ Dân Hòa Tễ Cục Phương',
    congDung: 'Sơ can giải uất, kiện tỳ dưỡng huyết',
    soVi: 6,
    thanhPhan: 'Sài hồ, Đương quy, Bạch thược, Bạch truật, Phục linh, Chích cam thảo',
  },
  {
    id: '3',
    ten: 'Độc Hoạt Tang Ký Sinh Thang',
    xuatXu: 'Thiên Kim Phương',
    congDung: 'Ích can thận, bổ khí huyết, khứ phong thấp, chỉ tý thống',
    soVi: 15,
    thanhPhan: 'Độc hoạt, Tang ký sinh, Đỗ trọng, Ngưu tất, Tế tân, Tần giao, Phục linh, Quế tâm...',
  },
];

export const PharmacyPage: React.FC = () => {
  const [herbs] = useState<DuocLieu[]>(mockHerbs);
  const [searchText, setSearchText] = useState('');

  const herbColumns: ColumnsType<DuocLieu> = [
    {
      title: 'Mã DL',
      dataIndex: 'ma_duoc_lieu',
      key: 'ma_duoc_lieu',
      render: (val) => <Text strong>{val}</Text>,
    },
    {
      title: 'Tên Dược liệu',
      dataIndex: 'ten_duoc_lieu',
      key: 'ten_duoc_lieu',
      render: (val, record) => (
        <div>
          <Text strong>{val}</Text>
          <div style={{ fontSize: 11, color: '#64748b' }}>{record.ten_khoa_hoc}</div>
        </div>
      ),
    },
    {
      title: 'Tính vị quy kinh',
      dataIndex: 'tinh_vi_quy_kinh',
      key: 'tinh_vi_quy_kinh',
      ellipsis: true,
    },
    {
      title: 'Công dụng chính',
      dataIndex: 'cong_dung',
      key: 'cong_dung',
      ellipsis: true,
    },
    {
      title: 'Tồn kho',
      dataIndex: 'ton_kho',
      key: 'ton_kho',
      render: (val) => {
        const kg = (val / 1000).toFixed(1);
        if (val < 3000) {
          return (
            <Badge status="error" text={<Text type="danger">{kg} kg (Sắp hết)</Text>} />
          );
        }
        return <Badge status="success" text={`${kg} kg`} />;
      },
    },
    {
      title: 'Giá nhập (đ/g)',
      dataIndex: 'gia_nhap',
      key: 'gia_nhap',
      render: (val) => `${val.toLocaleString()} ₫`,
    },
    {
      title: 'Giá bán (đ/g)',
      dataIndex: 'gia_ban',
      key: 'gia_ban',
      render: (val) => <Text strong>{val.toLocaleString()} ₫</Text>,
    },
    {
      title: 'Hành động',
      key: 'action',
      render: () => (
        <Space size="small">
          <Button size="small">Chi tiết lô</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Quản Lý Kho Dược Liệu & Bài Thuốc
          </Title>
          <Text type="secondary">
            Theo dõi tồn kho, hạn dùng theo lô và danh mục bài thuốc mẫu y học cổ truyền
          </Text>
        </div>
        <Space>
          <Button icon={<PlusOutlined />}>Tạo bài thuốc mẫu</Button>
          <Button type="primary" icon={<PlusOutlined />}>
            Nhập kho dược liệu
          </Button>
        </Space>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic title="Tổng danh mục dược liệu" value={186} suffix="vị thuốc" />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic
              title="Dược liệu cảnh báo sắp hết"
              value={4}
              valueStyle={{ color: '#ef4444' }}
              prefix={<AlertOutlined />}
              suffix="vị"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic title="Bài thuốc cổ phương mẫu" value={42} suffix="bài" />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false}>
            <Statistic
              title="Tổng giá trị kho ước tính"
              value={145800000}
              suffix="₫"
              valueStyle={{ color: '#0e7490' }}
            />
          </Card>
        </Col>
      </Row>

      <Card bordered={false}>
        <Tabs
          defaultActiveKey="herbs"
          items={[
            {
              key: 'herbs',
              label: 'Danh mục & Tồn kho Dược liệu',
              children: (
                <div>
                  <div style={{ marginBottom: 16 }}>
                    <Input
                      placeholder="Tìm vị thuốc theo tên hoặc tính vị..."
                      prefix={<SearchOutlined />}
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      style={{ width: 320 }}
                      allowClear
                    />
                  </div>
                  <Table
                    columns={herbColumns}
                    dataSource={herbs.filter((h) =>
                      h.ten_duoc_lieu.toLowerCase().includes(searchText.toLowerCase())
                    )}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                  />
                </div>
              ),
            },
            {
              key: 'formulas',
              label: 'Bài thuốc mẫu cổ phương',
              children: (
                <Table
                  dataSource={mockPresetFormulas}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  columns={[
                    {
                      title: 'Tên bài thuốc',
                      dataIndex: 'ten',
                      key: 'ten',
                      render: (val) => <Text strong>{val}</Text>,
                    },
                    { title: 'Xuất xứ', dataIndex: 'xuatXu', key: 'xuatXu' },
                    { title: 'Công dụng', dataIndex: 'congDung', key: 'congDung' },
                    {
                      title: 'Số vị thuốc',
                      dataIndex: 'soVi',
                      key: 'soVi',
                      render: (val) => <Tag color="blue">{val} vị</Tag>,
                    },
                    {
                      title: 'Thành phần tiêu biểu',
                      dataIndex: 'thanhPhan',
                      key: 'thanhPhan',
                      ellipsis: true,
                    },
                    {
                      title: 'Hành động',
                      key: 'act',
                      render: () => (
                        <Space>
                          <Button size="small">Chi tiết liều lượng</Button>
                          <Button size="small" type="primary">
                            Kê đơn theo bài
                          </Button>
                        </Space>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default PharmacyPage;
