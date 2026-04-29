import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  StoreDto,
  CreateOrEditStoreDto,
  StoresServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface CreateOrEditStoreModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  storeId?: number;
}

const CreateOrEditStoreModal: React.FC<
  CreateOrEditStoreModalProps
> = ({ visible, onClose, onSaved, storeId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const storesService = useServiceProxy(StoresServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  
  
  

  const isEditMode = storeId !== undefined;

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
  }, [visible, storeId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await storesService.getStoreForEdit(storeId!);
      form.setFieldsValue(result.store);
      
      
      
      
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

      const dto = new CreateOrEditStoreDto({
        ...values,
        
        
        
        id: storeId,
      });

      await storesService.createOrEdit(dto);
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
        title={isEditMode ? L("EditStore") : L("CreateNewStore")}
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
            label={L("Address")}
            name="address"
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
          <Form.Item
            className="my-5"
            label={L("IsActive")}
            name="isActive"
            valuePropName="checked"
          >
            <div className="form-check form-check-custom form-check-solid">
              <input type="checkbox" className="form-check-input" />
            </div>
          </Form.Item>

          
          
        </Form>
      </Modal>
      
    </>
  );
};

export default CreateOrEditStoreModal;
