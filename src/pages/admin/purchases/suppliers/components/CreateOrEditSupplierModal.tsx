import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  SupplierDto,
  CreateOrEditSupplierDto,
  SuppliersServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface CreateOrEditSupplierModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  supplierId?: number;
}

const CreateOrEditSupplierModal: React.FC<
  CreateOrEditSupplierModalProps
> = ({ visible, onClose, onSaved, supplierId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const suppliersService = useServiceProxy(SuppliersServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  
  
  

  const isEditMode = supplierId !== undefined;

  useEffect(() => {
    if (visible) {
      if (isEditMode) {
        loadEntity();
      } else {
        form.resetFields();
        resetLookups();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, supplierId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await suppliersService.getSupplierForEdit(supplierId!);
      form.setFieldsValue(result.supplier);
      
      
      
      
    } finally {
      setLoading(false);
    }
  };

  const resetLookups = () => {
    
  };

  const save = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const dto = new CreateOrEditSupplierDto({
        ...values,
        
        
        
        id: supplierId,
      });

      await suppliersService.createOrEdit(dto);
      message.success(L("SavedSuccessfully"));
      onSaved();
      onClose();
    } catch (error) {
      // Form validation error
    } finally {
      setSaving(false);
    }
  };

  

  return (
    <>
      <Modal
        title={isEditMode ? L("EditSupplier") : L("CreateNewSupplier")}
        open={visible}
        onCancel={onClose}
        onOk={save}
        confirmLoading={saving}
        destroyOnHidden
        width={700}
      >
        <Form
          form={form}
          layout="vertical"
          disabled={loading}
        >
                    <Form.Item
            className="my-5"
            label={L("Name")}
            name="name"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Email")}
            name="email"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("Phone")}
            name="phone"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>

          
          
        </Form>
      </Modal>
      
    </>
  );
};

export default CreateOrEditSupplierModal;
