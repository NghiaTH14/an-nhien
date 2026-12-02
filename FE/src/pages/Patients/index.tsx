import React, { useState, useEffect } from 'react';
import {
  Row,
  Col,
  Input,
  Button,
  Tag,
  Tabs,
  Form,
  Select,
  Modal,
  Space,
  Empty,
  Popconfirm,
  Card,
  Timeline,
} from 'antd';
import {
  SearchOutlined,
  UserAddOutlined,
  DeleteOutlined,
  SaveOutlined,
  PlusOutlined,
  HeartOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  MedicineBoxOutlined,
  HistoryOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useClinic } from '@/context/ClinicContext';
import type { PreviousVisit } from '@/types';

export const PatientsPage: React.FC = () => {
  const {
    currentUser,
    patients,
    activePatientId,
    selectPatient,
    addPatient,
    updatePatient,
    deletePatient,
    claimPatient,
    updatePatientExamination,
    procedures,
    addPatientProcedure,
    removePatientProcedure,
    medicines,
    addPatientPrescription,
    applyPresetFormula,
    presetFormulas,
    removePatientPrescription,
    finalizePrescription,
  } = useClinic();

  const canExamine = currentUser?.role === 'doctor';

  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState(canExamine ? 'vitals' : 'timeline');

  // Examination form
  const [examForm] = Form.useForm();
  const [addPatForm] = Form.useForm();
  const [editPatForm] = Form.useForm();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Procedure and Medicine selection form
  const [selectedProcId, setSelectedProcId] = useState<string>('');
  const [selectedMedId, setSelectedMedId] = useState<string>('');
  const [medQty, setMedQty] = useState<number>(10);
  const [selectedVisit, setSelectedVisit] = useState<PreviousVisit | null>(null);

  const activePatient = patients.find((p) => p.id === activePatientId);

  const openEditPatient = () => {
    if (!activePatient) return;
    editPatForm.setFieldsValue({ name: activePatient.name, phone: activePatient.phone, yob: activePatient.yob, gender: activePatient.gender, bhyt: activePatient.bhyt, address: activePatient.address, symptom: activePatient.symptom });
    setIsEditModalOpen(true);
  };

  const handleEditPatient = async (values: any) => {
    if (!activePatient) return;
    await updatePatient(activePatient.id, { name: values.name, phone: values.phone, yob: Number(values.yob), gender: values.gender, bhyt: values.bhyt, address: values.address, symptom: values.symptom });
    setIsEditModalOpen(false);
  };

  // Sync exam form when active patient changes
  useEffect(() => {
    if (activePatient) {
      examForm.setFieldsValue({
        bp: activePatient.vitals.bp || '',
        pulse: activePatient.vitals.pulse || '',
        temp: activePatient.vitals.temp || '',
        weight: activePatient.vitals.weight || '',
        vong: activePatient.tuChan.vong || '',
        van: activePatient.tuChan.van || '',
        vanAn: activePatient.tuChan.vanAn || '',
        thiet: activePatient.tuChan.thiet || '',
        diagnosis: activePatient.diagnosis || '',
      });
    }
  }, [activePatient, examForm]);

  useEffect(() => {
    if (!canExamine && activeSubTab !== 'timeline') setActiveSubTab('timeline');
  }, [canExamine, activeSubTab]);

  useEffect(() => {
    if (procedures.length > 0 && !selectedProcId) {
      setSelectedProcId(procedures[0].id);
    }
    if (medicines.length > 0 && !selectedMedId) {
      setSelectedMedId(medicines[0].id);
    }
  }, [procedures, medicines, selectedProcId, selectedMedId]);

  // Filter patients
  const filteredPatients = patients.filter((p) => {
    const matchText =
      p.name.toLowerCase().includes(searchText.toLowerCase()) ||
      p.id.toLowerCase().includes(searchText.toLowerCase()) ||
      p.phone.includes(searchText);
    const matchStatus = p.status === 'Chờ khám' || p.status === 'Đang khám';
    const selectedStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchText && matchStatus && selectedStatus;
  }).sort((a, b) => {
    const aTime = a.queueTime ? new Date(a.queueTime).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.queueTime ? new Date(b.queueTime).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });

  const handleSaveExam = (values: any) => {
    if (!activePatient) return;
    updatePatientExamination(
      activePatient.id,
      {
        bp: values.bp,
        pulse: values.pulse,
        temp: values.temp,
        weight: values.weight,
      },
      {
        vong: values.vong,
        van: values.van,
        vanAn: values.vanAn,
        thiet: values.thiet,
      },
      values.diagnosis
    );
  };

  const handleCreatePatient = (values: any) => {
    addPatient({
      name: values.name,
      yob: Number(values.yob),
      gender: values.gender,
      phone: values.phone,
      bhyt: values.bhyt,
      address: values.address,
      symptom: values.symptom,
    });
    setIsAddModalOpen(false);
    addPatForm.resetFields();
  };

  const totalProcedureCost = (activePatient?.procedures || []).reduce(
    (sum, p) => sum + Number(p.price || 0),
    0
  );

  const totalPrescriptionCost = (activePatient?.prescription || []).reduce(
    (sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0),
    0
  );

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      {/* Left Column: Patient List (340px) */}
      <div
        style={{
          width: 340,
          backgroundColor: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        {/* Header with Title and Add Button */}
        <div
          style={{
            padding: '14px 16px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>
              Danh Sách Bệnh Nhân
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              {patients.length} hồ sơ trong hệ thống
            </div>
          </div>
          <Button
            type="primary"
            size="small"
            icon={<UserAddOutlined />}
            onClick={() => setIsAddModalOpen(true)}
            style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
          >
            Tiếp nhận
          </Button>
        </div>

        {/* Search & Status Filter */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
          <Input
            placeholder="Tìm theo tên, SĐT..."
            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            size="middle"
            style={{ borderRadius: 8, marginBottom: 8 }}
          />

          <Select
            size="small"
            value={filterStatus}
            onChange={setFilterStatus}
            style={{ width: '100%' }}
            options={[
              { value: 'all', label: 'Tất cả trạng thái' },
              { value: 'Đang khám', label: '🟢 Đang khám' },
              { value: 'Chờ khám', label: '🟡 Chờ khám' },
            ]}
          />
        </div>

        {/* Scrollable Patient Card List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
          {filteredPatients.length === 0 ? (
            <Empty description={patients.length === 0 ? 'Không còn bệnh nhân nào' : 'Không tìm thấy bệnh nhân phù hợp'} style={{ marginTop: 40 }} />
          ) : (
            filteredPatients.map((pat) => {
              const isSelected = pat.id === activePatientId;
              const statusColor =
                pat.status === 'Đang khám'
                  ? 'success'
                  : pat.status === 'Chờ khám'
                  ? 'warning'
                  : 'default';

              return (
                <div
                  key={pat.id}
                  onClick={() => selectPatient(pat.id)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    marginBottom: 10,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    border: isSelected ? '2px solid #059669' : '1px solid #e2e8f0',
                    backgroundColor: isSelected ? '#ecfdf5' : '#ffffff',
                    boxShadow: isSelected
                      ? '0 4px 6px -1px rgba(5, 150, 105, 0.1)'
                      : '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <div>
                      <span style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>
                        {pat.name}
                      </span>
                      <span style={{ fontSize: 11, color: '#64748b', marginLeft: 6 }}>
                        ({pat.gender}, {pat.yob})
                      </span>
                    </div>
                    <Tag
                      color={statusColor}
                      style={{
                        margin: 0,
                        fontSize: 10,
                        fontWeight: 600,
                        borderRadius: 6,
                        padding: '0 6px',
                      }}
                    >
                      {pat.status}
                    </Tag>
                  </div>

                  <div style={{ fontSize: 11, color: '#475569', display: 'flex', justifyContent: 'flex-end' }}>
                    <span>SĐT: {pat.phone} · Đã khám: {pat.visitCount || 0} lần</span>
                  </div>

                  {canExamine && pat.status === 'Chờ khám' && (
                    <Button
                      type="primary"
                      size="small"
                      block
                      icon={<CheckCircleOutlined />}
                      disabled={!pat.visitId}
                      onClick={(event) => {
                        event.stopPropagation();
                        void claimPatient(pat.id);
                      }}
                      style={{ marginTop: 8, backgroundColor: '#059669', borderColor: '#059669' }}
                    >
                      {pat.visitId ? 'Tiếp nhận bệnh nhân' : 'Chưa vào hàng đợi'}
                    </Button>
                  )}

                  {pat.symptom && (
                    <div
                      style={{
                        fontSize: 11,
                        color: '#64748b',
                        marginTop: 4,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      Triệu chứng: {pat.symptom}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Patient Detail & Examination Area (flex-1) */}
      {!canExamine && activePatient && (
        <div style={{ flex: 1, padding: 24, backgroundColor: '#f8fafc' }}>
          <Card title="Thông tin bệnh nhân" bordered={false}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div><b>Họ tên:</b> {activePatient.name}</div>
              <div><b>Số điện thoại:</b> {activePatient.phone}</div>
              <div><b>Năm sinh:</b> {activePatient.yob || 'Chưa cập nhật'}</div>
              <div><b>Giới tính:</b> {activePatient.gender}</div>
              <div><b>Địa chỉ:</b> {activePatient.address || 'Chưa cập nhật'}</div>
              <Button type="primary" onClick={openEditPatient}>Chỉnh sửa thông tin</Button>
            </Space>
          </Card>
        </div>
      )}

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#ffffff',
          overflow: 'hidden',
          ...(canExamine ? {} : { display: 'none' }),
        }}
      >
        {!activePatient ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#f8fafc',
            }}
          >
            <Empty description={canExamine ? (patients.some((item) => item.status === 'Chờ khám') ? 'Mời bệnh nhân tiếp theo' : 'Không còn bệnh nhân nào đang chờ khám') : 'Vui lòng chọn bệnh nhân để chỉnh sửa thông tin'} />
          </div>
        ) : (
          <>
            {/* Patient Header Bar */}
            <div
              style={{
                padding: '14px 24px',
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <Space align="center" size="middle">
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      backgroundColor: '#ecfdf5',
                      color: '#047857',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      fontWeight: 700,
                    }}
                  >
                    {activePatient.name.charAt(0)}
                  </div>
                  <div>
                    <Space>
                      <span style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                        {activePatient.name}
                      </span>
                      <Tag color="green">{activePatient.gender}</Tag>
                      <span style={{ fontSize: 12, color: '#64748b' }}>
                        Sinh năm: {activePatient.yob} ({new Date().getFullYear() - activePatient.yob} tuổi)
                      </span>
                    </Space>
                    <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                      <span style={{ marginRight: 16 }}>
                        📞 <b>{activePatient.phone}</b>
                      </span>
                      <span style={{ marginRight: 16 }}>
                        🏥 BHYT: <b>{activePatient.bhyt || 'Không'}</b>
                      </span>
                      <span>📍 Địa chỉ: {activePatient.address || 'Chưa cập nhật'}</span>
                    </div>
                  </div>
                </Space>
              </div>

              <Space>
                <Tag
                  color={
                    activePatient.status === 'Đang khám'
                      ? 'processing'
                      : activePatient.status === 'Chờ khám'
                      ? 'warning'
                      : 'success'
                  }
                  style={{ fontSize: 12, padding: '2px 10px', borderRadius: 6 }}
                >
                  {activePatient.status}
                </Tag>

                <Popconfirm
                  title="Xóa hồ sơ bệnh nhân này?"
                  description="Thao tác này không thể hoàn tác."
                  onConfirm={() => deletePatient(activePatient.id)}
                  okText="Xóa"
                  cancelText="Hủy"
                  okButtonProps={{ danger: true }}
                >
                  <Button danger size="small" icon={<DeleteOutlined />}>
                    Xóa hồ sơ
                  </Button>
                </Popconfirm>
              </Space>
            </div>

            {/* Sub-tabs Navigation */}
            <div style={{ backgroundColor: '#f8fafc', padding: '0 24px', borderBottom: '1px solid #e2e8f0' }}>
              {canExamine ? <Tabs
                activeKey={activeSubTab}
                onChange={setActiveSubTab}
                items={[
                  {
                    key: 'vitals',
                    label: (
                      <span>
                        <HeartOutlined style={{ marginRight: 6 }} />
                        1. Sinh hiệu & Tứ Chẩn
                      </span>
                    ),
                  },
                  {
                    key: 'procedures',
                    label: (
                      <span>
                        <ThunderboltOutlined style={{ marginRight: 6 }} />
                        2. Chỉ Định Thủ Thuật ({activePatient.procedures.length})
                      </span>
                    ),
                  },
                  {
                    key: 'prescription',
                    label: (
                      <span>
                        <MedicineBoxOutlined style={{ marginRight: 6 }} />
                        3. Kê Đơn Thuốc YHCT ({activePatient.prescription.length})
                      </span>
                    ),
                  },
                  {
                    key: 'timeline',
                    label: (
                      <span>
                        <HistoryOutlined style={{ marginRight: 6 }} />
                        4. Lịch Sử Khám ({activePatient.timeline.length})
                      </span>
                    ),
                  },
                ]}
              /> : <div style={{ padding: '12px 0', color: '#64748b', fontSize: 13 }}>Lễ tân chỉ xem hồ sơ và lịch sử khám; phần khám lâm sàng thuộc bác sĩ.</div>}
            </div>

            {/* Sub-tab Content (Scrollable) */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', backgroundColor: '#f8fafc' }}>
              {/* TAB 1: VITALS & TU CHAN */}
              {activeSubTab === 'vitals' && (
                <Form form={examForm} layout="vertical" onFinish={handleSaveExam} style={{ maxWidth: 860, margin: '0 auto' }}>
                  <Card title="Thông tin bệnh nhân" bordered={false} style={{ marginBottom: 16, borderRadius: 12 }}>
                    <Row gutter={16}>
                      <Col span={12}><Form.Item label="Họ và tên"><Input value={activePatient.name} readOnly /></Form.Item></Col>
                      <Col span={12}><Form.Item label="Số điện thoại"><Input value={activePatient.phone} readOnly /></Form.Item></Col>
                      <Col span={8}><Form.Item label="Năm sinh"><Input value={activePatient.yob || ''} readOnly /></Form.Item></Col>
                      <Col span={8}><Form.Item label="Giới tính"><Input value={activePatient.gender} readOnly /></Form.Item></Col>
                      <Col span={8}><Form.Item label="Địa chỉ"><Input value={activePatient.address || 'Chưa cập nhật'} readOnly /></Form.Item></Col>
                    </Row>
                    <Button onClick={openEditPatient}>Chỉnh sửa thông tin bệnh nhân</Button>
                  </Card>

                  {/* Card 1: Sinh hiệu */}
                  <Card
                    title={
                      <Space>
                        <HeartOutlined style={{ color: '#ef4444' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Chỉ Số Sinh Hiệu Ban Đầu
                        </span>
                      </Space>
                    }
                    bordered={false}
                    style={{ marginBottom: 16, borderRadius: 12, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}
                  >
                    <Row gutter={16}>
                      <Col span={6}>
                        <Form.Item name="bp" label={<span style={{ fontSize: 11, fontWeight: 600 }}>Huyết áp (mmHg)</span>}>
                          <Input placeholder="120/80" />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item name="pulse" label={<span style={{ fontSize: 11, fontWeight: 600 }}>Mạch (lần/phút)</span>}>
                          <Input placeholder="80" />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item name="temp" label={<span style={{ fontSize: 11, fontWeight: 600 }}>Nhiệt độ (°C)</span>}>
                          <Input placeholder="36.5" />
                        </Form.Item>
                      </Col>
                      <Col span={6}>
                        <Form.Item name="weight" label={<span style={{ fontSize: 11, fontWeight: 600 }}>Cân nặng (kg)</span>}>
                          <Input placeholder="60" />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>

                  {/* Card 2: Tứ Chẩn Đông Y */}
                  <Card
                    title={
                      <Space>
                        <FileTextOutlined style={{ color: '#059669' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Khám Tứ Chẩn YHCT (Vọng - Văn - Vấn - Thiết)
                        </span>
                      </Space>
                    }
                    bordered={false}
                    style={{ marginBottom: 16, borderRadius: 12, boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }}
                  >
                    <Form.Item
                      name="vong"
                      label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>1. Vọng chẩn (Sắc mặt, hình thể, lưỡi, rêu lưỡi...)</span>}
                    >
                      <Input.TextArea rows={2} placeholder="Sắc mặt hồng nhuận, thể trạng trung bình, chất lưỡi nhạt, rêu lưỡi trắng mỏng..." />
                    </Form.Item>

                    <Form.Item
                      name="van"
                      label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>2. Văn chẩn (Tiếng nói, hơi thở, mùi vị...)</span>}
                    >
                      <Input.TextArea rows={2} placeholder="Tiếng nói trong, hơi thở đều, không có tiếng đoản hơi, không mùi khác thường..." />
                    </Form.Item>

                    <Form.Item
                      name="vanAn"
                      label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>3. Vấn chẩn (Hỏi bệnh sử, ăn uống, ngủ nghỉ, đại tiểu tiện...)</span>}
                    >
                      <Input.TextArea rows={2} placeholder="Đau mỏi thắt lưng, sợ gió lạnh, ăn uống bình thường, đêm ngủ chập chờn..." />
                    </Form.Item>

                    <Form.Item
                      name="thiet"
                      label={<span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>4. Thiết chẩn (Bắt mạch, sờ nắn các vùng đau, cơ khớp...)</span>}
                    >
                      <Input.TextArea rows={2} placeholder="Mạch trầm huyền / trầm hoãn, vùng thắt lưng co cứng cơ nhẹ, ấn đau cự án..." />
                    </Form.Item>

                    <div style={{ backgroundColor: '#ecfdf5', padding: '14px 16px', borderRadius: 8, border: '1px solid #a7f3d0' }}>
                      <Form.Item
                        name="diagnosis"
                        label={<span style={{ fontSize: 12, fontWeight: 700, color: '#065f46' }}>Chẩn đoán sơ bộ / Bệnh danh YHCT & Tây y</span>}
                        style={{ margin: 0 }}
                      >
                        <Input
                          placeholder="VD: Đau lưng do phong hàn thấp / Đau thần kinh tọa (M54.3)"
                          style={{ fontWeight: 600, borderColor: '#059669' }}
                        />
                      </Form.Item>
                    </div>
                  </Card>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<SaveOutlined />}
                      size="large"
                      style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600, borderRadius: 8 }}
                    >
                      Lưu Kết Quả Khám & Tứ Chẩn
                    </Button>
                  </div>
                </Form>
              )}

              {/* TAB 2: PROCEDURES */}
              {activeSubTab === 'procedures' && (
                <div style={{ maxWidth: 860, margin: '0 auto' }}>
                  <Card
                    title={
                      <Space>
                        <ThunderboltOutlined style={{ color: '#059669' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase' }}>
                          Chỉ Định Kỹ Thuật / Thủ Thuật YHCT
                        </span>
                      </Space>
                    }
                    bordered={false}
                    style={{ marginBottom: 16, borderRadius: 12 }}
                  >
                    <Row gutter={16} align="bottom">
                      <Col span={18}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                          Chọn thủ thuật từ danh mục
                        </div>
                        <Select
                          value={selectedProcId}
                          onChange={setSelectedProcId}
                          style={{ width: '100%' }}
                          options={procedures.map((p) => ({
                            value: p.id,
                            label: `${p.name} (${p.code}) - ${Number(p.price || 0).toLocaleString()} VNĐ`,
                          }))}
                        />
                      </Col>
                      <Col span={6}>
                        <Button
                          type="primary"
                          block
                          icon={<PlusOutlined />}
                          onClick={() => {
                            if (selectedProcId && activePatient) {
                              addPatientProcedure(activePatient.id, selectedProcId);
                            }
                          }}
                          style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
                        >
                          Thêm thủ thuật
                        </Button>
                      </Col>
                    </Row>
                  </Card>

                  <Card
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase' }}>
                          Danh Sách Thủ Thuật Đã Chỉ Định
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>
                          Tổng tiền: {totalProcedureCost.toLocaleString()} VNĐ
                        </span>
                      </div>
                    }
                    bordered={false}
                    style={{ borderRadius: 12 }}
                  >
                    {activePatient.procedures.length === 0 ? (
                      <div style={{ color: '#94a3b8', fontStyle: 'italic', padding: '12px 0' }}>
                        Chưa có thủ thuật nào được chỉ định cho bệnh nhân này.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {activePatient.procedures.map((p, idx) => (
                          <div
                            key={idx}
                            style={{
                              padding: '12px 16px',
                              backgroundColor: '#ecfdf5',
                              border: '1px solid #a7f3d0',
                              borderRadius: 8,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <div>
                              <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 13 }}>
                                {p.name}
                              </span>
                              <span style={{ color: '#047857', fontWeight: 600, marginLeft: 12 }}>
                                {Number(p.price || 0).toLocaleString()} VNĐ
                              </span>
                              <span style={{ color: '#64748b', fontSize: 12, marginLeft: 12 }}>
                                (Ngày chỉ định: {p.date})
                              </span>
                            </div>
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => removePatientProcedure(activePatient.id, idx)}
                            />
                          </div>
                        ))}

                        <div
                          style={{
                            marginTop: 12,
                            paddingTop: 12,
                            borderTop: '1px solid #e2e8f0',
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontWeight: 700,
                            fontSize: 14,
                            color: '#0f172a',
                          }}
                        >
                          <span>TỔNG CỘNG TIỀN THỦ THUẬT:</span>
                          <span style={{ color: '#059669' }}>
                            {totalProcedureCost.toLocaleString()} VNĐ
                          </span>
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* TAB 3: PRESCRIPTION */}
              {activeSubTab === 'prescription' && (
                <div style={{ maxWidth: 860, margin: '0 auto' }}>
                  <Card
                    title={
                      <Space>
                        <MedicineBoxOutlined style={{ color: '#059669' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase' }}>
                          Kê Đơn Vị Thuốc YHCT (Thuốc Thang Cổ Phương)
                        </span>
                      </Space>
                    }
                    bordered={false}
                    style={{ marginBottom: 16, borderRadius: 12 }}
                  >
                    {/* Preset formula selector */}
                    <div style={{ marginBottom: 16, padding: '12px 14px', backgroundColor: '#ecfdf5', borderRadius: 8, border: '1px solid #a7f3d0' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#064e3b', marginBottom: 6 }}>
                        💡 Chọn nhanh Bài thuốc cổ phương mẫu:
                      </div>
                      <Select
                        placeholder="Chọn bài thuốc cổ phương để nạp nhanh công thức..."
                        style={{ width: '100%' }}
                        onChange={(val) => {
                          if (val && activePatient) {
                            applyPresetFormula(activePatient.id, val);
                          }
                        }}
                        options={presetFormulas.map((f) => ({
                          value: f.id,
                          label: `${f.name} (${f.source}) - ${f.effect}`,
                        }))}
                      />
                    </div>

                    <Row gutter={16} align="bottom">
                      <Col span={12}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                          Chọn vị thuốc từ kho
                        </div>
                        <Select
                          value={selectedMedId}
                          onChange={setSelectedMedId}
                          style={{ width: '100%' }}
                          options={medicines.map((m) => ({
                            value: m.id,
                            label: `${m.name} (${m.unit}) - ${m.price}đ/${m.unit}`,
                          }))}
                        />
                      </Col>
                      <Col span={6}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                          Khối lượng (gam/thang)
                        </div>
                        <Input
                          type="number"
                          value={medQty}
                          onChange={(e) => setMedQty(Number(e.target.value) || 1)}
                        />
                      </Col>
                      <Col span={6}>
                        <Button
                          type="primary"
                          block
                          icon={<PlusOutlined />}
                          onClick={() => {
                            if (selectedMedId && activePatient && medQty > 0) {
                              addPatientPrescription(activePatient.id, selectedMedId, medQty);
                            }
                          }}
                          style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
                        >
                          Thêm vào đơn
                        </Button>
                      </Col>
                    </Row>
                  </Card>

                  <Card
                    title={
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase' }}>
                          Đơn Thuốc Hiện Tại ({activePatient.prescription.length} vị thuốc)
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: '#059669' }}>
                          Tổng tiền: {totalPrescriptionCost.toLocaleString()} VNĐ
                        </span>
                      </div>
                    }
                    bordered={false}
                    style={{ borderRadius: 12 }}
                  >
                    {activePatient.prescription.length === 0 ? (
                      <div style={{ color: '#94a3b8', fontStyle: 'italic', padding: '12px 0' }}>
                        Chưa có vị thuốc nào trong đơn.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {activePatient.prescription.map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              padding: '10px 16px',
                              backgroundColor: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: 8,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <div>
                              <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 13 }}>
                                {item.name}
                              </span>
                              <span style={{ color: '#475569', marginLeft: 16 }}>
                                Số lượng: <b>{item.qty} {item.unit}</b>
                              </span>
                              <span style={{ color: '#059669', fontWeight: 600, marginLeft: 16 }}>
                                Thành tiền: {(Number(item.qty || 0) * Number(item.price || 0)).toLocaleString()} VNĐ
                              </span>
                            </div>
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={() => removePatientPrescription(activePatient.id, idx)}
                            />
                          </div>
                        ))}

                        <div
                          style={{
                            marginTop: 16,
                            paddingTop: 16,
                            borderTop: '1px solid #e2e8f0',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 13, color: '#475569' }}>
                              Tiền 1 thang ({activePatient.prescription.length} vị): <b>{totalPrescriptionCost.toLocaleString()} ₫</b>
                            </div>
                            <div style={{ fontWeight: 700, fontSize: 15, color: '#064e3b', marginTop: 4 }}>
                              TỔNG TIỀN ĐƠN ({activePatient.packs || 5} THANG):{' '}
                              <span style={{ color: '#059669' }}>
                                {(totalPrescriptionCost * (activePatient.packs || 5)).toLocaleString()} VNĐ
                              </span>
                            </div>
                          </div>
                          <Button
                            type="primary"
                            icon={<CheckCircleOutlined />}
                            size="large"
                            onClick={() => finalizePrescription(activePatient.id)}
                            style={{ backgroundColor: '#047857', borderColor: '#047857', fontWeight: 600, borderRadius: 8 }}
                          >
                            Hoàn Tất Đơn & Chuyển Phòng Bốc Thuốc
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              )}

              {/* TAB 4: TIMELINE */}
              {activeSubTab === 'timeline' && (
                <div style={{ maxWidth: 860, margin: '0 auto' }}>
                  <Card
                    title={
                      <Space>
                        <HistoryOutlined style={{ color: '#059669' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase' }}>
                          Lịch Sử Khám & Điều Trị (Timeline)
                        </span>
                      </Space>
                    }
                    bordered={false}
                    style={{ borderRadius: 12 }}
                  >
                    <Timeline
                      mode="left"
                      items={activePatient.timeline.map((entry, index) => ({
                        color: 'green',
                        children: (
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                              <span style={{ fontWeight: 700, color: '#0f172a', fontSize: 13 }}>
                                {entry.doctor}
                              </span>
                              <span style={{ fontSize: 11, color: '#64748b' }}>{entry.date}</span>
                            </div>
                            <div style={{ color: '#475569', fontSize: 12, lineHeight: 1.6 }}>
                              {entry.summary}
                            </div>
                            {activePatient.visitHistory?.[index] && (
                              <Button type="link" size="small" style={{ padding: 0, marginTop: 4 }} onClick={() => setSelectedVisit(activePatient.visitHistory![index])}>
                                Xem chi tiết lần khám
                              </Button>
                            )}
                          </div>
                        ),
                      }))}
                    />
                  </Card>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Modal: Tiếp Nhận Bệnh Nhân Mới */}
      <Modal
        title={
          <Space>
            <UserAddOutlined style={{ color: '#059669' }} />
            <span>Tiếp Nhận Bệnh Nhân Mới</span>
          </Space>
        }
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        footer={null}
        width={560}
      >
        <Form form={addPatForm} layout="vertical" onFinish={handleCreatePatient}>
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item
                name="name"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Họ và tên bệnh nhân</span>}
                rules={[{ required: true, message: 'Nhập họ và tên' }]}
              >
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="phone"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Số điện thoại</span>}
                rules={[{ required: true, message: 'Nhập SĐT' }]}
              >
                <Input placeholder="0905..." />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="yob"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Năm sinh</span>}
                initialValue={1990}
                rules={[{ required: true }]}
              >
                <Input type="number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="gender"
                label={<span style={{ fontSize: 11, fontWeight: 700 }}>Giới tính</span>}
                initialValue="Nam"
              >
                <Select
                  options={[
                    { value: 'Nam', label: 'Nam' },
                    { value: 'Nữ', label: 'Nữ' },
                    { value: 'Khác', label: 'Khác' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="bhyt" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Mã số thẻ BHYT (nếu có)</span>}>
                <Input placeholder="DN401..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="address" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Địa chỉ cư trú</span>}>
                <Input placeholder="Quận/Huyện, Tỉnh/TP" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="symptom" label={<span style={{ fontSize: 11, fontWeight: 700 }}>Lý do khám / Triệu chứng ban đầu</span>}>
            <Input.TextArea rows={2} placeholder="Đau mỏi cổ vai gáy, mất ngủ, tê bì chân tay..." />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setIsAddModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              style={{ backgroundColor: '#059669', borderColor: '#059669', fontWeight: 600 }}
            >
              Tiếp nhận & Mở hồ sơ
            </Button>
          </div>
        </Form>
      </Modal>

      <Modal
        title="Chi tiết lần khám & điều trị"
        open={Boolean(selectedVisit)}
        onCancel={() => setSelectedVisit(null)}
        footer={<Button onClick={() => setSelectedVisit(null)}>Đóng</Button>}
      >
        {selectedVisit && (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <div><b>Thời gian:</b> {selectedVisit.date}</div>
            <div><b>Bác sĩ:</b> {selectedVisit.doctor}</div>
            <div><b>Lý do khám:</b> {selectedVisit.reason || 'Chưa ghi nhận'}</div>
            <div><b>Chẩn đoán:</b> {selectedVisit.diagnosis || 'Chưa ghi nhận'}</div>
            <div><b>Thủ thuật:</b> {selectedVisit.procedures?.length ? selectedVisit.procedures.join(', ') : 'Không có'}</div>
            <div><b>Số dược liệu kê:</b> {selectedVisit.prescriptionCount}</div>
            <div><b>Sinh hiệu:</b> {selectedVisit.vitals ? `Nhiệt độ ${selectedVisit.vitals.temp || '-'}°C, HA ${selectedVisit.vitals.bp || '-'}, mạch ${selectedVisit.vitals.pulse || '-'}, cân nặng ${selectedVisit.vitals.weight || '-'} kg` : 'Chưa ghi nhận'}</div>
          </Space>
        )}
      </Modal>

      <Modal title="Chỉnh sửa thông tin bệnh nhân" open={isEditModalOpen} onCancel={() => setIsEditModalOpen(false)} footer={null}>
        <Form form={editPatForm} layout="vertical" onFinish={handleEditPatient}>
          <Form.Item name="name" label="Họ và tên" rules={[{ required: true, message: 'Nhập họ và tên' }]}><Input /></Form.Item>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Nhập số điện thoại' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="yob" label="Năm sinh"><Input type="number" /></Form.Item></Col>
          </Row>
          <Form.Item name="gender" label="Giới tính"><Select options={[{ value: 'Nam', label: 'Nam' }, { value: 'Nữ', label: 'Nữ' }, { value: 'Khác', label: 'Khác' }]} /></Form.Item>
          <Form.Item name="bhyt" label="Mã số thẻ BHYT (nếu có)"><Input /></Form.Item>
          <Form.Item name="address" label="Địa chỉ"><Input.TextArea rows={2} /></Form.Item>
          <Form.Item name="symptom" label="Lý do khám / Triệu chứng ban đầu"><Input.TextArea rows={2} /></Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}><Button onClick={() => setIsEditModalOpen(false)}>Hủy</Button><Button type="primary" htmlType="submit">Lưu thay đổi</Button></div>
        </Form>
      </Modal>
    </div>
  );
};

export default PatientsPage;
