import React, { useEffect, useState } from "react";
import { Modal, Form, App, Input, InputNumber } from "antd";
import { useServiceProxy } from "@/api/service-proxy-factory";
import {
  CustomerDto,
  CreateOrEditCustomerDto,
  CustomersServiceProxy,
} from "@api/generated/service-proxies";
import L from "@/lib/L";

interface CreateOrEditCustomerModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved: () => void;
  customerId?: number;
}

const CreateOrEditCustomerModal: React.FC<
  CreateOrEditCustomerModalProps
> = ({ visible, onClose, onSaved, customerId }) => {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const customersService = useServiceProxy(CustomersServiceProxy, []);
  
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  
  
  

  const isEditMode = customerId !== undefined;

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
  }, [visible, customerId]);

  const loadEntity = async () => {
    setLoading(true);
    try {
      const result = await customersService.getCustomerForEdit(customerId!);
      form.setFieldsValue(result.customer);
      
      
      
      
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

      const dto = new CreateOrEditCustomerDto({
        ...values,
        
        
        
        id: customerId,
      });

      await customersService.createOrEdit(dto);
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
        title={isEditMode ? L("EditCustomer") : L("CreateNewCustomer")}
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
            label={L("Phone")}
            name="phone"
            rules={[]}
          >
            <Input className="form-control" />
          </Form.Item>
          <Form.Item
            className="my-5"
            label={L("LoyaltyPoints")}
            name="loyaltyPoints"
            rules={[]}
          >
            <InputNumber className="form-control w-100" />
          </Form.Item>

          
          
        </Form>
      </Modal>
      
    </>
  );
};

export default CreateOrEditCustomerModal;
